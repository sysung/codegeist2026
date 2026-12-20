import { isDeepStrictEqual } from 'node:util';
import { failureCounts } from './failure-counts.js';

export const isId = value => typeof value === 'string' && /^[1-9][0-9]*$/.test(value);

const checklist = [
  ['need', ['User need', 'Outcome', 'Audience']],
  ['overlap', ['Existing work', 'Prior decisions']],
  ['risk', ['Alternatives', 'Risks']],
  ['validation', ['Acceptance criteria', 'Validation', 'Success threshold']],
  ['bias', ['Evidence', 'Counterevidence']],
  ['access', ['Visibility', 'Uncertainty']],
];
const fieldHeadings = new Set([
  ...checklist.flatMap(([, fields]) => fields), 'Scope', 'Proposed date', 'Not before', 'Owner', 'Status', 'Decision',
  'Superseded by', 'Owner recommendation', 'Reuse', 'Launch conditions confirmed for', 'Confirmed by',
].map(key => key.toLowerCase()));

export function documentText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(documentText).join('\n');
  if (node.type === 'inlineCard') return node.attrs?.url ?? '';
  if (node.type === 'hardBreak') return '\n';
  if (node.type === 'text') return node.text ?? '';
  return (node.content ?? []).map(child => {
    const text = documentText(child);
    return child?.type === 'heading' ? '# ' + text.replace(/\s+/g, ' ').trim() : text;
  }).join(node.type === 'paragraph' || node.type === 'heading' ? '' : '\n');
}

export function namedFields(text, duplicates, passages) {
  const result = Object.create(null);
  let active;
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    const heading = /^#+(?:\s+|$)/.test(trimmed);
    const label = heading ? trimmed.replace(/^#+(?:\s+|$)|\s+#+$/g, '') : trimmed;
    const match = /^([A-Za-z][A-Za-z ]{1,40}):\s*(.*)$/.exec(label);
    const key = match?.[1].trim().toLowerCase() ?? (fieldHeadings.has(label.toLowerCase()) ? label.toLowerCase() : null);
    if (heading && !fieldHeadings.has(key)) {
      active = undefined;
      continue;
    }
    if (key) {
      if (key in result) duplicates?.add(key);
      active = key;
      result[active] = match?.[2].trim() ?? '';
      if (passages) (passages[active] ??= []).push({ line: label, value: result[active] });
    } else if (active && trimmed) {
      result[active] = [result[active], trimmed].filter(Boolean).join(' ');
      if (passages) {
        const entry = passages[active].at(-1);
        entry.line += ' ' + trimmed;
        entry.value = [entry.value, trimmed].filter(Boolean).join('\n');
      }
    }
  }
  return result;
}

export function parseSettings(input) {
  const fields = ['projectId', 'storyTypeId', 'backlogStatusId'];
  const acceptanceFieldId = input?.acceptanceFieldId;
  const omitted = acceptanceFieldId === undefined || acceptanceFieldId === '';
  if (!fields.every(key => isId(input?.[key])) ||
      (!omitted && (typeof acceptanceFieldId !== 'string' || !/^customfield_[0-9]+$/.test(acceptanceFieldId)))) return null;
  return { ...Object.fromEntries(fields.map(key => [key, input[key]])), ...(!omitted && { acceptanceFieldId }) };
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
      revision: issue.fields.updated };
  } catch { return null; }
}

export function storyInputs(issue, duplicates, passages = Object.create(null)) {
  const description = documentText(issue.fields.description);
  const fields = namedFields(description, duplicates, passages);
  if (duplicates?.has('proposed date')) {
    const dates = passages['proposed date'].map(({ value }) => value.replace(/\s+/g, ' ').toLowerCase());
    if (new Set(dates).size === 1) duplicates.delete('proposed date');
  }
  const story = /^(?:As (?:an? )?([^,\n]+),\s*)?I (?:want|need|would like) (.+?)(?: so that (.+?))?[.!?]?$/im.exec(description);
  const need = story ?? /^([^.!?\n]+?) should be able to (.+?) so (?:that )?([^.!?\n]+)/im.exec(description);
  if (need) {
    if (need[1]) fields.audience ||= need[1];
    fields['user need'] ||= need[2];
    if (need[3]) fields.outcome ||= need[3];
  }
  const customAcceptance = documentText(issue.fields.acceptanceCriteria).trim();
  if (customAcceptance) fields['acceptance criteria'] = customAcceptance;
  const audience = /\b(anyone who can [^.!?\n]+? can [^.!?\n]+)/i.exec([fields['acceptance criteria'], description].filter(Boolean).join('\n'));
  if (audience) fields.visibility ||= audience[1];
  return fields;
}

