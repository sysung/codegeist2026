import { planningAdvice } from './planning.js';
import { panelReview } from './review-questions.js';
import { compareStories, isId, issueCitation, issueInputsChanged, reviewIssue, storyInputs, storyQuote } from './advisor.js';
import { comparisonConflict, comparisonFields, sameScope } from './comparison-fields.js';

function intent(issue) {
  const duplicates = new Set();
  const fields = storyInputs(issue, duplicates);
  const usable = field => duplicates.has(field) ? null : storyQuote(fields[field], 250);
  const need = usable('user need');
  return {
    key: issue.key,
    ...(need ? { need } : { title: storyQuote(issue.fields.summary, 180) }),
    outcome: usable('outcome'),
  };
}

function terms(text) {
  return (text ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

function outcomePhrase(left, right) {
  const other = ` ${right.join(' ')} `;
  return left.some((_, index) => {
    const phrase = left.slice(index, index + 3);
    return phrase.length === 3 && phrase.filter((word) => word.length >= 5).length >= 2 &&
      other.includes(` ${phrase.join(' ')} `);
  });
}

function supportsOverlap(left, right) {
  const task = ({ need, title }) => terms((need ?? title)?.split(/\b(?:when|while|during|unless|if)\b/i, 1)[0]);
  const a = task(left);
  const b = task(right);
  const shared = [...new Set(a.filter((word) => word.length >= 5 && b.includes(word)))];
  const firstOutcome = terms(left.outcome);
  const secondOutcome = terms(right.outcome);
  if (!shared.length) return false;
  if (a.length >= 2 && a.join(' ') === b.join(' ')) return true;
  if (outcomePhrase(firstOutcome, secondOutcome)) return true;
  return shared.length >= 2 && (!firstOutcome.length || !secondOutcome.length ||
    firstOutcome.some((word) => word.length >= 5 && secondOutcome.includes(word)));
}

export async function generateGraphReview({ cloudId, issue, evidence, sources, settings, projectWork, advise }) {
  const traversal = await projectWork(cloudId, settings.projectId);
  const compared = new Set([issue.id, ...evidence.issues.map(({ id }) => id)]);
  const graphIds = traversal?.ids.filter((id) => !compared.has(id)) ?? [];
  const read = await Promise.all(graphIds.map(sources.readIssue));
  const readable = read.filter((item, index) => item?.id === graphIds[index] &&
    item.fields.project?.id === settings.projectId && isId(item.fields.issuetype?.id) &&
    item.fields.updated && issueCitation(item));
  const candidates = readable.filter(item => item.fields.issuetype.id === settings.storyTypeId);
  const status = !traversal ? 'unavailable'
    : !traversal.ids.includes(issue.id) || traversal.partial || readable.length !== graphIds.length
      ? 'partial' : 'complete';

  const fields = comparisonFields(issue);
  const story = intent(issue);
  const selected = new Map();
  const eligible = new Map();
  const agentEvidence = [];
  for (const candidate of candidates) {
    const other = comparisonFields(candidate);
    const exact = sameScope(fields, other);
    const conflict = comparisonConflict(fields, other);
    if (exact) selected.set(candidate.id, { candidate, basis: 'structured' });
    const candidateIntent = intent(candidate);
    if (!conflict && (candidateIntent.need || candidateIntent.title)) {
      const basis = supportsOverlap(story, candidateIntent) ? 'ai' : 'lead';
      eligible.set(candidate.key, { candidate, basis });
      agentEvidence.push(candidateIntent);
    }
  }

  let response;
  try { response = await advise(story, agentEvidence); }
  catch (error) {
    console.warn('TicketAdvisor agent: generation failed', error?.constructor?.name, error?.status, error?.code);
  }

  const modelMatches = new Map();
  const selections = Array.isArray(response?.matches) ? response.matches : null;
  for (const match of selections?.slice(0, 2) ?? []) {
    const key = typeof match?.key === 'string' ? match.key.trim().toUpperCase() : null;
    const entry = eligible.get(key);
    if (entry) modelMatches.set(entry.candidate.id, entry);
  }
  const modelComplete = selections?.length === modelMatches.size;
  if (response && !modelComplete) console.warn('TicketAdvisor agent: withheld comparison');
  // Prioritize saved field matches, then supported AI comparisons. Keep at most one weak lead.
  const proposals = [...modelMatches.values()].filter(({ candidate }) => !selected.has(candidate.id));
  const lead = proposals.find(entry => entry.basis === 'lead');
  const ranked = [...selected.values(), ...proposals.filter(entry => entry.basis === 'ai')];
  if (lead) ranked.push(lead);
  const matches = ranked.slice(0, 2);
  const structured = matches.filter(({ basis }) => basis === 'structured').map(({ candidate }) => candidate);
  const linked = structured.length ? await sources.linkedPages(issue, structured, {
    checkedPageIds: evidence.checkedPageIds,
  }) : null;

  // Recheck the baseline even if the model failed while the owner was waiting.
  const prior = [issue, ...evidence.issues, ...candidates];
  const refreshed = await Promise.all(prior.map(({ id }) => sources.readIssue(id)));
  const currentIssue = refreshed[0];
  if (issueInputsChanged(issue, currentIssue)) {
    return { kind: 'stale' };
  }
  // Preserve match metadata only for records whose inputs the viewer can still verify.
  const fresh = new Map(refreshed.filter((item, i) => !issueInputsChanged(prior[i], item)).map(item => [item.id, item]));
  const issues = evidence.issues.filter(item => fresh.has(item.id))
    .map(item => ({ ...fresh.get(item.id), match: item.match }));
  const baseline = [currentIssue, ...issues];
  const candidateChanged = candidates.some(item => !fresh.has(item.id));
  const freshMatches = matches.filter(({ candidate, basis }) =>
    fresh.has(candidate.id) && (basis === 'structured' || !candidateChanged));
  // A Graph match can preserve another route to a page already read via Jira.
  const standardPages = evidence.pages.map(page => ({
    ...page, origins: [...page.origins, ...(linked?.pageOrigins?.get(page.id) ?? [])],
  }));
  const confirmed = await sources.confirmPages(currentIssue, [...standardPages, ...(linked?.pages ?? [])], [
    ...baseline, ...structured.flatMap(({ id }) => fresh.get(id) ?? []),
  ]);
  // A missing linked page affects date checks. Unrelated AI omissions do not.
  const pageGap = evidence.pageGap || linked?.complete === false || !confirmed.complete;
  const partial = issues.length !== evidence.issues.length || candidateChanged || !(story.need || story.title) ||
    candidates.some(item => !eligible.has(item.key)) ||
    selected.size + proposals.length > matches.length || pageGap;
  const result = {
    lead: freshMatches.includes(lead),
    status: status === 'complete' && (partial || lead) ? 'partial' : status,
    compared: modelComplete && !candidateChanged && matches.every(({ candidate }) => modelMatches.has(candidate.id)),
    matches: freshMatches.filter(({ basis }) => basis !== 'lead').map(({ candidate, basis }) => {
      const current = fresh.get(candidate.id);
      return { url: issueCitation(current).url,
        comparison: compareStories(currentIssue, current, { includeHistory: basis === 'structured' }), basis };
    }),
  };
  const verified = { ...evidence, issues, pages: confirmed.pages, pageGap,
    complete: evidence.complete && !pageGap && status === 'complete' && !candidateChanged && issues.length === evidence.issues.length };
  const review = reviewIssue(currentIssue, { ...verified, graphMatches: result.matches });
  const reuse = review.findings.find(finding => finding.id === 'reuse' && finding.severity === 'positive');
  if (reuse) {
    const matched = result.matches.find(match => match.url === reuse.source.url);
    if (matched) matched.reused = true;
  }
  result.planning = planningAdvice(currentIssue, review);
  review.graph = result;
  review.panel = panelReview(review, currentIssue, [...fresh.values()], confirmed.pages);
  return review;
}
