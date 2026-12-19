import { issueCitation, namedFields, storyInputs, isUnresolved } from './advisor.js';

// Only use whole phrases from the saved Story. A possible failure is not evidence of frequency.
const condition = /\b(?:when|if|while)\s+([^.!?\n,;]{1,90}?\b(?:is|are|fails?|stops?|drops?|cannot|can't|runs? out)\b[^.!?\n,;]{0,60})/i;
const readThenAct = /\b(?:open|see|view|read|retrieve|access|display|find)\s+([^.!?\n;]{2,80}?)\s+(?:and|then)\s+([^.!?\n;]+)/i;

function quote(value, limit = 120) {
  const text = value?.replace(/\s+/g, ' ').trim();
  return !isUnresolved(text) && text.length <= limit && !/https?:\/\/|www\.|[<>]/i.test(text) ? text : null;
}

function citation({ label, url }) {
  return { label, url };
}

function priorRecord(fields, source, evidence, matches) {
  const prior = quote(fields['prior decisions']);
  if (prior) return { text: prior, source, label: 'Prior review notes' };
  for (const page of evidence.pages) {
    const repeated = new Set();
    const record = namedFields(page.text ?? page.citation.passage, repeated);
    const applies = ['audience', 'scope'].every((key) => !repeated.has(key) && !isUnresolved(fields[key])
      && record[key]?.toLowerCase() === fields[key].toLowerCase());
    const text = quote(record.decision);
    if (applies && text && !repeated.has('decision') && !record['superseded by'] && record.status === 'Accepted') {
      return { text, source: page.citation, label: 'Earlier decision' };
    }
  }
  const existing = quote(fields['existing work']);
  if (existing) return { text: existing, source, label: 'Existing work' };
  const related = evidence.issues.find((item) =>
    storyInputs(item).outcome?.toLowerCase() === fields.outcome.toLowerCase());
  const match = related ? issueCitation(related) : matches[0];
  const title = quote(related?.fields.summary ?? match?.title);
  return match && title ? { text: title, source: match, label: 'Related Story' } : null;
}

export function planningAdvice(issue, review, evidence, graph) {
  const source = issueCitation(issue);
  const ready = ['need', 'validation'].every((id) => review.findings.find((f) => f.id === id)?.severity === 'positive');
  if (!source || !ready || review.findings.some((f) => f.severity === 'critical')) return null;
  const repeated = new Set();
  const fields = storyInputs(issue, repeated);
  if (['audience', 'user need', 'outcome', 'scope', 'prior decisions'].some((key) => repeated.has(key))) return null;

  const prior = priorRecord(fields, source, evidence, graph.matches);
  const unsupported = review.findings.find((f) => f.id === 'bias').missing.includes('Evidence');
  const premise = unsupported && quote(condition.exec(fields['user need'])?.[1] ?? condition.exec(fields.outcome)?.[1], 90);
  const history = prior
    ? { ...prior, source: citation(prior.source), question: 'What was tried, and what would this add?' }
    : { label: 'Prior review', text: 'No evaluation surfaced here.', question: 'Ask what was tried or why it was deferred.' };
  if (!premise) return { history };

  const criteria = fields['acceptance criteria'];
  const trial = readThenAct.exec(criteria);
  const task = quote(trial?.[2], 50);
  const subject = quote(trial?.[1], 38);
  const setting = quote(/^In ([^,]{2,32}),/i.exec(criteria)?.[1], 32);
  const alternative = quote(fields.alternatives);
  const option = alternative ? `Compare against “${alternative}”. Which solves the problem with less work?`
    : task ? `Time a manual checklist${setting ? ` in ${setting}` : ''} with mock ${subject ?? 'data'}.`
    : 'Try the current workflow with one user and record where it fails.';
  return { history, demand: {
    id: 'demand', severity: 'warning', label: 'How often does this happen?',
    impact: `It’s unclear how often “${premise}” disrupts the task.`,
    action: task ? `Count recent attempts to “${task}” that failed for this reason.`
      : 'Ask how often this happens and how many attempts fail.',
    option, history, premise, source: citation(source),
  } };
}