export function acceptanceEntries(issue, passages) {
  const custom = documentText(issue.fields.acceptanceCriteria).trim();
  const entries = [...(passages['acceptance criteria'] ?? []), ...(custom ? [{ line: custom, value: custom, custom: true }] : [])];
  return entries.flatMap(entry => {
    const lines = entry.value.split('\n').map(line => line.trim()).filter(line => line && !/^#+(?:\s+|$)/.test(line));
    const criteria = lines.length > 1 ? lines.map(line => ({ ...entry, line, value: line })) : [{ ...entry, value: lines[0] ?? '' }];
    return criteria.map(item => {
      const value = item.value.replace(/^(?:[-*+•]|\d+[.)])\s+/, '').trim();
      const unresolved = isUnresolved(value) || /^no (?:(supporting )?evidence|acceptance criteria)[.!?]?$/i.test(value) ||
        /^(?:(?:tbd|todo|unknown|pending|placeholder|undecided|unresolved|n\/a)[.!?]*(?:[\s,;]+|$))+$/i.test(value);
      return { ...item, value, unresolved };
    });
  });
}

function isUnanswered(value) {
  const answer = value?.replace(/\s+/g, ' ').trim();
  return !answer || /^(?:tbd|todo|tba|pending|unknown|undecided)\s*(?:[-–—:]\s*|\()/i.test(answer) ||
    /^(unknown|tbd|todo|not sure|placeholder|n\/a|pending|undecided|unresolved|unassigned|(not(?: yet)?|to be) (decided|determined|defined|confirmed|specified|assigned|identified|named|set)|\?+|\.{2,})[.!?]*$/i.test(answer);
}

export function isUnresolved(value) {
  return isUnanswered(value) || /^(none|not available|not applicable|not yet)[.!?]*$/i.test(value.trim());
}

function evidenceQualification(value = '') {
  if (/^[“"']?(?:(?:i|we|the team)\s+(?:currently\s+)?(?:are assuming|assume|presume|hypothesi[sz]e)|(?:(?:working|our|the)\s+)?(?:assumption|hypothesis)|assum(?:e|ing)|it is assumed)\b/i.test(value)) {
    return 'assumption';
  }
  if (/(?:^|\b(?:during|in|from|using)\s+)(?:(?:a|an|the|our)\s+)?(?:(?:fictional|simulated|mock|controlled|sandbox|test)\s+(?:[\w-]+\s+){0,2})?(?:drill|simulation|rehearsal|dry[- ]run|tabletop exercise)\b/i.test(value) ||
      /^(?:(?:i|we|the team)\s+)?simulated\b/i.test(value)) {
    return 'simulation';
  }
}

function comparisonExcerpt(value) {
  const text = value?.replace(/\s+/g, ' ').trim();
  if (isUnresolved(text) || /https?:\/\//i.test(text)) return null;
  return text.length > 100 ? `${text.slice(0, 97).replace(/\s+\S*$/, '')}…` : text;
}

export function storyQuote(value, limit = 120) {
  const text = value?.replace(/\s+/g, ' ').trim();
  return !isUnresolved(text) && !sensitiveText.test(text) && text.length <= limit && !/https?:\/\/|www\.|[<>]/i.test(text) ? text : null;
}

function hasCounterpoint(value) {
  const text = value?.replace(/\s+/g, ' ').trim();
  return !isUnresolved(text) && !/^(?:no counterevidence|none)(?: known| observed| recorded| reported| found)?[.!?]*$/i.test(text);
}

// A short description can help a reader compare sources without counting as a parsed requirement.
function plainRequest(description) {
  let text = description;
  if (description?.type === 'doc' && description.content?.length === 1) {
    const [paragraph] = description.content;
    if (paragraph?.type !== 'paragraph' || paragraph.content?.length !== 1) return null;
    const [node] = paragraph.content;
    if (node?.type !== 'text' || node.marks?.length) return null;
    text = node.text;
  }
  if (typeof text !== 'string' || text.length > 110 || sensitiveText.test(text)) return null;
  const sentences = text.split(/(?<=[.!?]) +/);
  if (sentences.length > 2 || !sentences.every(sentence => /^\p{L}[\p{L} ,’'-]+[.!?]$/u.test(sentence))) return null;
  return /\b(want|need|would like|would help|should|could|please|let me|allow)\b/i.test(text) ? text : null;
}

const sensitiveText = /\b(passwords?|secrets?|tokens?|credentials?|private\s+keys?|api\s+keys?|confidential)\b/i;

// Only echo words from the Story title. A related description can deny the very
// thing it mentions, so this changes the question, never the strength of a match.
function comparisonDetail(issue, missing) {
  const title = storyQuote(issue.fields.summary, 180);
  if (!title || missing.length < 2) return null;
  const description = documentText(issue.fields.description);
  let focus;
  for (const [, phrase] of title.toLowerCase().matchAll(/\b(?=([a-z]+ [a-z]+)\b)/g)) {
    if (!phrase.split(' ').every(word => missing.includes(word))) continue;
    const literal = new RegExp('\\b' + phrase.replace(' ', '[ \\t]+') + '\\b', 'i');
    if (!literal.test(description)) continue;
    if (focus && focus.phrase !== phrase) return null;
    focus = { phrase, literal };
  }
  return focus;
}

function focusTitleComparison(issue, missing, matches) {
  const focus = comparisonDetail(issue, missing);
  if (!focus) return;
  const { phrase, literal } = focus;
  for (const { related, comparison } of matches) {
    const text = documentText(related.fields.description);
    if (text.trim()) comparison.detail = { phrase, found: literal.test(text) };
  }
}

export function jiraRecordExcerpt(value, limit = 100) {
  const text = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  if (isUnresolved(text) || text.length > limit || !/\p{L}/u.test(text) ||
      !/^[\p{L}\p{M}\p{N} ,.!?;:'’"“”()–—-]+$/u.test(text) ||
      sensitiveText.test(text) || /\bwww\./i.test(text) ||
      /^(?:none recorded|no (?:decision|recommendation|status|resolution)(?: (?:yet|recorded|provided))?)[.!?]*$/i.test(text)) return null;
  return text;
}

function ownerRecommendation(value) {
  const [line = '', ...rest] = value?.split('\n') ?? [];
  const decision = /^(go|no[-‐‑‒– ]go|clarify)(?=[.!]*(?:$|\s*[:;–—]|\s+-\s+)|[.!]+\s)/i.exec(line)?.[0];
  if (!decision) return {};
  const vote = /^no/i.test(decision) ? 'no-go' : decision.toLowerCase();
  const inline = line.slice(decision.length).replace(/^[.!]*(?:\s*[:;–—-])?\s*/, '');
  return { vote, reason: [inline, ...rest].filter(Boolean).join(' ') };
}

function savedHold(fields, duplicates, reason) {
  if ('superseded by' in fields || duplicates.has('decision') || duplicates.has('status') ||
      /\b(superseded|withdrawn|replaced|obsolete|cancelled|canceled|reopened|approved|overruled)\b/i.test(fields.status ?? '')) return null;
  const note = jiraRecordExcerpt(fields.decision ?? reason);
  // Only quote a single confirmation condition. Other notes stay in Jira.
  if (!note || !/^(?:hold|defer|pause|postpone|wait) until (?:[\p{L}’'-]+ ){1,5}(?:confirms?|verif(?:y|ies)|validates?) [\p{L} ’'-]+\.?$/iu.test(note) ||
      /\b(and|or|but|then|unless|superseded|withdrawn|obsolete|overruled|go ahead|proceed|resume|approved|pii|personal data|medical|diagnosis|salary|unknown|tbd|todo)\b/i.test(note)) return null;
  return note;
}

function jiraResolution(issue) {
  const resolution = jiraRecordExcerpt(issue.fields.resolution?.name, 45);
  return resolution && !/^(?:done|closed|resolved|unresolved|open|complete|completed)[.!?]*$/i.test(resolution) ? resolution : null;
}

function relatedRecord(fields, duplicates, related, passages) {
  if (fields['superseded by'] || ['decision', 'owner recommendation', 'status', 'superseded by'].some((key) => duplicates.has(key))) {
    return { ambiguous: true };
  }
  const decision = jiraRecordExcerpt(fields.decision);
  const { vote } = ownerRecommendation(passages['owner recommendation']?.[0].value);
  const resolution = jiraResolution(related);
  return decision || vote || resolution ? { vote, decision, resolution } : null;
}

function comparableRule(field, value) {
  const text = value.toLowerCase();
  if (field !== 'visibility') return text;
  return text.replace(/\s+/g, ' ').replace(/\.$/, '')
    .replace(/^(only [\p{L} -]+?|everyone|anyone) (?:can )?(?:see|view) (?:the )?/u, '$1 see ')
    // A personal shortlist and saved events describe the same access boundary.
    // Keep other objects and qualifiers intact, especially shared records.
    .replace(/^(only the [\p{L}-]+ see their) (?:own )?(?:saved events|shortlist|bookmarked events)$/u, '$1 saved events')
    .replace(/\b(open|read) the /, '$1 ');
}

export function compareStories(issue, related, { includeHistory = true } = {}) {
  const stories = [issue, related];
  const repeated = new Set();
  const passages = Object.create(null);
  const inputs = [storyInputs(issue), storyInputs(related, repeated, passages)];
  const sameType = issue.fields.issuetype?.id && issue.fields.issuetype.id === related.fields.issuetype?.id;
  const history = includeHistory && sameType ? relatedRecord(inputs[1], repeated, related, passages) : null;
  const requests = inputs.map((fields) => comparisonExcerpt(fields['user need']) ?? comparisonExcerpt(fields.scope));
  const focus = ['visibility', 'audience', 'scope', 'acceptance criteria'].find((key) => {
    const [left, right] = inputs.map((fields) => fields[key]);
    return !isUnresolved(left) && !isUnresolved(right) && comparableRule(key, left) !== comparableRule(key, right) &&
      (left !== requests[0] || right !== requests[1]);
  });
  const items = stories.map((story, i) => {
    const source = issueCitation(story);
    if (!source) return null;
    const boundary = focus && comparisonExcerpt(inputs[i][focus]);
    return { label: source.label, url: source.url,
      description: requests[i] ? null : plainRequest(story.fields.description),
      boundary: boundary && boundary !== requests[i] ? boundary : null,
      ...(i === 1 && history && { history }) };
  });
  if (items.some((item) => !item) || items[0].url === items[1].url) return null;
  return { items, focus };
}

const linkDirections = new Set(['is blocked by', 'blocks', 'duplicates', 'is duplicated by']);

export function issueLinkTarget(link) {
  const inward = link?.inwardIssue;
  const outward = link?.outwardIssue;
  if (Boolean(inward) === Boolean(outward)) return null;
  const target = inward ?? outward;
  return isId(target.id) ? target : null;
}

function linksTo(link, related) {
  const target = issueLinkTarget(link);
  return Boolean(target && target.id === related.id && (!target.key || target.key === related.key));
}

export function hasIssueLink(issue, related) {
  return (issue.fields.issuelinks ?? []).some((link) => linksTo(link, related));
}

// Jira administrators can rename either end independently of the link type.
function recordedRelations(issue, related) {
  const labels = new Set();
  for (const link of issue.fields.issuelinks ?? []) {
    if (!linksTo(link, related)) continue;
    const value = link.inwardIssue ? link.type?.inward : link.type?.outward;
    const label = typeof value === 'string' && value.trim().toLowerCase();
    if (linkDirections.has(label)) labels.add(label);
  }
  return [...labels].sort();
}

function linkSignature(issue) {
  return (issue.fields.issuelinks ?? []).map(link => {
    const target = issueLinkTarget(link);
    return JSON.stringify([target?.id, target?.key, link.inwardIssue ? link.type?.inward : link.type?.outward]);
  }).sort();
}

function reuseTarget(fields, duplicates) {
  if (duplicates.has('reuse')) return null;
  const entry = /^([A-Z][A-Z0-9_]*-[1-9]\d*) for ([\p{L}][\p{L} ’'-]+)\.?$/u.exec(storyQuote(fields.reuse, 100) ?? '');
  if (!entry || entry[2].trim().split(/\s+/).length < 2 ||
      /\b(?:tbd|pending|unknown|todo|maybe|unless|not|unconfirmed|undecided)\b/i.test(entry[2])) return null;
  return entry[1];
}

function intakeSeverity(id, missing, fields, evidenceKind) {
  switch (id) {
    case 'need':
      return missing.length ? 'warning' : 'positive';
    case 'validation':
      return missing.includes('Acceptance criteria') ? 'warning' : 'positive';
    case 'access':
      if (!missing.includes('Visibility')) return 'positive';
      return 'visibility' in fields ? 'warning' : 'context';
    case 'bias':
      return !evidenceKind && !missing.includes('Evidence') ? 'positive' : 'context';
    default:
      return missing.length ? 'context' : 'positive';
  }
}

export function reviewIssue(issue, evidence = { issues: [], pages: [], complete: false }) {
  const storyDuplicates = new Set();
  const passages = Object.create(null);
  const fields = storyInputs(issue, storyDuplicates, passages);
  const origin = issueCitation(issue);
  const criteria = acceptanceEntries(issue, passages);
  const observations = [];
  const repeatedEvidence = storyDuplicates.has('evidence') || storyDuplicates.has('counterevidence');
  const findings = checklist.map(([id, required]) => {
    const evidenceKind = id === 'bias' && !repeatedEvidence ? evidenceQualification(fields.evidence) : undefined;
    const counts = id === 'bias' && !evidenceKind && failureCounts(fields, storyDuplicates);
    const missing = required.filter((field) => {
      if (field === 'Acceptance criteria') return !criteria.some(entry => !entry.unresolved);
      const answer = fields[field.toLowerCase()]?.trim();
      if (field === 'Evidence' && evidenceKind === 'assumption') return true;
      if (isUnanswered(answer)) return true;
      return ['Evidence', 'User need', 'Audience', 'Outcome', 'Validation', 'Success threshold', 'Visibility'].includes(field) &&
        (isUnresolved(answer) || /^no (supporting )?evidence[.!?]?$/i.test(answer));
    });
    const severity = counts ? counts.severity : intakeSeverity(id, missing, fields, evidenceKind);
    return { id, missing, severity, ...(counts && { impact: counts.impact, action: counts.action, rates: counts.rates }),
      ...(evidenceKind && { evidenceKind }), ...(id === 'bias' && repeatedEvidence && { repeated: true }) };
  });
  const validation = findings.find((item) => item.id === 'validation');
  const hasMeasure = !validation.missing.includes('Validation');
  const hasThreshold = !validation.missing.includes('Success threshold');
  const bias = findings.find((item) => item.id === 'bias');
  if (!repeatedEvidence && hasCounterpoint(fields.counterevidence) && !bias.rates?.some(rate => rate.key === 'counterevidence')) {
    const pilot = hasMeasure && hasThreshold && !storyDuplicates.has('validation') && !storyDuplicates.has('success threshold');
    const alternative = pilot || storyDuplicates.has('alternatives') ? null : storyQuote(fields.alternatives);
    findings.push({
      id: 'feedback', severity: 'warning', pilot,
      action: pilot ? 'Does the pilot measure cover this concern?'
        : alternative ? 'How would each option address this concern?'
          : 'What would resolve this concern for the people affected?',
    });
  }
  if (hasMeasure !== hasThreshold || (!hasMeasure && ('validation' in fields || 'success threshold' in fields))) {
    findings.push({ id: 'pilot', missing: validation.missing.filter(key => key !== 'Acceptance criteria'), severity: 'warning' });
  }
  if (issue.fields.acceptanceUnavailable && !fields['acceptance criteria']) {
    validation.severity = 'warning';
  }
  const overlap = findings.find((item) => item.id === 'overlap');
  const titleMatches = [];
  const targetKey = reuseTarget(fields, storyDuplicates);
  const answersOverlap = comparison => targetKey && comparison?.items[1].label === targetKey;
  let reused = evidence.graphMatches?.find(match => match.basis === 'structured' && answersOverlap(match.comparison));
  for (const related of evidence.issues) {
    const comparison = compareStories(issue, related);
    if (!comparison) continue;
    const citation = issueCitation(related);
    const match = related.match;
    const exact = match?.kind === 'structured';
    const reuse = exact && answersOverlap(comparison);
    if (reuse) reused = citation;
    const relations = recordedRelations(issue, related);
    if (relations.length) {
      const target = comparison.items[1];
      const resolution = jiraResolution(related);
      if (resolution) target.history = { ...target.history, resolution };
      observations.push({ comparison: { ...comparison, directions: relations }, reused: reuse });
      continue;
    }
    if (reuse) {
      observations.push({ comparison, reused: true });
      continue;
    }
    if (!exact && !hasIssueLink(issue, related)) {
      comparison.titleOnly = true;
      titleMatches.push({ unique: match?.unique ?? [], related, comparison });
    }
    overlap.severity = 'warning';
    observations.push({ comparison });
  }
  if ('reuse' in fields && !evidence.provisional) {
    findings.push({ id: 'reuse', severity: reused ? 'positive' : 'warning', ...(reused && { source: { url: reused.url } }) });
  }
  if (titleMatches.length && !observations.some(row => !row.reused && !row.comparison.titleOnly && !row.comparison.directions)) {
    const missing = titleMatches[0].unique.filter(word => titleMatches.every(entry => entry.unique.includes(word)));
    focusTitleComparison(issue, missing, titleMatches);
  }
  if (storyDuplicates.has('owner recommendation')) {
    findings.push({ id: 'owner-unclear', severity: 'warning' });
  } else {
    const { vote, reason } = ownerRecommendation(passages['owner recommendation']?.[0].value);
    if (vote === 'no-go') {
      const hold = origin?.revision && !evidence.provisional && savedHold(fields, storyDuplicates, reason);
      findings.push({ id: 'owner-stop', severity: 'critical', ...(hold && { hold }) });
    }
  }
  const revision = issue.fields.updated;
  const snapshot = reviewDecisions(fields, storyDuplicates, evidence, findings, revision);
  return { kind: 'review', observations, coverageComplete: evidence.complete, issueId: issue.id, revision,
    findings, snapshot };
}

function reviewDecisions(fields, storyDuplicates, evidence, findings, revision) {
  const validDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date ?? '') && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
  const launchChecks = [];
  const priorDecisions = [];
  const proposed = fields['proposed date'];
  const hasProposedDate = !storyDuplicates.has('proposed date') && validDate(proposed);
  for (const page of evidence.pages) {
    const sourceText = page.text ?? page.citation.passage;
    const decisionDuplicates = new Set();
    const record = namedFields(sourceText, decisionDuplicates);
    const unambiguous = (!('decision' in record) || !isUnresolved(record.decision)) &&
      ['status', 'owner', 'audience', 'scope', 'not before', 'decision', 'superseded by'].every((key) => !decisionDuplicates.has(key));
    const boundaries = ['audience', 'scope'].map((key) => {
      if (storyDuplicates.has(key) || decisionDuplicates.has(key) || isUnresolved(fields[key]) || isUnresolved(record[key])) return 'unknown';
      return fields[key].toLowerCase() === record[key].toLowerCase() ? 'matches' : 'different';
    });
    if ('decision' in record || 'not before' in record || 'superseded by' in record) priorDecisions.push(page.citation);
    if (!('not before' in record) && record.status === 'Accepted' && record.decision &&
        boundaries.every(value => value === 'matches') && !('superseded by' in record)) {
      const text = unambiguous && storyQuote(record.decision, 160);
      findings.push({ id: 'prior-' + page.citation.url, severity: 'warning', source: page.citation, prior: text || null });
      continue;
    }
    const applicable = record.status === 'Accepted' && !isUnresolved(record.owner) && unambiguous && boundaries.every((value) => value === 'matches') &&
        !('superseded by' in record) && validDate(record['not before']);
    if (applicable) {
      const decision = storyQuote(record.decision, 160);
      const confirmed = hasProposedDate && proposed >= record['not before'] && decision && page.citation.revision && storyQuote(record.owner, 60) &&
        !decisionDuplicates.has('launch conditions confirmed for') && !decisionDuplicates.has('confirmed by') &&
        record['launch conditions confirmed for'] === proposed && record['confirmed by'] === record.owner;
      launchChecks.push({ date: record['not before'], confirmed, source: page.citation });
    }
    if ((!applicable || !hasProposedDate) && ('not before' in record || record['superseded by'] || decisionDuplicates.has('superseded by')) &&
        !boundaries.includes('different')) {
      const earliest = applicable ? record['not before'] : null;
      findings.push({ id: 'decision', severity: 'warning', source: page.citation, earliest });
    }
  }
  const hasOpenDecision = findings.some(item => item.id === 'decision');
  launchChecks.sort((a, b) => b.date.localeCompare(a.date) || a.source.url.localeCompare(b.source.url));
  if (!evidence.provisional && !hasOpenDecision && !storyDuplicates.has('proposed date') &&
      'proposed date' in fields && !hasProposedDate) {
    findings.push({ id: 'date-open', severity: 'warning' });
  }
  if (!evidence.provisional && hasProposedDate && (evidence.pageGap || (!launchChecks.length && !hasOpenDecision))) {
    const reason = evidence.pageGap ? 'linked-source-unavailable'
      : evidence.complete ? 'no-matching-decision' : 'lookup-incomplete';
    findings.push({ id: 'launch-gap', severity: 'warning', reason });
  }
  for (const [index, check] of (hasProposedDate ? launchChecks : []).entries()) {
    const { date, source, confirmed } = check;
    const days = (Date.parse(date) - Date.parse(proposed)) / 86400000;
    const early = days > 0;
    const id = early ? 'date-conflict' : 'date-met';
    findings.push({
      id: !early && confirmed ? 'launch-confirmed-' + source.url : index ? id + '-' + source.url : id,
      severity: early ? 'critical' : confirmed ? 'positive' : 'warning',
      earliest: date, days, source,
    });
  }
  return {
    revision,
    proposed: hasProposedDate ? proposed : null,
    decisions: priorDecisions.map(({ url, label, revision }) => ({ url, label, revision })),
    launches: launchChecks.map(({ source, date, confirmed }) => ({
      url: source.url, label: source.label, revision: source.revision, earliest: date, confirmed: Boolean(confirmed),
    })),
  };
}

export async function prepareCreatedIssue({ issueId, sources, settings, store }) {
  if (!isId(issueId) || !parseSettings(settings)) return { kind: 'ignored' };
  const issue = await sources.readIssue(issueId);
  if (!issue || issue.id !== issueId) throw new Error('Issue unavailable for automatic review');
  if (!inScope(issue, settings)) return { kind: 'out-of-scope' };
  const review = reviewIssue(issue, { issues: [], pages: [], complete: false, provisional: true });
  await store.set(issueId, { revision: review.revision,
    findings: review.findings.map(({ id, severity }) => ({ id, severity })) });
  return { kind: 'prepared' };
}

export function issueInputsChanged(prior, current) {
  if (!current?.fields || current.id !== prior.id || current.key !== prior.key ||
      issueCitation(current)?.url !== issueCitation(prior)?.url) return true;
  const before = prior.fields;
  const after = current.fields;
  return after.updated !== before.updated || after.project?.id !== before.project?.id ||
    after.issuetype?.id !== before.issuetype?.id || after.status?.id !== before.status?.id ||
    after.status?.statusCategory?.key !== before.status?.statusCategory?.key ||
    after.resolution?.name !== before.resolution?.name || after.summary !== before.summary ||
    after.acceptanceUnavailable !== before.acceptanceUnavailable || after.acceptanceCriteria !== before.acceptanceCriteria ||
    !isDeepStrictEqual(after.description, before.description) ||
    !isDeepStrictEqual(linkSignature(current), linkSignature(prior));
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
  if (issueInputsChanged(issue, fresh)) return { kind: 'stale' };
  const current = await enhance({ issue: fresh, evidence, sources, settings });
  if (current.kind !== 'review') return current;
  current.automatic = 'Fresh viewer review. No automatic result confirmed for this revision.';
  if (automatic?.revision === fresh.fields.updated) {
    current.automatic = 'Prepared automatically when this story was saved.';
  }
  return current;
}
