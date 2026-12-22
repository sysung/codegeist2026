import { test } from 'node:test';
import { deepEqual, equal, match, doesNotMatch, ok, fail } from 'node:assert/strict';
import { parseSettings, prepareCreatedIssue, reviewForViewer } from '../src/advisor.js';
import { generateGraphReview } from '../src/graph-review.js';
import { trackDecisions } from '../src/review-changes.js';
import { attachDismissals } from '../src/dismissals.js';

const settings = { projectId: '1', storyTypeId: '2', backlogStatusId: '3' };
const intro = 'Audience: Vendors\nScope: Invoice exports\nUser need: Download paid invoices\nOutcome: Reconcile accounts';
const criterion = 'Vendors must export payment references.';
function story(extra = '', acceptanceCriteria = criterion, id = '42') {
  return { id, key: 'FIN-' + id, siteUrl: 'https://example.atlassian.net', fields: {
    summary: id === '42' ? 'Download paid invoices' : 'Export payment history',
    acceptanceCriteria, description: intro + '\n' + extra, updated: '2026-12-20T01:00:00Z',
    project: { id: '1' }, issuetype: { id: '2' }, status: { id: '3' },
  } };
}

// Supply only the Jira, Confluence, Graph, model and storage boundaries.
async function review(issue, { issues = [], pages = [], graph = [], matches = [], complete = true,
  pageGap = false, read, store = { get: async () => null } } = {}) {
  const sources = {
    readIssue: read ?? (async id => [issue, ...issues, ...graph].find(item => item.id === id)),
    evidence: async () => ({ issues, pages, complete, pageGap }),
    linkedPages: async () => ({ pages: [], complete: true }),
    confirmPages: async (_, records, visible) => {
      const kept = records.filter(page => page.origins.some(id => visible.some(item => item.id === id)));
      return { pages: kept, complete: kept.length === records.length };
    },
  };
  return reviewForViewer({ issueId: issue.id, settings, sources, store, enhance: input => generateGraphReview({
    ...input, projectWork: async () => ({ ids: [issue.id, ...graph.map(item => item.id)] }),
    advise: async () => ({ matches }),
  }) });
}
const questions = async (issue, options) => (await review(issue, options)).panel.questions;

test('a complete Story has no warnings and creation stores no excerpts', async () => {
  const issue = story();
  const saved = new Map();
  const store = { set: async (id, value) => saved.set(id, value), get: async id => saved.get(id) };
  await prepareCreatedIssue({ issueId: issue.id, sources: { readIssue: async () => issue }, store, settings });
  const result = await review(issue, { store });
  match(result.automatic, /automatically/);
  doesNotMatch(JSON.stringify(saved.get(issue.id)), /Vendors|FIN-42|invoices/);
  deepEqual(result.panel.questions, []);
  equal(result.panel.limited, false);
});

test('placeholders in either field and unrelated ADF headings leave one question', async () => {
  const adf = story('', '');
  adf.fields.description = { type: 'doc', version: 1, content: [...intro.split('\n'), 'Acceptance criteria',
    '', 'Implementation notes', 'Use the billing worker.'].map((text, i) => ({
    type: [4, 6].includes(i) ? 'heading' : 'paragraph', content: text ? [{ type: 'text', text }] : [],
  })) };
  for (const issue of [adf, story('', 'TBD - pending legal review'), story('', 'TBD\nPending'), story('Acceptance criteria:\nTBD\nUnknown', ''),
    story('', criterion + '\nTBD')]) {
    equal((await questions(issue)).length, 1);
  }
});

test('duplicate fields cannot erase a missing date, conflicting need or explicit hold', async () => {
  for (const input of ['Proposed date: TBD\nProposed date: TBD', 'Proposed date: 2027-01-15\nProposed date: 2027-01-15',
    'User need: Show payment references\nUser need: Hide payment references',
    'Audience: TBD\nAudience: Vendors', 'Validation:', 'Success threshold:',
    'Validation: TBD\nValidation: Time to download\nSuccess threshold: One minute',
    'Outcome: TBD\nOutcome: Reconcile accounts', 'Owner recommendation: No-go.',
    'Owner recommendation: No-go\nWait for finance sign-off.']) {
    equal((await questions(story(input))).length, 1, input);
  }
  deepEqual(await questions(story('User need: Download paid invoices')), []);
});

