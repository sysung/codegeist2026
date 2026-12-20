import { isDeepStrictEqual } from 'node:util';
import { intakeFinding } from './finding-copy.js';
import { failureCounts } from './failure-counts.js';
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

export function namedFields(text, duplicates, passages) {
  const result = Object.create(null);
  let active;
  const headings = new Set([...checklist.flatMap(([, , fields]) => fields), 'Scope', 'Proposed date', 'Not before', 'Owner', 'Status', 'Decision', 'Superseded by', 'Owner recommendation'].map((key) => key.toLowerCase()));
  for (const line of text.split('\n')) {
    const match = /^([A-Za-z][A-Za-z ]{1,40}):\s*(.*)$/.exec(line.trim());
    const heading = line.trim().replace(/^#+\s*/, '').toLowerCase();
    const key = headings.has(heading) ? heading : match?.[1].trim().toLowerCase();
    if (!key && /^#+\s/.test(line)) {
      active = undefined;
      continue;
    }
    if (key) {
      if (key in result) duplicates?.add(key);
      active = key;
      result[active] = match?.[2].trim() ?? '';
      if (passages) (passages[active] ??= []).push({ line: line.trim(), value: result[active] });
    } else if (active && line.trim()) {
      result[active] = [result[active], line.trim()].filter(Boolean).join(' ');
      if (passages) {
        const entry = passages[active].at(-1);
        entry.line += ' ' + line.trim();
        entry.value = [entry.value, line.trim()].filter(Boolean).join('\n');
      }
    }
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
      revision: issue.fields.updated };
  } catch { return null; }
}

