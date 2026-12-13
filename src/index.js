import { InvocationError, InvocationErrorCode } from '@forge/events';
import { kvs } from '@forge/kvs';
import { makeResolver } from '@forge/resolver';
import { viewerSources } from './atlassian.js';
import { advisorSources } from './advisor-sources.js';
import { generateGraphReview } from './graph-review.js';
import { parseSettings, prepareCreatedIssue, reviewForViewer } from './advisor.js';

const settingsKey = 'ticketadvisor-settings';
const store = {
  get: (id) => kvs.get(`ticketadvisor-review-${id}`),
  set: (id, result) => kvs.set(`ticketadvisor-review-${id}`, result),
};

function withViewer(operation) {
  return async ({ context, payload }) => {
    if (!context.accountId) return { kind: 'denied' };
    try { return await operation(context, payload); }
    catch (error) {
      if (error?.name === 'NEEDS_AUTHENTICATION_ERR') throw error;
      return { kind: 'unavailable' };
    }
  };
}

const getReview = withViewer(async (context, payload) => {
  const settings = await kvs.get(settingsKey);
  return reviewForViewer({ issueId: context.extension?.issue?.id,
    sources: advisorSources({ siteUrl: context.siteUrl, acceptanceFieldId: settings?.acceptanceFieldId }), settings, store,
    enhance: payload?.graphReview === true
      ? (input) => generateGraphReview({ ...input, cloudId: context.cloudId }) : undefined });
});
const getEnrollment = withViewer(async () => {
  if (!await viewerSources().canAdminister()) return { kind: 'denied' };
  return { kind: 'enrollment', enrollment: await kvs.get(settingsKey) ?? null };
});
const saveEnrollment = withViewer(async (_context, payload) => {
  if (!await viewerSources().canAdminister()) return { kind: 'denied' };
  const settings = parseSettings(payload);
  if (!settings) return { kind: 'invalid' };
  await kvs.set(settingsKey, settings);
  return { kind: 'enrollment', enrollment: settings };
});

export async function issueCreated(event) {
  try {
    const settings = await kvs.get(settingsKey);
    if (!parseSettings(settings)) return;
    const fields = event.issue?.fields;
    if ((fields?.project?.id && fields.project.id !== settings.projectId) ||
        (fields?.issuetype?.id && fields.issuetype.id !== settings.storyTypeId) ||
        (fields?.status?.id && fields.status.id !== settings.backlogStatusId)) return;
    const sources = advisorSources({ background: true, acceptanceFieldId: settings.acceptanceFieldId });
    await prepareCreatedIssue({ issueId: event.issue?.id, sources, settings, store });
  } catch (error) {
    if ([400, 401, 403, 410].includes(error?.status)) return;
    const count = event.retryContext?.retryCount ?? 0;
    if (count >= 4) throw new Error('TicketAdvisor could not prepare the backlog review after retries');
    return new InvocationError({
      retryAfter: Math.min(900, error.retryAfter || 5 * 2 ** count),
      retryReason: error.status === 429
        ? InvocationErrorCode.FUNCTION_UPSTREAM_RATE_LIMITED : InvocationErrorCode.FUNCTION_RETRY_REQUEST,
    });
  }
}

export const handler = makeResolver({ getReview, getEnrollment, saveEnrollment });
