import { issueCitation, jiraRecordExcerpt, namedFields, storyInputs, isUnresolved, storyQuote as quote } from './advisor.js';

// Only use whole phrases from the saved Story. A possible failure is not evidence of frequency.
const condition = /\b(?:when|if|while)\s+([^.!?\n,;]{1,90}?\b(?:is|are|fails?|stops?|drops?|cannot|can't|runs? out)\b[^.!?\n,;]{0,60})/i;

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
        !('superseded by' in record) && record.status === 'Accepted') {
      return { text, source: page.citation, ...(page.via && { via: citation(page.via) }), label: 'Earlier decision' };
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

  // Keep model-only suggestions in their own comparison, outside the Story's history.
  const comparisons = [...review.observations, ...graph.matches.filter(match => match.basis === 'structured')]
    .filter(({ comparison }) => !comparison?.titleOnly)
    .map(({ comparison }) => comparison?.items[1]).filter(Boolean);
  const prior = priorRecord(fields, source, evidence, comparisons);
  const bias = review.findings.find((f) => f.id === 'bias');
  const counterevidence = bias.counterpoint;
  const alreadyShown = prior && review.findings.some((item) => item.history?.source?.url === prior.source.url);
  const history = !prior
    ? { label: 'Prior review', text: 'No evaluation found in the sources checked.', question: 'What, if anything, was tried?' }
    : alreadyShown ? null : { ...prior, source: citation(prior.source), question: 'What has changed since then?' };
  const alternative = repeated.has('alternatives') ? null : quote(fields.alternatives);
  const context = { history, alternative, source: citation(source) };
  if (bias.rates) {
    const prose = bias.rates.length && !bias.rates.some(row => row.key === 'counterevidence');
    return { ...context, counterevidence: prose ? counterevidence : null };
  }

  const checkDemand = bias.missing.includes('Evidence') || bias.evidenceKind === 'simulation';
  const premise = checkDemand && quote(condition.exec(fields['user need'])?.[1] ?? condition.exec(fields.outcome)?.[1], 90);
  if (!premise) return context;

  // An acceptance list can join two nouns ("room and start time"). Keep the outcome intact.
  const goal = jiraRecordExcerpt(fields.outcome, 68);
  const assumption = bias.evidenceKind === 'assumption';
  const simulation = bias.evidenceKind === 'simulation';
  const showGoal = goal && !assumption && !simulation && !alternative && premise.length <= 42;
  const impact = assumption ? 'The Story states a belief without an observed example.'
    : simulation ? 'A drill cannot establish how often this happens in real use.'
    : showGoal ? `Outcome at risk · “${goal}”`
    : `The Story gives no failure rate when ${premise}.`;
  const action = alternative ? 'How often does the problem persist with the recorded alternative?'
    : showGoal ? `When ${premise}, how many attempts fail out of the total?`
    : 'How many recent attempts failed for this reason, out of how many?';
  return { ...context, demand: {
    id: 'demand', severity: 'warning',
    label: assumption ? 'Assumption needs evidence' : simulation ? 'Real-world frequency unknown' : 'Demand unverified',
    ...context, impact, action, premise, counterevidence,
  } };
}