export function storyInputs(issue, duplicates) {
  const description = documentText(issue.fields.description);
  const fields = namedFields(description, duplicates);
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

function isUnanswered(value) {
  const answer = value?.replace(/\s+/g, ' ').trim();
  return !answer || /^(unknown|tbd|todo|not sure|placeholder|n\/a|pending|undecided|unresolved|unassigned|(not(?: yet)?|to be) (decided|determined|defined|confirmed|specified|assigned|identified|named|set)|\?+|\.{2,})[.!?]*$/i.test(answer);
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
  return !isUnresolved(text) && text.length <= limit && !/https?:\/\/|www\.|[<>]/i.test(text) ? text : null;
}

function counterpoint(value) {
  const text = value?.replace(/\s+/g, ' ').trim();
  if (isUnresolved(text) || /^(?:no counterevidence|none)(?: known| observed| recorded| reported| found)?[.!?]*$/i.test(text)) return null;
  return storyQuote(text, 200) ?? 'See the counterevidence in the saved Story.';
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
  if (!title || missing.length < 2 || sensitiveText.test(title)) return null;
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

function focusTitleComparison(issue, missing, matches, overlap) {
  const focus = comparisonDetail(issue, missing);
  if (!focus) return;
  const { phrase, literal } = focus;
  let read = 0;
  let mentions = 0;
  for (const { related, row } of matches) {
    const text = documentText(related.fields.description);
    if (!text.trim()) continue;
    read++;
    const found = literal.test(text);
    if (found) mentions++;
    const wording = found ? `mentions “${phrase}”` : `lacks the phrase “${phrase}”`;
    row.comparison.detail = { phrase, found };
    row.text = `Similar title · ${related.key} description ${wording}`;
    row.comparison.action = row.text;
  }
  if (read !== matches.length) return;
  overlap.impact = read === 1 ? `The other description ${mentions ? 'mentions' : 'lacks the phrase'} “${phrase}”.`
    : `“${phrase}” appears in ${mentions} of ${read} descriptions.`;
  overlap.action = read === 1 ? 'Does the other request cover that detail?'
    : 'Which request, if any, covers that detail?';
}

export function jiraRecordExcerpt(value, limit = 100) {
  const text = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  if (isUnresolved(text) || text.length > limit || !/\p{L}/u.test(text) ||
      !/^[\p{L}\p{M}\p{N} ,.!?;:'’"“”()–—-]+$/u.test(text) ||
      /\b(password|secret|token|credentials?|private key|api key|confidential)\b|\bwww\./i.test(text) ||
      /^(?:none recorded|no (?:decision|recommendation|status|resolution)(?: (?:yet|recorded|provided))?)[.!?]*$/i.test(text)) return null;
  return text;
}

function savedHold(fields, duplicates) {
  if ('superseded by' in fields || duplicates.has('decision') || duplicates.has('status') ||
      /\b(superseded|withdrawn|replaced|obsolete|cancelled|canceled|reopened|approved|overruled)\b/i.test(fields.status ?? '')) return null;
  const note = jiraRecordExcerpt(fields.decision);
  // Only quote a single confirmation condition. Other notes stay in Jira.
  if (!note || !/^(?:hold|defer|pause|postpone|wait) until (?:[\p{L}’'-]+ ){1,5}(?:confirms?|verif(?:y|ies)|validates?) [\p{L} ’'-]+\.?$/iu.test(note) ||
      /\b(and|or|but|then|unless|superseded|withdrawn|obsolete|overruled|go ahead|proceed|resume|approved|pii|personal data|medical|diagnosis|salary|unknown|tbd|todo)\b/i.test(note)) return null;
  return note;
}

function jiraResolution(issue) {
  const resolution = jiraRecordExcerpt(issue.fields.resolution?.name, 45);
  return resolution && !/^(?:done|closed|resolved|unresolved|open|complete|completed)[.!?]*$/i.test(resolution) ? resolution : null;
}

function relatedRecord(fields, duplicates, related) {
  if (fields['superseded by'] || ['decision', 'owner recommendation', 'status', 'superseded by'].some((key) => duplicates.has(key))) {
    return { text: 'The related Story has multiple or superseded entries.', action: 'Which record is current?' };
  }
  const decision = jiraRecordExcerpt(fields.decision);
  const recommendation = fields['owner recommendation'];
  const vote = /^(go|no-go|clarify)$/i.test(recommendation ?? '') ? recommendation : null;
  if (decision) {
    return {
      text: (vote ? `${vote} recommendation · ` : 'Decision note · ') + `“${decision}”`,
      action: 'What has changed since this review?',
    };
  }
  const resolved = jiraResolution(related);
  if (resolved) {
    return { text: `Jira resolution · ${resolved}`, action: /^duplicate$/i.test(resolved)
      ? 'Which ticket carries the original request?' : 'What has changed since that resolution?' };
  }
  if (vote) {
    return { text: `Owner recommendation · ${vote}`, impact: `${related.key} recommends ${vote}.`,
      action: `What led to the ${vote} recommendation?` };
  }
  return null;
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
  const inputs = [storyInputs(issue), storyInputs(related, repeated)];
  const sameType = issue.fields.issuetype?.id && issue.fields.issuetype.id === related.fields.issuetype?.id;
  const history = includeHistory && sameType ? relatedRecord(inputs[1], repeated, related) : null;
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
    const title = comparisonExcerpt(story.fields.summary);
    return { label: source.label, url: source.url,
      description: requests[i] ? null : plainRequest(story.fields.description),
      request: requests[i] ?? (title ? `Title only · ${title}` : 'Request unclear'),
      boundary: boundary && boundary !== requests[i] ? boundary : null,
      ...(i === 1 && history && { history: history.text }) };
  });
  if (items.some((item) => !item) || items[0].url === items[1].url) return null;
  const boundaryQuestion = focus === 'visibility' ? 'Can one feature meet both visibility rules?'
    : focus === 'audience' ? 'Can the existing work serve both audiences?'
    : focus === 'acceptance criteria' ? 'Would the same change pass both acceptance checks?'
    : null;
  const comparisonQuestion = includeHistory && related.fields.status?.statusCategory?.key === 'done' ? 'What happened with the related request?'
    : boundaryQuestion ?? 'Can one implementation cover both requests?';
  const [goal, otherGoal] = inputs.map((fields) => comparisonExcerpt(fields.outcome));
  const shared = goal && !goal.endsWith('…') && goal === otherGoal;
  const comparisonImpact = shared ? `Same outcome · “${goal}”` : requests[1] ? `Related request · “${requests[1]}”` : items[1].request;
  const impact = history?.impact ?? (history ? `${related.key} · ${history.text}` : comparisonImpact);
  const action = requests.every(Boolean) ? history?.action ?? comparisonQuestion
    : 'Confirm both requests before reusing the work.';
  return { items, action, impact, boundaryQuestion, focus };
}

const linkAdvice = new Map([
  ['is blocked by', ['This Story may need to wait for the linked work.', 'What, if anything, do we still need from that ticket?']],
  ['blocks', ['A delay here could affect the linked work.', 'Does the linked ticket still depend on this Story?']],
  ['duplicates', ['The linked work may already cover this need.', 'What, if anything, is missing from that ticket?']],
  ['is duplicated by', ['Both requests may involve the same work.', 'Does this Story cover all of the linked request?']],
]);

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
    if (linkAdvice.has(label)) labels.add(label);
  }
  return [...labels].sort();
}

