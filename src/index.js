import api, { route } from '@forge/api';
import { InvocationError, InvocationErrorCode } from '@forge/events';
import { kvs } from '@forge/kvs';
import { makeResolver } from '@forge/resolver';
import { viewerSources } from './atlassian.js';
import { advisorSources } from './advisor-sources.js';
import { generateGraphReview } from './graph-review.js';
import { attachNotes } from './comparison-notes.js';
import { attachDismissals } from './dismissals.js';
import { parseSettings, prepareCreatedIssue, reviewForViewer } from './advisor.js';

const settingsKey = 'ticketadvisor-settings';
const jiraIssueKey = /^[A-Za-z][A-Za-z0-9_]*-[1-9][0-9]*$/;
const store = {
  get: (id) => kvs.get(`ticketadvisor-review-${id}`),
  set: (id, result) => kvs.set(`ticketadvisor-review-${id}`, result, { ttl: { value: 12, unit: 'HOURS' } }),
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

async function currentReview(context, edit, dismissal) {
  const settings = await kvs.get(settingsKey);
  const review = await reviewForViewer({ issueId: context.extension?.issue?.id,
    sources: advisorSources({ siteUrl: context.siteUrl, acceptanceFieldId: settings?.acceptanceFieldId }), settings, store,
    enhance: (input) => generateGraphReview({ ...input, cloudId: context.cloudId,
      annotate: (result, issues) => attachNotes(result, issues, context.accountId, kvs, edit) }) });
  if (review.kind !== 'review') return review;
  await attachDismissals(review.panel, context.accountId, review.issueId, kvs, dismissal);
  return { ...review.panel, viewer: context.accountId, issueId: review.issueId,
    launches: review.snapshot.launches.map(page => page.url) };
}
const getReview = withViewer(context => currentReview(context));
const updateComparison = withViewer(currentReview);
const updateDismissal = withViewer((context, edit) => currentReview(context, undefined, edit));
const getEnrollment = withViewer(async () => {
  if (!await viewerSources().canAdminister()) return { kind: 'denied' };
  return { kind: 'enrollment', enrollment: await kvs.get(settingsKey) ?? null };
});
const lookupEnrollmentStory = withViewer(async (_context, payload) => {
  if (!await viewerSources().canAdminister()) return { kind: 'denied' };
  const key = typeof payload?.issueKey === 'string' ? payload.issueKey.trim() : '';
  if (key.length > 255 || !jiraIssueKey.test(key)) {
    return { kind: 'invalidKey' };
  }

  const response = await api.asUser().requestJira(route`/rest/api/3/issue/${key.toUpperCase()}?fields=project,issuetype,status`);
  if ([403, 404].includes(response.status)) return { kind: 'issueUnavailable' };
  if (!response.ok) return { kind: 'unavailable' };

  const issue = await response.json();
  const { project, issuetype, status } = issue?.fields ?? {};
  const settings = parseSettings({ projectId: project?.id, storyTypeId: issuetype?.id, backlogStatusId: status?.id });
  if (!settings || !jiraIssueKey.test(issue?.key ?? '') ||
      ![project.name, issuetype.name, status.name].every((name) => typeof name === 'string' && name.trim())) {
    return { kind: 'unavailable' };
  }
  if (issuetype.subtask || ![issuetype.name, issuetype.untranslatedName].some((name) => /^story$/i.test(name ?? ''))) {
    return { kind: 'notStory' };
  }
  return {
    kind: 'preview',
    preview: { issueKey: issue.key, project: project.name, issueType: issuetype.name, status: status.name, settings },
  };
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

export const handler = makeResolver({ getReview, updateComparison, updateDismissal, getEnrollment, lookupEnrollmentStory, saveEnrollment });