test('a full pilot retains the reason to question its measure', async () => {
  for (const observation of ['', 'Evidence: Vendors waited for access.']) {
    const [item] = await questions(story(observation + '\nCounterevidence: Vendors already use bulk download.\nValidation: Time to download\nSuccess threshold: One minute'));
    match(item.title, /measure|pilot/i);
    match(JSON.stringify(item.facts), /bulk download/);
  }
  const [repeated] = await questions(story('Evidence: Gate A had 1 failure out of 5 attempts.\nEvidence: Gate B had 2 failures out of 5 attempts.'));
  for (const name of ['Gate A', 'Gate B']) ok(JSON.stringify(repeated.facts).includes(name));
});

test('reuse preserves opposing instructions and cites both records through Jira and Graph', async () => {
  const current = story('Reuse: FIN-2 for invoice exports');
  const other = { ...story('', 'Vendors must not export payment references.', '2'), match: { kind: 'structured' } };
  for (const source of [{ issues: [other] }, { graph: [other], matches: [{ key: other.key }] }]) {
    const result = await questions(current, source);
    equal(result.length, 1);
    const facts = result[0].facts;
    equal(new Set(facts.map(f => f.source.url)).size, 2);
    match(JSON.stringify(facts), /invoice exports/);
    match(JSON.stringify(facts), /must not export/);
  }
  current.fields.issuelinks = [{ outwardIssue: { id: other.id }, type: { outward: 'blocks' } }];
  const linked = await questions(current, { issues: [other] });
  equal(linked.length, 2);
  ok(linked.some(q => q.why.includes('must not export')));
  ok(linked.some(q => q.why.includes('blocks')));
  current.fields.issuelinks = [];
  other.fields.acceptanceCriteria = 'Vendors must not export card numbers.';
  deepEqual(await questions(current, { issues: [other] }), []);
});

test('a readable same-project Task is out of Graph scope, a failed read is a gap', async () => {
  const current = story();
  const task = story('', criterion, '2');
  task.fields.issuetype.id = '4';
  equal((await review(current, { graph: [task] })).panel.limited, false);
  const read = async id => id === current.id ? current : null;
  equal((await review(current, { graph: [task], read })).panel.limited, true);
  const unrelated = story('', criterion, '3');
  unrelated.fields.description = 'Audience: Students\nScope: Events\nOutcome: Find events';
  const { panel } = await review(current, { graph: [unrelated] });
  equal(panel.limited, true);
  deepEqual(panel.questions, []);
});

test('losing a related Story removes its evidence but retains independent warnings', async () => {
  const current = story('Proposed date: TBD');
  const related = story('', criterion, '2');
  const read = async id => id === current.id ? current : null;
  const { panel } = await review(current, { issues: [related], read, pages: [{ id: '9', origins: ['2'] }] });
  equal(panel.limited, true);
  deepEqual(panel.questions.map(item => item.id), ['date-open']);
  doesNotMatch(JSON.stringify(panel), /FIN-2|Export payment history/);
});

test('a missing second page cannot negate a verified launch', async () => {
  const current = story('Proposed date: 2027-01-15');
  const pages = [{ id: '4', origins: ['42'], citation: { label: 'Release', revision: 'Confluence 5',
    url: current.siteUrl + '/wiki/pages/4' }, text: 'Status: Accepted\nAudience: Vendors\nScope: Invoice exports\nOwner: Alex\nDecision: Use January\nNot before: 2027-01-01\nLaunch conditions confirmed for: 2027-01-15\nConfirmed by: Alex' }];
  const { panel, snapshot } = await review(current, { pages, pageGap: true });
  equal(snapshot.launches[0].confirmed, true);
  equal(panel.limited, true);
  equal(panel.questions.length, 1);
  doesNotMatch(panel.questions[0].why, /no verified decision/i);
  ok(panel.questions[0].facts.some(({ source }) => source.url === pages[0].citation.url && source.revision === 'Confluence 5'));
  const noDate = await review(story(), { pages });
  const before = trackDecisions(null, { ...noDate, viewer: 'me' });
  equal(trackDecisions(before, { ...await review(story()), viewer: 'me' }).missing, true);
  const [empty] = await questions(current);
  const [partial] = await questions(current, { complete: false });
  ok(empty.why !== partial.why);
});