export function relationsChanged(issue, fresh, related) {
  return related.some((other) => hasIssueLink(issue, other) !== hasIssueLink(fresh, other) ||
    recordedRelations(issue, other).join() !== recordedRelations(fresh, other).join());
}

function quotedWords(words) {
  return new Intl.ListFormat('en').format(words.slice(0, 3).map(word => `“${word}”`));
}

function reusePlan(fields, duplicates) {
  if (duplicates.has('reuse')) return null;
  const entry = /^([A-Z][A-Z0-9_]*-[1-9]\d*) for ([\p{L}][\p{L} ’'-]+)\.?$/u.exec(storyQuote(fields.reuse, 100) ?? '');
  if (!entry || entry[2].trim().split(/\s+/).length < 2 ||
      /\b(?:tbd|pending|unknown|todo|maybe|unless|not|unconfirmed|undecided)\b/i.test(entry[2])) return null;
  return { key: entry[1], purpose: entry[2] };
}

export function reviewIssue(issue, evidence = { issues: [], pages: [], complete: false, coverage: [] }) {
  const storyDuplicates = new Set();
  const fields = storyInputs(issue, storyDuplicates);
  const origin = issueCitation(issue);
  const storySources = origin ? [origin] : [];
  const observations = [];
  function observe(id, severity, text, citations = storySources, details = {}) {
    const links = new Map(citations.map(({ label, url }) => [url, { label, url }]));
    const row = { id, severity, text, citations: [...links.values()], ...details };
    observations.push(row);
    return row;
  }
  const findings = checklist.map(([id, title, required]) => {
    const evidenceKind = id === 'bias' ? evidenceQualification(fields.evidence) : undefined;
    const counts = id === 'bias' && !evidenceKind && failureCounts(fields, storyDuplicates);
    const missing = required.filter((field) => {
      const answer = fields[field.toLowerCase()]?.trim();
      if (field === 'Evidence' && evidenceKind === 'assumption') return true;
      if (isUnanswered(answer)) return true;
      return ['Evidence', 'User need', 'Audience', 'Outcome', 'Acceptance criteria', 'Validation', 'Success threshold', 'Visibility'].includes(field) &&
        (isUnresolved(answer) || /^no (supporting )?evidence[.!?]?$/i.test(answer));
    });
    const stated = required.filter((field) => !missing.includes(field))
      .map((field) => {
        const value = fields[field.toLowerCase()];
        const snippet = value.length > 130 ? `${value.slice(0, 127).replace(/\s+\S*$/, '')}…` : value;
        return `${field}: ${snippet}`;
      });
    return { id, title, missing, ...(counts ? { ...counts, source: origin } : intakeFinding(id, missing, fields, evidenceKind)),
      ...(evidenceKind && { evidenceKind }),
      detail: [...stated, ...(missing.length ? [`Open: ${missing.join(', ').toLowerCase()}`] : [])].join(' · ').replace(/[.?!]?$/, '.'),
      citations: [...storySources] };
  });
  const validation = findings.find((item) => item.id === 'validation');
  const hasMeasure = !validation.missing.includes('Validation');
  const hasThreshold = !validation.missing.includes('Success threshold');
  const target = hasMeasure && hasThreshold && !storyDuplicates.has('validation') && !storyDuplicates.has('success threshold')
    && storyQuote(fields['success threshold'], 78);
  if (target && validation.severity === 'positive') validation.impact = `Pilot target · ${target}`;
  const bias = findings.find((item) => item.id === 'bias');
  const concern = !storyDuplicates.has('counterevidence') && counterpoint(fields.counterevidence);
  if (concern) bias.counterpoint = concern;
  if (concern && bias.severity === 'positive') {
    const pilot = hasMeasure && hasThreshold && !storyDuplicates.has('validation') && !storyDuplicates.has('success threshold');
    const alternative = pilot || storyDuplicates.has('alternatives') ? null : storyQuote(fields.alternatives);
    Object.assign(bias, {
      label: pilot ? 'Counterevidence recorded' : 'Concern to check',
      severity: pilot ? 'positive' : 'warning', impact: concern, source: origin, feedback: true, alternative,
      action: pilot ? 'Does the pilot measure cover this concern?'
        : alternative ? 'How would each option address this concern?'
          : 'What would resolve this concern for the people affected?',
    });
  }
  if (!hasMeasure && !hasThreshold && (fields.validation || fields['success threshold'])) {
    findings.push({ id: 'pilot', title: 'Pilot plan', missing: ['Validation', 'Success threshold'], severity: 'warning',
      label: 'Pilot measure and threshold missing', impact: 'The pilot lacks a measure and a rule for deciding whether to continue.',
      action: 'Name the user outcome the pilot will measure and set a target.',
      detail: 'The Story leaves the pilot measure and success threshold open.', citations: validation.citations });
  } else if (hasMeasure !== hasThreshold) {
    findings.push({ id: 'pilot', title: 'Pilot plan', missing: validation.missing.filter((key) => key !== 'Acceptance criteria'),
      severity: 'warning', label: hasMeasure ? 'Pilot threshold missing' : 'Pilot measure missing',
      impact: hasMeasure ? 'The pilot lacks a rule for deciding whether to continue.' : 'The target has no measure to compare it with.',
      action: !hasMeasure ? 'Name the user outcome the pilot will measure.'
        : /\b(faster|quicker|seconds?|minutes?|time)\b/i.test(fields.validation)
          ? 'Set a minimum time saving against the current task.'
          : 'What share of users must succeed for the pilot to continue?',
      detail: hasMeasure ? 'The Story names a measure without a success threshold.' : 'The Story sets a target without a measure.',
      citations: validation.citations });
  }
  if (issue.fields.acceptanceUnavailable && !fields['acceptance criteria']) {
    validation.severity = 'warning';
    validation.label = 'Acceptance criteria unverified';
    validation.impact = 'The configured field could not be checked.';
    validation.action = 'Check the field or include the criteria in Description.';
    validation.detail = 'Acceptance criteria could not be verified. Check the configured Jira field or add criteria to the description.';
  }
  const overlap = findings.find((item) => item.id === 'overlap');
  const linkFindings = [];
  const titleMatches = [];
  const plan = reusePlan(fields, storyDuplicates);
  const answersOverlap = comparison => plan && comparison && comparison.items[1].label === plan.key && !comparison.items[1].history;
  let reused = evidence.graphMatches?.find(match => match.basis === 'structured' && answersOverlap(match.comparison));
  let preferred;
  for (const related of evidence.issues) {
    const comparison = compareStories(issue, related);
    if (!comparison) continue;
    const citation = issueCitation(related);
    const citations = [...storySources, citation];
    overlap.citations.push(citation);
    const relations = recordedRelations(issue, related);
    if (relations.length) {
      const [relation] = relations;
      const multiple = relations.length > 1;
      const label = multiple ? `Multiple links to ${related.key}` : `Jira link · ${relation} ${related.key}`;
      const [effect, action] = multiple ? ['The tickets have more than one relationship.', 'Which link still applies?'] : linkAdvice.get(relation);
      const record = relations.map((text) => `${issue.key} ${text} ${related.key}`).join(' · ');
      const resolution = jiraResolution(related);
      const target = comparison.items[1];
      const impact = resolution ? `${related.key} resolution · ${resolution}` : target.history ?? effect;
      if (resolution && target.history !== `Jira resolution · ${resolution}`) {
        target.history = [target.history, `Jira resolution · ${resolution}`].filter(Boolean).join(' · ');
      }
      linkFindings.push({ id: `jira-link-${related.id}`, title: label, label, severity: 'warning', impact, action,
        detail: impact, source: citation, citations, missing: [] });
      observe(related.key, 'warning', record, citations, { comparison: { ...comparison, action, impact, relation: record, directions: relations } });
      continue;
    }
    const match = related.match;
    const exact = match?.kind === 'structured';
    if (exact && answersOverlap(comparison)) {
      reused = citation;
      observe(related.key, 'positive', fields.reuse, citations, { comparison: { ...comparison, action: `Reuse · ${plan.purpose}` } });
      continue;
    }
    if (!exact && !hasIssueLink(issue, related)) {
      const reason = match?.shared?.length ? `Title match only · ${quotedWords(match.shared)}` : 'Similar title only';
      const row = observe(related.key, 'warning', reason, citations, { comparison: { ...comparison, titleOnly: true, action: reason } });
      titleMatches.push({ unique: match?.unique ?? [], related, row });
      continue;
    }
    const priority = 2 * Number(exact) + Number(Boolean(comparison.items[1].history));
    if (!preferred || priority > preferred.priority) preferred = { ...comparison, priority };
    observe(related.key, 'warning', comparison.action, citations, { comparison });
  }
  if ('reuse' in fields && !evidence.provisional) {
    const label = reused ? `Reuse planned with ${plan.key}` : 'Reuse plan unverified';
    const impact = reused ? `Reuse · ${plan.purpose}` : 'The saved plan could not be tied to one confirmed match.';
    const action = reused ? 'Check what the existing Story still needs to cover.'
      : plan ? 'Check the Story key, scope and prior decision.' : 'Use one Reuse line with a Story key followed by “for” and its purpose.';
    const citations = reused ? [...storySources, { label: reused.label, url: reused.url }] : storySources;
    findings.push({ id: 'reuse', title: 'Related work', label, impact, action, detail: impact, missing: [],
      severity: reused ? 'positive' : 'warning', source: citations[1], citations });
  }
  if (preferred) {
    overlap.severity = 'warning';
    overlap.label = 'Related work needs comparison';
    overlap.impact = preferred.impact;
    overlap.source = preferred.items[1];
    overlap.action = preferred.action;
    overlap.detail += ` Compare ${overlap.source.label}.`;
  } else if (titleMatches.length) {
    const count = titleMatches.length;
    const missing = titleMatches[0].unique.filter(word => titleMatches.every(entry => entry.unique.includes(word)));
    overlap.severity = 'warning';
    overlap.label = count === 1 ? '1 similar Jira title' : `${count} similar Jira titles`;
    overlap.impact = missing.length ? `Only this title mentions ${quotedWords(missing)}.` : 'Similar wording can describe different work.';
    overlap.action = count === 1 ? 'Would the same change cover both requests?' : 'Which request, if any, covers the same task?';
    focusTitleComparison(issue, missing, titleMatches, overlap);
    // A title lead can expose a difference to check, never the other owner's decision.
    const question = titleMatches[0].row.comparison.boundaryQuestion;
    if (question && titleMatches.every(({ row }) => row.comparison.boundaryQuestion === question)) {
      overlap.action = question;
    }
    overlap.compareTitles = true;
  } else if (evidence.provisional && !overlap.missing.length) {
    overlap.label = 'Prior work described';
    overlap.impact = 'Related sources still need a viewer review.';
    overlap.action = 'Open the panel to compare accessible work.';
  }
  const validDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date ?? '') && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
  const launchChecks = [];
  let unverifiedObligation;
  let hasPriorDecision = false;
  for (const page of evidence.pages) {
    const sourceText = page.text ?? page.citation.passage;
    const decisionDuplicates = new Set();
    const record = namedFields(sourceText, decisionDuplicates);
    hasPriorDecision ||= Boolean(record.decision);
    overlap.citations.push(page.citation);
    const unambiguous = !storyDuplicates.has('proposed date') &&
      (!('decision' in record) || !isUnresolved(record.decision)) &&
      ['status', 'owner', 'audience', 'scope', 'not before', 'decision', 'superseded by'].every((key) => !decisionDuplicates.has(key));
    const dimensions = ['audience', 'scope'];
    const boundaries = dimensions.map((key) => {
      if (storyDuplicates.has(key) || decisionDuplicates.has(key) || isUnresolved(fields[key]) || isUnresolved(record[key])) return 'unknown';
      return fields[key].toLowerCase() === record[key].toLowerCase() ? 'matches' : 'different';
    });
    const pageSources = [...storySources, ...(page.via ? [page.via] : []), page.citation];
    const applicable = record.status === 'Accepted' && !isUnresolved(record.owner) && unambiguous && boundaries.every((value) => value === 'matches') &&
        !('superseded by' in record) && validDate(record['not before']);
    if (applicable && validDate(fields['proposed date'])) {
      const audience = storyQuote(record.audience, 36);
      const scope = storyQuote(record.scope, 54);
      const match = audience && scope ? `${audience} · ${scope}` : 'Same audience and scope';
      const path = { match, page: { label: page.citation.label, url: page.citation.url }, via: page.via };
      const decision = storyQuote(record.decision, 160);
      const confirmed = decision && page.citation.revision && storyQuote(record.owner, 60) &&
        !decisionDuplicates.has('launch conditions confirmed for') && !decisionDuplicates.has('confirmed by') &&
        record['launch conditions confirmed for'] === fields['proposed date'] && record['confirmed by'] === record.owner;
      launchChecks.push({ date: record['not before'], owner: comparisonExcerpt(record.owner) ?? 'the decision owner',
        decision, confirmed, source: page.citation, path, citations: pageSources });
    } else if (('not before' in record || record['superseded by'] || decisionDuplicates.has('superseded by')) &&
        !boundaries.includes('different')) {
      const action = storyDuplicates.has('proposed date') ? 'Keep one proposed date on the Story and refresh.'
        : applicable ? 'What launch date is the team considering?'
        : !validDate(fields['proposed date']) ? 'Add a proposed date in YYYY-MM-DD format to check timing.'
        : 'Confirm the current decision with its owner.';
      const earliest = applicable ? record['not before'] : null;
      if (!unverifiedObligation || (earliest && earliest > (unverifiedObligation.earliest ?? ''))) {
        unverifiedObligation = { source: page.citation, citations: pageSources, action, earliest,
          ...(earliest && { label: 'Launch date unconfirmed', impact: `The earliest agreed launch is ${earliest}.` }) };
      }
      const boundary = earliest && `Earliest launch · ${earliest} · ${comparisonExcerpt(record.owner) ?? 'Decision owner'}`;
      observe(page.id, 'warning', boundary || action, pageSources);
    } else {
      const difference = dimensions[boundaries.indexOf('different')];
      if (difference && record.decision && record.status === 'Accepted' && unambiguous && !('superseded by' in record)) {
        const here = storyQuote(fields[difference], 54);
        const there = storyQuote(record[difference], 54);
        const contrast = here && there ? ` · This Story says “${here}”. The decision says “${there}”.` : '';
        observe(page.id, 'context', `Different ${difference}${contrast}`, pageSources);
        continue;
      }
      const text = record.decision ? `Earlier decision · ${record.decision}` : 'Linked project documentation';
      observe(page.id, 'context', text, page.via ? pageSources : [page.citation]);
    }
  }
  if (unverifiedObligation) overlap.detail += ' Verify the possible obligation or replacement decision.';
  else if (hasPriorDecision) overlap.detail += ' Review the linked decision.';
  if (!evidence.complete && !evidence.provisional) {
    overlap.detail += ' Search or source checks were incomplete.';
  }
  if (unverifiedObligation) {
    findings.push({
      id: 'decision', title: 'Linked decision', severity: 'warning',
      label: 'Decision needs verification', impact: 'A prior commitment may limit the proposed work.',
      ...unverifiedObligation,
      missing: [], detail: 'Check whether this decision still applies.',
    });
    if (!evidence.issues.length) overlap.severity = 'context';
  }

  if (storyDuplicates.has('owner recommendation')) {
    findings.push({ id: 'owner-unclear', title: 'Owner recommendation', missing: [], severity: 'warning',
      label: 'Multiple owner recommendations', impact: 'The Story lists more than one owner decision.',
      action: 'Which decision is current?', detail: 'Owner recommendation appears more than once.',
      citations: storySources });
  } else if (fields['owner recommendation']?.toLowerCase() === 'no-go') {
    const hold = origin?.revision && !evidence.provisional && savedHold(fields, storyDuplicates);
    findings.push({ id: 'owner-stop', title: 'Owner recommendation', missing: [], severity: 'critical',
      label: 'Owner recorded No-go',
      impact: hold ? `This Story says “${hold}”` : 'This Story records a recommendation to defer.',
      action: hold ? 'Has that condition been met?' : 'Ask the owner what would justify reopening the Story.',
      detail: 'The owner recorded No-go on this Story.',
      ...(hold && { source: origin }), citations: storySources });
  }
  // The strictest date leads. Meeting it says nothing about the other terms.
  launchChecks.sort((a, b) => b.date.localeCompare(a.date) || a.source.url.localeCompare(b.source.url));
  const proposed = fields['proposed date'];
  if (!evidence.provisional && !unverifiedObligation && !storyDuplicates.has('proposed date') &&
      'proposed date' in fields && !validDate(proposed)) {
    findings.push({ id: 'date-open', title: 'Launch date', severity: 'warning', missing: [],
      label: 'Proposed date unclear', impact: 'The proposed date could not be compared with a launch decision.',
      action: 'Which calendar date is intended?', detail: 'Proposed date is unresolved or invalid.', citations: storySources });
  }
  if (!evidence.provisional && !unverifiedObligation && !storyDuplicates.has('proposed date') &&
      validDate(proposed) && (!launchChecks.length || evidence.pageGap)) {
    const impact = launchChecks.length ? `Some linked sources for ${proposed} could not be checked.`
      : evidence.pageGap || !evidence.complete ? `The review could not verify the proposed date of ${proposed}.`
      : `No matching decision was found for the proposed date of ${proposed}.`;
    const action = 'Check with the release owner or link the decision and refresh.';
    findings.push({ id: 'launch-gap', title: 'Launch date', severity: 'warning', label: 'Check launch timing',
      impact, action, detail: impact, missing: [], source: origin, citations: storySources });
  }
  for (const [index, check] of launchChecks.entries()) {
    const { date, owner, decision, source, path, citations } = check;
    const history = decision ? { label: 'Accepted decision', text: `“${decision}”`, source } : undefined;
    const days = (Date.parse(date) - Date.parse(proposed)) / 86400000;
    const early = days > 0;
    if (!early && check.confirmed) {
      const label = 'Launch confirmation recorded';
      const impact = `${owner} · Conditions confirmed for ${proposed}.`;
      findings.push({ id: `launch-confirmed-${source.url}`, title: 'Linked decision', missing: [], severity: 'positive',
        label, impact, action: 'Check the confirmation against the release plan.', detail: impact, earliest: date, source, citations,
        history, decisionPath: path });
      observe(source.url, 'positive', `${impact} Earliest ${date} · ${source.revision}`, citations, { decisionPath: path });
      observe(`decision-${source.url}`, 'positive', `Accepted decision · “${decision}”`, [source]);
      continue;
    }
    const severity = early ? 'critical' : 'warning';
    const impact = early ? `${proposed} is ${days} ${days === 1 ? 'day' : 'days'} before ${date}.`
      : `Proposed ${proposed} · Earliest ${date}.`;
    const action = early ? `Check ${date} or later with ${owner}.` : `Has ${owner} confirmed the launch conditions?`;
    const label = early ? 'Proposed date conflicts with a decision' : 'Date fits · Check launch conditions';
    const id = early ? 'date-conflict' : 'date-met';
    findings.push({ id: index ? `${id}-${source.url}` : id, title: 'Linked decision', missing: [], severity,
      label, impact, action, detail: impact, earliest: date, days, source, citations,
      history, decisionPath: path });
    observe(source.url, severity, `Proposed ${proposed} · Earliest ${date} · ${owner}`, citations, { decisionPath: path });
    if (decision) observe(`decision-${source.url}`, severity, `Accepted decision · “${decision}”`, [source]);
  }
  for (const item of findings) {
    if (item.id === 'reuse') {
      observe(item.id, item.severity, `${item.label} · ${item.impact}`, item.citations);
      continue;
    }
    if (item.counterpoint && !item.rates) {
      if (item.feedback) observe('evidence', item.severity, `Evidence · ${storyQuote(fields.evidence, 200) ?? 'See the saved Story.'}`, item.citations);
      observe('counterevidence', item.severity, `Counterevidence · ${item.counterpoint}`, item.citations);
      if (item.feedback) continue;
    }
    if (item.rates) {
      if (!item.rates.length) observe(item.id, item.severity, `${item.impact} ${item.action}`, item.citations);
      for (const key of ['evidence', 'counterevidence']) {
        if (storyDuplicates.has(key)) continue;
        const rate = item.rates.find(row => row.key === key);
        const excerpt = comparisonExcerpt(fields[key]);
        if (rate) {
          observe(key, item.severity, `${rate.setting} · ${rate.failed} of ${rate.total} ${rate.unit} failed (${rate.rate})`, item.citations);
        } else if (excerpt) {
          observe(key, item.severity, `${key === 'evidence' ? 'Evidence' : 'Counterevidence'} · ${excerpt}`, item.citations);
        }
      }
      continue;
    }
    if (item.id === 'pilot') {
      const input = (hasMeasure && fields.validation) || (hasThreshold && fields['success threshold']) || item.impact;
      observe(item.id, item.severity, `${item.label} · ${input}`);
      continue;
    }
    if (item.evidenceKind) {
      const excerpt = comparisonExcerpt(fields.evidence);
      observe(item.id, item.severity, [item.label, excerpt, `${item.impact} ${item.action}`].filter(Boolean).join(' · '), item.citations);
      continue;
    }
    if (item.earliest || item.id === 'decision' || item.severity === 'context' || !item.label || (item.id === 'overlap' && (evidence.issues.length || unverifiedObligation))) continue;
    if (item.id === 'owner-stop' || item.id === 'owner-unclear' || (item.id === 'need' && item.missing.length > 1)) {
      observe(item.id, item.severity, `${item.label} · ${item.impact} ${item.action}`, item.citations);
      continue;
    }
    const stated = { need: fields.outcome, validation: fields['acceptance criteria'], access: fields.visibility,
      bias: fields.evidence, risk: fields.risks, overlap: fields['existing work'] };
    const detail = item.severity === 'positive' ? stated[item.id] : null;
    const text = detail ? `${item.label} · ${detail}` : `${item.label} · ${item.impact}`;
    observe(item.id, item.severity, text);
  }
  if (hasMeasure && hasThreshold) observe('pilot-target', 'positive', `Pilot success threshold · ${fields['success threshold']}`);
  const recommendation = !storyDuplicates.has('owner recommendation') && fields['owner recommendation']?.toLowerCase();
  const snapshot = {
    owner: ['go', 'no-go'].includes(recommendation) ? recommendation : null,
    pilot: Boolean(target),
    reuse: reused ? plan.key : null,
    checks: findings.filter(f => ['need', 'validation', 'access', 'bias'].includes(f.id) && f.severity === 'positive')
      .map(f => f.id),
    launches: launchChecks.map(({ source, date, confirmed }) => ({
      url: source.url, revision: source.revision, earliest: date, proposed, confirmed: Boolean(confirmed),
    })),
  };
  return { kind: 'review', observations, coverageComplete: evidence.complete, issueId: issue.id, storyUrl: origin?.url, revision: issue.fields.updated,
    findings: [...findings, ...linkFindings], coverage: evidence.coverage, snapshot };
}

export async function prepareCreatedIssue({ issueId, sources, settings, store }) {
  if (!isId(issueId) || !parseSettings(settings)) return { kind: 'ignored' };
  const issue = await sources.readIssue(issueId);
  if (!issue || issue.id !== issueId) throw new Error('Issue unavailable for automatic review');
  if (!inScope(issue, settings)) return { kind: 'out-of-scope' };
  const review = reviewIssue(issue, { issues: [], pages: [], complete: false, provisional: true, coverage: ['Automatic issue-only review. Linked-source verification is deferred to the current viewer.'] });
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
    !isDeepStrictEqual(after.description, before.description);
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
  if (issueInputsChanged(issue, fresh) ||
      relationsChanged(issue, fresh, evidence.issues)) return { kind: 'stale' };
  let current;
  if (enhance) {
    current = await enhance({ issue: fresh, evidence, sources, settings });
    if (current.kind !== 'review') return current;
  } else {
    const confirmed = evidence.pages.length
      ? await sources.confirmPages(fresh, evidence.pages, [fresh, ...evidence.issues])
      : { pages: [], complete: true };
    current = reviewIssue(fresh, { ...evidence, pages: confirmed.pages, pageGap: evidence.pageGap || !confirmed.complete,
      complete: evidence.complete && confirmed.complete });
  }
  current.automatic = 'Fresh viewer review. No automatic result confirmed for this revision.';
  if (automatic?.revision === fresh.fields.updated) {
    current.automatic = 'Prepared automatically when this story was saved.';
  }
  return current;
}
