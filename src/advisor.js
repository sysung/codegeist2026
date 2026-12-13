import { isId } from './relay.js';

export const checklist = [
  ['need', 'User need and outcome', ['User need', 'Outcome', 'Audience']],
  ['overlap', 'Overlap and prior decisions', ['Existing work', 'Prior decisions']],
  ['risk', 'Tradeoffs and risk', ['Alternatives', 'Risks']],
  ['validation', 'Acceptance and validation', ['Acceptance criteria', 'Validation']],
  ['bias', 'Bias and evidence', ['Evidence', 'Counterevidence']],
  ['access', 'Scoped access and uncertainty', ['Visibility', 'Uncertainty']],
];

export function documentText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(documentText).join('\n');
  if (node.type === 'inlineCard') return node.attrs?.url ?? '';
  if (node.type === 'hardBreak') return '\n';
  if (node.type === 'text') return node.text ?? '';
  const text = (node.content ?? []).map(documentText).join(node.type === 'paragraph' || node.type === 'heading' ? '' : '\n');
  return text;
}

export function namedFields(text) {
  const result = Object.create(null);
  let active;
  const headings = new Set([...checklist.flatMap(([, , fields]) => fields), 'Scope', 'Proposed date', 'Not before', 'Owner', 'Status', 'Decision', 'Superseded by', 'Owner recommendation'].map((key) => key.toLowerCase()));
  for (const line of text.split('\n')) {
    const match = /^([A-Za-z][A-Za-z ]{1,40}):\s*(.*)$/.exec(line.trim());
    const heading = line.trim().replace(/^#+\s*/, '').toLowerCase();
    if (headings.has(heading)) {
      active = heading;
      result[active] = '';
    } else if (match) {
      active = match[1].toLowerCase();
      result[active] = match[2].trim();
    } else if (active && line.trim()) result[active] = [result[active], line.trim()].filter(Boolean).join(' ');
  }
  return result;
}

export function parseSettings(input) {
  const fields = ['projectId', 'storyTypeId', 'backlogStatusId'];
  if (!fields.every((key) => isId(input?.[key])) || (input.acceptanceFieldId && !/^customfield_[0-9]+$/.test(input.acceptanceFieldId))) return null;
  return { ...Object.fromEntries(fields.map((key) => [key, input[key]])), ...(input.acceptanceFieldId ? { acceptanceFieldId: input.acceptanceFieldId } : {}) };
}

export function inScope(issue, settings) {
  return settings && issue?.fields?.project?.id === settings.projectId &&
    issue.fields.issuetype?.id === settings.storyTypeId &&
    issue.fields.status?.id === settings.backlogStatusId;
}

export function issueCitation(issue) {
  try {
    const base = new URL(issue.siteUrl);
    if (base.protocol !== 'https:' || base.username || base.password) return null;
    return { label: issue.key, url: new URL(`/browse/${encodeURIComponent(issue.key)}`, base).href,
      revision: issue.fields.updated, passage: documentText(issue.fields.description).slice(0, 1000) };
  } catch { return null; }
}

export function reviewIssue(issue, evidence = { issues: [], pages: [], complete: false, coverage: [] }) {
  const description = documentText(issue.fields.description);
  const fields = namedFields(description);
  const story = /^As (?:an? )?([^,\n]+),\s*I (?:want|need) (.+?) so that (.+?)(?:[.!?]?(?:\n|$))/im.exec(description);
  const need = story ?? /^([^.!?\n]+?) should be able to (.+?) so (?:that )?([^.!?\n]+)/im.exec(description);
  if (need) {
    fields.audience ||= need[1];
    fields['user need'] ||= need[2];
    fields.outcome ||= need[3];
  }
  const customAcceptance = documentText(issue.fields.acceptanceCriteria).trim();
  if (customAcceptance) fields['acceptance criteria'] = customAcceptance;
  const audience = /\b(anyone who can [^.!?\n]+? can [^.!?\n]+)/i.exec(fields['acceptance criteria'] ?? '');
  if (audience) fields.visibility ||= audience[1];
  const origin = issueCitation(issue);
  const present = {
    need: 'Audience, need, and outcome are stated.',
    overlap: 'Existing work and prior decisions are addressed.',
    risk: 'Alternatives and risks are stated.',
    validation: 'Acceptance criteria and a validation plan are stated.',
    bias: 'Evidence and counterevidence are stated.',
    access: 'Visibility and open questions are stated.',
  };
  const findings = checklist.map(([id, title, required]) => {
    const missing = required.filter((field) => {
      const answer = fields[field.toLowerCase()]?.trim();
      if (!answer || /^(unknown|tbd|todo|not sure|placeholder|n\/a|\?+|\.{2,})[.!?]?$/i.test(answer)) return true;
      return ['Evidence', 'User need', 'Audience', 'Outcome', 'Acceptance criteria', 'Validation'].includes(field) &&
        /^(none|no (supporting )?evidence|not available|not yet)[.!?]?$/i.test(answer);
    });
    return { id, title, state: missing.length ? 'Incomplete' : 'Review needed',
      detail: missing.length ? `Still to verify: ${missing.join(', ').toLowerCase()}.` : present[id],
      citations: origin ? [{ ...origin, passage: required.map((field) => fields[field.toLowerCase()] ? `${field}: ${fields[field.toLowerCase()]}` : '').filter(Boolean).join('\n').slice(0, 600) || 'No structured answer found in the saved story.' }] : [] };
  });
  if (issue.fields.acceptanceUnavailable && !fields['acceptance criteria']) {
    const validation = findings.find((item) => item.id === 'validation');
    validation.state = 'Unverified';
    validation.detail += ' Jira could not find the Acceptance Criteria field.';
  }
  const overlap = findings.find((item) => item.id === 'overlap');
  const closeMatches = [];
  for (const related of evidence.issues) {
    const candidate = namedFields(documentText(related.fields.description));
    const exact = ['outcome', 'audience', 'scope'].every((key) => fields[key] && candidate[key] && fields[key].toLowerCase() === candidate[key].toLowerCase());
    const citation = issueCitation(related);
    if (citation) overlap.citations.push(citation);
    if (exact) closeMatches.push(related.key);
  }
  if (closeMatches.length) overlap.detail += ` Confirm reuse for ${closeMatches.join(', ')}.`;
  else if (evidence.issues.length) overlap.detail += ' Check Jira matches under Sources.';
  let verifiedConflict = false;
  let unverifiedObligation = false;
  let hasPriorDecision = false;
  for (const page of evidence.pages) {
    const sourceText = page.text ?? page.citation.passage;
    const record = namedFields(sourceText);
    hasPriorDecision ||= Boolean(record.decision);
    overlap.citations.push(page.citation);
    const labels = sourceText.toLowerCase().split('\n').map((line) => line.trim().split(':')[0]);
    const unambiguous = ['status', 'owner', 'audience', 'scope', 'not before'].every((key) => labels.filter((label) => label === key).length === 1);
    const applies = ['audience', 'scope'].every((key) => fields[key] && record[key] && fields[key].toLowerCase() === record[key].toLowerCase());
    const validDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date ?? '') && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
    if (record['not before'] && record.status === 'Accepted' && record.owner && unambiguous && applies && !record['superseded by'] && validDate(record['not before']) && validDate(fields['proposed date'])) {
      if (fields['proposed date'] < record['not before']) {
        verifiedConflict = true;
        const risk = findings.find((item) => item.id === 'risk');
        risk.state = 'Conflict';
        risk.detail += ` Proposed date ${fields['proposed date']} is earlier than the accepted date ${record['not before']}.`;
        risk.citations.push({ ...page.citation, passage: `Status: ${record.status}\nOwner: ${record.owner}\nAudience: ${record.audience}\nScope: ${record.scope}\nNot before: ${record['not before']}` });
      }
    } else if (record['not before'] || record['superseded by']) {
      overlap.state = 'Unverified';
      unverifiedObligation = true;
    }
  }
  if (unverifiedObligation) overlap.detail += ' Verify the possible obligation or replacement decision.';
  else if (hasPriorDecision) overlap.detail += ' Review the prior decision under Sources.';
  if (!evidence.complete && !evidence.provisional) {
    overlap.state = 'Unverified';
    overlap.detail += ' Search or source checks were incomplete.';
  }
  const explicitStop = fields['owner recommendation']?.toLowerCase() === 'no-go';
  const unanswered = findings.find((item) => item.state === 'Incomplete' || item.state === 'Unverified');
  let recommendation = 'Go';
  let reason = evidence.provisional
    ? 'The story supplies the checklist inputs. Advance it to refinement and check related sources in the panel.'
    : 'The story supplies the checklist inputs. The bounded search found no candidate work requiring comparison. Consider a small trial.';
  if (unanswered || evidence.issues.length) {
    recommendation = 'Clarify';
    reason = evidence.issues.length
      ? 'Compare the audience, outcome, and scope of related work before scheduling.'
      : 'Resolve the open checklist items before scheduling.';
  }
  if (explicitStop || verifiedConflict) {
    recommendation = 'No-go';
    reason = verifiedConflict
      ? 'The proposed date precedes a current accepted constraint for this audience and scope. Verify the cited dates and revise the proposal or defer it.'
      : 'The owner recorded No-go on the story. Confirm the reason still applies before scheduling.';
  }
  return { kind: 'review', issueId: issue.id, storyUrl: origin?.url, revision: issue.fields.updated, recommendation, reason,
    findings, coverage: evidence.coverage,
    limits: 'Deterministic field and link checks. No semantic duplicate verdict, organization-wide search, Teamwork Graph, legal/compliance judgement, or automatic approval. Named fields do not prove the claims they contain.' };
}

