import { issueCitation, storyInputs, storyQuote as quote } from './advisor.js';

// Only use whole phrases from the saved Story. A possible failure is not evidence of frequency.
const condition = /\b(?:when|if|while)\s+([^.!?\n,;]{1,90}?\b(?:is|are|fails?|stops?|drops?|cannot|can't|runs? out)\b[^.!?\n,;]{0,60})/i;

export function planningAdvice(issue, review) {
  const source = issueCitation(issue);
  const ready = ['need', 'validation'].every((id) => review.findings.find((f) => f.id === id)?.severity === 'positive');
  if (!source || !ready || review.findings.some((f) => f.severity === 'critical')) return null;
  const repeated = new Set();
  const fields = storyInputs(issue, repeated);
  if (['audience', 'user need', 'outcome', 'scope', 'prior decisions'].some((key) => repeated.has(key))) return null;

  const text = quote(fields['prior decisions']) || quote(fields['existing work']);
  const context = { history: text && { text, source } };
  const bias = review.findings.find(item => item.id === 'bias');
  if (bias.rates) return context;
  const checkDemand = bias.missing.includes('Evidence') || bias.evidenceKind === 'simulation';
  const premise = checkDemand && quote(condition.exec(fields['user need'])?.[1] ?? condition.exec(fields.outcome)?.[1], 90);
  if (!premise) return context;

  return { ...context, demand: {
    id: 'demand', severity: 'warning', premise, evidenceKind: bias.evidenceKind,
  } };
}
