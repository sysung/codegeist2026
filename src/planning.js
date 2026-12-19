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

function priorRecord(fields, source, evidence, comparisons) {
  const prior = quote(fields['prior decisions']);
  if (prior) return { text: prior, source, label: 'Prior review notes' };
  for (const page of evidence.pages) {
    const repeated = new Set();
    const record = namedFields(page.text ?? page.citation.passage, repeated);
    const applies = ['audience', 'scope'].every((key) => !repeated.has(key) && !isUnresolved(fields[key])
      && record[key]?.toLowerCase() === fields[key].toLowerCase());
    const text = quote(record.decision);
    if (applies && text && !['status', 'decision', 'superseded by'].some((key) => repeated.has(key)) &&
        !record['superseded by'] && record.status === 'Accepted') {
      return { text, source: page.citation, label: 'Earlier decision' };
    }
  }
  const existing = quote(fields['existing work']);
  if (existing) return { text: existing, source, label: 'Existing work' };
  const recorded = comparisons.find((item) => item.history);
  const related = recorded ?? comparisons[0];
  return related ? { text: recorded?.history ?? related.request, source: related, label: 'Related Story', inComparison: true } : null;
}

export function planningAdvice(issue, review, evidence, graph) {
  const source = issueCitation(issue);
  const ready = ['need', 'validation'].every((id) => review.findings.find((f) => f.id === id)?.severity === 'positive');
  if (!source || !ready || review.findings.some((f) => f.severity === 'critical')) return null;
  const repeated = new Set();
  const fields = storyInputs(issue, repeated);
  if (['audience', 'user need', 'outcome', 'scope', 'prior decisions'].some((key) => repeated.has(key))) return null;

  const comparisons = [...review.observations, ...graph.matches]
    .map(({ comparison }) => comparison?.items[1]).filter(Boolean);
  const prior = priorRecord(fields, source, evidence, comparisons);
  const bias = review.findings.find((f) => f.id === 'bias');
  const counter = quote(fields.counterevidence, 200);
  const counterevidence = /^(?:no counterevidence|none)(?: known| observed| recorded| reported| found)?[.!?]*$/i.test(counter ?? '') ? null : counter;
  const checkDemand = bias.missing.includes('Evidence') || bias.evidenceKind === 'simulation' || counterevidence;
  const premise = checkDemand && quote(condition.exec(fields['user need'])?.[1] ?? condition.exec(fields.outcome)?.[1], 90);
  const history = prior
    ? { ...prior, source: citation(prior.source), question: 'What has changed since then?' }
    : { label: 'Prior review', text: 'No evaluation found in the sources checked.', question: 'What, if anything, was tried?' };
  const alternative = quote(fields.alternatives);
  const context = { history, alternative, source: citation(source) };
  if (bias.rates) {
    const prose = bias.rates.length && !bias.rates.some(row => row.key === 'counterevidence');
    return { ...context, counterevidence: prose ? counterevidence : null };
  }
  if (!premise) return context;

  const task = quote(readThenAct.exec(fields['acceptance criteria'])?.[2], 45);
  const assumption = bias.evidenceKind === 'assumption';
  const simulation = bias.evidenceKind === 'simulation';
  const impact = assumption ? 'The Story states a belief without an observed example.'
    : simulation ? 'A drill cannot establish how often this happens in real use.'
    : counterevidence ? 'The Story reports different experiences across cases.'
    : `The Story gives no failure rate when ${premise}.`;
  const action = counterevidence ? 'How many attempts failed in each setting, out of how many?'
    : alternative ? 'How often does the problem persist with the recorded alternative?'
    : task ? `What share of attempts to ${task} failed for this reason?`
    : 'How many recent attempts failed for this reason, out of how many?';
  return { ...context, demand: {
    id: 'demand', severity: 'warning',
    label: assumption ? 'Assumption needs evidence' : simulation ? 'Real-world frequency unknown'
      : counterevidence ? 'Mixed evidence' : 'Demand unverified',
    impact, action, history, premise, source: context.source, counterevidence, alternative,
  } };
}
