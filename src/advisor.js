import { isId } from './relay.js';

export const checklist = [
  ['need', 'User need and outcome', ['User need', 'Outcome', 'Audience']],
  ['overlap', 'Overlap and prior decisions', ['Existing work', 'Prior decisions']],
  ['risk', 'Tradeoffs and risk', ['Alternatives', 'Risks']],
  ['validation', 'Acceptance and validation', ['Acceptance criteria', 'Validation', 'Success threshold']],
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
  const nextSteps = {
    need: 'Confirm the problem with someone who experiences it.',
    overlap: 'Compare prior work by audience and outcome before starting a new solution.',
    risk: 'Compare the smallest useful change with keeping the current workflow.',
    validation: fields.outcome
      ? `For the pilot, record whether users achieved this outcome: ${fields.outcome.replace(/[.?!]$/, '')}. Set a threshold for continuing before the pilot.`
      : 'Define a pilot measure for the user benefit and agree what result would justify continuing.',
    bias: 'Ask a user how they solve this today. Record one recent example and what would make the proposal unnecessary.',
    access: 'Confirm who can use it and who can resolve the outstanding question.',
  };
  const findings = checklist.map(([id, title, required]) => {
    const missing = required.filter((field) => {
      const answer = fields[field.toLowerCase()]?.trim();
      if (!answer || /^(unknown|tbd|todo|not sure|placeholder|n\/a|\?+|\.{2,})[.!?]?$/i.test(answer)) return true;
      return ['Evidence', 'User need', 'Audience', 'Outcome', 'Acceptance criteria', 'Validation', 'Success threshold'].includes(field) &&
        /^(none|no (supporting )?evidence|not available|not yet)[.!?]?$/i.test(answer);
    });
    const stated = required.filter((field) => !missing.includes(field))
      .map((field) => {
        const value = fields[field.toLowerCase()];
        const snippet = value.length > 130 ? `${value.slice(0, 127).replace(/\s+\S*$/, '')}…` : value;
        return `${field}: ${snippet}`;
      });
    return { id, title, missing, state: missing.length ? 'Incomplete' : 'Review needed',
      detail: [...stated, ...(missing.length ? [`Open: ${missing.join(', ').toLowerCase()}`] : [])].join(' · ').replace(/[.?!]?$/, '.'),
      action: nextSteps[id],
      citations: origin ? [{ ...origin, passage: required.map((field) => fields[field.toLowerCase()] ? `${field}: ${fields[field.toLowerCase()]}` : '').filter(Boolean).join('\n').slice(0, 600) || 'No structured answer found in the saved story.' }] : [] };
  });
  if (issue.fields.acceptanceUnavailable && !fields['acceptance criteria']) {
    const validation = findings.find((item) => item.id === 'validation');
    validation.state = 'Unverified';
    validation.detail += ' Jira could not find the Acceptance Criteria field.';
  }
  const validation = findings.find((item) => item.id === 'validation');
  if (validation.missing.includes('Acceptance criteria')) {
    validation.action = 'Write observable acceptance criteria for the proposed behavior, then define how to measure the user benefit.';
  } else if (validation.missing.includes('Success threshold') && !validation.missing.includes('Validation')) {
    validation.action = 'Set a success threshold for the pilot measure. Verify that it measures the user benefit as well as the feature behavior.';
  } else if (!validation.missing.length) {
    validation.detail += ' Confirm the pilot measure tracks the stated user benefit.';
  }
  const overlap = findings.find((item) => item.id === 'overlap');
  if (evidence.issues.length && overlap.state === 'Review needed') overlap.state = 'Candidate';
  const closeMatches = [];
  for (const related of evidence.issues) {
    const candidate = namedFields(documentText(related.fields.description));
    const exact = ['outcome', 'audience', 'scope'].every((key) => fields[key] && candidate[key] && fields[key].toLowerCase() === candidate[key].toLowerCase());
    const citation = issueCitation(related);
    if (citation) overlap.citations.push(citation);
    if (exact) closeMatches.push(related.key);
  }
  if (closeMatches.length) {
    overlap.detail += ` Compare the matching scope for ${closeMatches.join(', ')}.`;
    overlap.action = 'Confirm whether prior work with the same audience, outcome, and scope can be reused.';
  }
  else if (evidence.issues.length) {
    const candidate = evidence.issues[0];
    overlap.detail += ` Compare ${candidate.key}, ${candidate.fields.summary?.slice(0, 80) || 'a related Story'}.`;
  }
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
        risk.action = 'Check the accepted decision under Sources. Revise the proposed date or defer the Story.';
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
  if (explicitStop && !verifiedConflict) {
    const risk = findings.find((item) => item.id === 'risk');
    risk.state = 'Owner stop';
    risk.detail += ' The owner recorded No-go on this Story.';
    risk.action = 'Confirm why the owner recorded No-go and what would justify reopening the Story.';
  }
  const unanswered = findings.find((item) => item.state === 'Incomplete' || item.state === 'Unverified');
  let recommendation = 'Go';
  let reason = evidence.provisional
    ? 'The story supplies the checklist inputs. Advance it to refinement and check related sources in the panel.'
    : 'The story supplies the checklist inputs. The bounded search found no candidate work requiring comparison. Consider a small trial.';
  if (unanswered || evidence.issues.length) {
    recommendation = 'Clarify';
    reason = unanswered
      ? 'Resolve the open checklist items before scheduling.'
      : 'Compare the audience, outcome, and scope of related work before scheduling.';
  }
  if (explicitStop || verifiedConflict) {
    recommendation = 'No-go';
    reason = verifiedConflict
      ? 'The proposed date precedes a current accepted constraint for this audience and scope. Verify the cited dates and revise the proposal or defer it.'
      : 'The owner recorded No-go on the story. Confirm the reason still applies before scheduling.';
  }
  for (const finding of findings) {
    finding.severity = ['Conflict', 'Owner stop'].includes(finding.state) ? 'critical'
      : finding.state === 'Review needed' ? 'positive' : 'warning';
  }
  const nextFinding = findings.find((finding) => finding.severity === 'critical')
    ?? ['need', 'validation', 'bias', 'overlap', 'risk', 'access']
      .map((id) => findings.find((finding) => finding.id === id && finding.severity === 'warning'))
      .find(Boolean);
  return { kind: 'review', issueId: issue.id, storyUrl: origin?.url, revision: issue.fields.updated, recommendation, reason,
    findings, nextFindingId: nextFinding?.id, coverage: evidence.coverage,
    limits: 'The checklist uses saved fields and a bounded Jira and Confluence search. The optional agent adds suggestions for the owner. Jira workflow and the checklist verdict remain advisory.' };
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

export async function reviewForViewer({ issueId, sources, settings, store, enhance }) {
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
  if (enhance) {
    current.graph = await enhance({ issue: fresh, evidence, review: current, sources, settings });
    if (current.graph.stale) return { kind: 'stale' };
  }
  return current;
}