export async function prepareCreatedIssue({ issueId, sources, settings, store }) {
  if (!isId(issueId) || !parseSettings(settings)) return { kind: 'ignored' };
  const issue = await sources.readIssue(issueId);
  if (!issue || issue.id !== issueId) throw new Error('Issue unavailable for automatic review');
  if (!inScope(issue, settings)) return { kind: 'out-of-scope' };
  const review = reviewIssue(issue, { issues: [], pages: [], complete: false, provisional: true, coverage: ['Automatic issue-only review. Linked-source verification is deferred to the current viewer.'] });
  await store.set(issueId, { revision: review.revision, recommendation: review.recommendation, reason: review.reason,
    findings: review.findings.map(({ id, state, detail }) => ({ id, state, detail })) });
  return { kind: 'prepared' };
}

export async function reviewForViewer({ issueId, sources, settings, store }) {
  if (!isId(issueId)) return { kind: 'unavailable' };
  const issue = await sources.readIssue(issueId);
  if (!issue || issue.id !== issueId) return { kind: 'unavailable' };
  if (!parseSettings(settings)) return { kind: 'setup' };
  if (!inScope(issue, settings)) return { kind: 'out-of-scope' };
  const automatic = await store.get(issueId).catch(() => null);
  const evidence = await sources.evidence(issue, settings);
  const fresh = await sources.readIssue(issueId);
  if (!fresh || fresh.fields.updated !== issue.fields.updated) return { kind: 'stale' };
  const current = reviewIssue(fresh, evidence);
  current.automatic = 'Fresh viewer review. No automatic result confirmed for this revision.';
  if (automatic?.revision === fresh.fields.updated) {
    const provisional = reviewIssue(fresh, { issues: [], pages: [], complete: false, provisional: true, coverage: [] });
    current.automatic = 'Prepared automatically when this story was saved.';
    if (automatic.recommendation === provisional.recommendation) {
      current.automatic += ` Issue-only verdict: ${provisional.recommendation}.`;
    }
  }
  return current;
}
