import { createHash } from 'node:crypto';
import { documentText, issueCitation, jiraRecordExcerpt, namedFields } from './advisor.js';

function fingerprint(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

const ruleLabels = {
  visibility: 'visibility rule',
  criteria: 'acceptance criteria in the description',
  custom: 'Jira acceptance criteria',
  'success threshold': 'pilot target',
  validation: 'measurement plan',
  'proposed date': 'proposed date',
  'owner recommendation': 'owner recommendation',
  'user need': 'user need',
  scope: 'scope',
  outcome: 'expected outcome',
  audience: 'audience',
  decision: 'decision',
  reuse: 'reuse plan',
};

function noteRules(issue) {
  const duplicates = new Set();
  const fields = namedFields(documentText(issue.fields.description), duplicates);
  const rule = key => duplicates.has(key) ? null : fields[key] ?? '';
  return Object.fromEntries(Object.keys(ruleLabels).map(key => {
    if (key === 'custom') return [key, issue.fields.acceptanceUnavailable ? null : documentText(issue.fields.acceptanceCriteria)];
    return [key, rule(key === 'criteria' ? 'acceptance criteria' : key)];
  }));
}

function basis(issue, rules) {
  const { summary, description, acceptanceCriteria, status, resolution } = issue.fields;
  const normalize = value => documentText(value).trim().replace(/[ \t]+/g, ' ').replace(/\n+/g, '\n');
  return {
    title: fingerprint(normalize(summary)),
    description: fingerprint(normalize(description)),
    acceptance: fingerprint(normalize(acceptanceCriteria)),
    status: fingerprint([status?.id, resolution?.name]),
    rules: Object.fromEntries(Object.entries(rules).map(([key, value]) =>
      [key, value === null ? null : fingerprint(normalize(value))])),
  };
}

function changedSources(saved, current, pair, relation, rules) {
  return current.flatMap((source, index) => {
    const previous = saved.basis[index];
    const fields = ['title', 'description', 'acceptance', 'status'].filter(field => source[field] !== previous[field]);
    if (index === 0 && saved.relation !== relation) fields.push('Jira link');
    if (!fields.length) return [];
    const details = fields.flatMap(field => {
      const keys = field === 'description' ? Object.keys(ruleLabels).filter(key => key !== 'custom')
        : field === 'acceptance' ? ['custom'] : [];
      const changed = keys.filter(key => previous.rules?.[key] && source.rules[key] &&
        previous.rules[key] !== source.rules[key]);
      if (!changed.length) return { label: field === 'acceptance' ? ruleLabels.custom : field };
      return changed.map(key => ({
        label: ruleLabels[key], value: rules[index][key], removed: !rules[index][key],
      }));
    });
    return details.map(({ label, value, removed }) => {
      const current = jiraRecordExcerpt(value) ?? (/^\d{4}-\d\d-\d\d$/.test(value) ? value : null);
      const plural = label.includes('criteria');
      const detail = removed ? (plural ? 'were removed' : 'was removed')
        : current ? (plural ? 'now read' : 'now reads') + ' “' + current.replace(/[.]$/, '') + '”' : 'changed';
      return { label, text: 'The ' + label + ' ' + detail + '.', source: issueCitation(pair[index]),
        hasQuote: Boolean(current), removed: Boolean(removed) };
    });
  }).sort((a, b) => editPriority(a) - editPriority(b));
}

function editPriority(edit) {
  if (edit.label === 'title') return 3;
  if (edit.hasQuote || edit.removed) return 0;
  return edit.label === 'description' ? 2 : 1;
}

export async function attachNotes(review, issues, viewer, storage, edit) {
  const visible = new Map(issues.map(issue => [issueCitation(issue)?.url, issue]));
  const pairs = [...review.observations, ...review.graph.matches].map(row => row.comparison).filter(Boolean);
  if (edit) review.noteProblem = 'Note not updated. Check the latest comparison and try again.';
  await Promise.all(pairs.map(async comparison => {
    const [story, target] = comparison.items.map(item => visible.get(item.url));
    if (!viewer || !story || !target || story.id !== review.issueId || story.id === target.id) return;
    const key = 'ticketadvisor-note-v1-' + fingerprint([viewer, story.id, target.id]);
    const selected = edit && edit.targetId === target.id;
    const pair = [story, target];
    const rules = pair.map(noteRules);
    const current = pair.map((issue, index) => basis(issue, rules[index]));
    const relation = fingerprint(comparison.relation ?? null);
    const token = fingerprint([key, current, relation]);
    try {
      let saved = await storage.get(key);
      if (saved?.expires <= Date.now()) saved = null;
      const version = fingerprint(saved ?? null);
      if (selected && edit.token === token && version === edit.version) {
        if (edit.choice === 'remove' && saved) {
          await storage.delete(key);
          saved = null;
          delete review.noteProblem;
        } else if (['different', 'reuse'].includes(edit.choice) && typeof edit.reason === 'string' &&
            edit.reason.trim() && edit.reason.length <= 160) {
          saved = { choice: edit.choice, reason: edit.reason.trim(), basis: current, relation, expires: Date.now() + 12 * 3600000 };
          await storage.set(key, saved, { ttl: { value: 12, unit: 'HOURS' } });
          delete review.noteProblem;
        }
      }
      const changes = saved ? changedSources(saved, current, pair, relation, rules) : [];
      comparison.note = { targetId: target.id, token, version: fingerprint(saved ?? null),
        choice: saved?.choice, reason: saved?.reason, expires: saved?.expires, changes };
    } catch {
      comparison.note = { unavailable: true };
      if (selected) review.noteProblem = 'Could not update your note. Refresh and try again.';
    }
  }));
}