test('Refresh attributes edits to the correct record and forgets context on viewer changes', () => {
  const state = (revision, launches, viewer = 'me') => ({ viewer, issueId: '42', story: { url: '/42' }, snapshot: { revision, launches } });
  const page = { url: '/4', revision: '1' };
  const previous = trackDecisions(null, state('1', [page]));
  deepEqual(previous.changes, []);
  const edited = trackDecisions(previous, state('2', [{ ...page, revision: '2' }]));
  deepEqual(edited.changes.map(c => c.source.url), ['/42', '/4']);
  equal(trackDecisions(edited, state('2', [])).missing, true);
  equal(trackDecisions(edited, state('2', [], 'other')).missing, false);
});

test('dismiss and undo identify the correct conflict and never affect a teammate', async () => {
  const [opposed] = await questions(story('', 'Show payment references. Hide payment references.'));
  equal(opposed.facts.length, 2);
  const issue = story('', ['payment references', 'addresses'].flatMap(field =>
    ['must', 'must not'].map(mode => 'Vendors ' + mode + ' export ' + field + '.')).join('\n'));
  const { panel } = await review(issue);
  const saved = new Map();
  const storage = { get: async key => saved.get(key), set: async (key, value) => saved.set(key, value),
    delete: async key => saved.delete(key) };
  const load = async (viewer, edit) => {
    const next = structuredClone(panel);
    await attachDismissals(next, viewer, issue.id, storage, edit);
    return next.questions;
  };
  const [first, second] = await load('me');
  ok(first.title !== second.title);
  const token = first.dismissalToken;
  deepEqual((await load('me', { token, dismissed: true })).map(q => q.dismissed), [true, false]);
  equal((await load('me'))[0].dismissed, true);
  equal((await load('other'))[0].dismissed, false);
  const gone = { questions: [], limited: false };
  await attachDismissals(gone, 'me', issue.id, storage, { token, dismissed: false });
  equal(gone.limited, true);
  equal((await load('me', { token, dismissed: false }))[0].dismissed, false);
});

test('reject malformed enrollment and skip discovery outside the configured scope', async () => {
  equal(parseSettings({ ...settings, acceptanceFieldId: ['customfield_10002'] }), null);
  const issue = story();
  issue.fields.status.id = '8';
  const result = await reviewForViewer({ issueId: issue.id, settings,
    sources: { readIssue: async () => issue, evidence: () => fail('read out-of-scope evidence') } });
  equal(result.kind, 'out-of-scope');
});

test('an explicit dependency cites the related decision and its Jira resolution separately', async () => {
  const current = story();
  const other = story('Owner recommendation: No-go.\nDecision: Hold until Finance confirms access.', criterion, '2');
  other.fields.resolution = { name: 'Duplicate' };
  current.fields.issuelinks = [{ inwardIssue: { id: other.id }, type: { inward: 'is blocked by' } }];
  const [item] = await questions(current, { issues: [other] });
  match(item.why, /is blocked by/);
  for (const field of ['Decision', 'Resolution', 'Owner recommendation']) {
    ok(item.facts.some(({ source }) => source.location === field && source.url.endsWith('/FIN-2')));
  }
  let reads = 0;
  const read = async id => {
    if (id === other.id) return other;
    return ++reads < 3 ? current : story();
  };
  equal((await review(current, { read, issues: [other] })).kind, 'stale');
});

test('reuse of another access policy includes its purpose and both visibility rules', async () => {
  const current = story('Reuse: FIN-2 for invoice exports\nVisibility: Only vendors can see invoices.');
  const other = story('Visibility: Everyone can see invoices.', criterion, '2');
  other.match = { kind: 'structured' };
  const [item] = await questions(current, { issues: [other] });
  const text = item.facts.map(fact => fact.text).join(' ');
  match(text, /FIN-2 for invoice exports/);
  match(text, /Only vendors/);
  match(text, /Everyone/);
});

test('a missing or edited Story withholds all results and an unverified model never earns green', async () => {
  const current = story();
  const edited = story('Outcome: Revised outcome');
  let n = 0;
  equal((await review(current, { read: async () => ++n === 3 ? edited : current })).kind, 'stale');
  equal((await review(current, { read: async () => null })).kind, 'unavailable');
  equal((await review(current, { matches: [{ key: 'NOT-1' }] })).panel.limited, true);
});
