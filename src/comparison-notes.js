import { createHash } from 'node:crypto';
import { documentText, issueCitation, storyQuote } from './advisor.js';

function fingerprint(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function basis(issue) {
  const { summary, description, acceptanceCriteria, status, resolution } = issue.fields;
  const normalize = value => documentText(value).trim().replace(/[ \t]+/g, ' ').replace(/\n+/g, '\n');
  return {
    title: fingerprint(normalize(summary)),
    description: fingerprint(normalize(description)),
    acceptance: fingerprint(normalize(acceptanceCriteria)),
    status: fingerprint([status?.id, resolution?.name]),
  };
}

function changedSources(saved, current, pair, relation) {
  return current.flatMap((source, index) => {
    const fields = Object.keys(source).filter(field => source[field] !== saved.basis[index][field]);
    if (index === 1 && saved.relation !== relation) fields.push('Jira link');
    if (!fields.length) return [];
    const { label, url } = issueCitation(pair[index]);
    const title = fields.includes('title') && storyQuote(pair[index].fields.summary, 100);
    const text = title ? `New title · “${title}”` : `Changed · ${fields.join(', ')}`;
    const others = title ? fields.filter(field => field !== 'title') : [];
    return [{ text: others.length ? `${text} · Also changed · ${others.join(', ')}` : text, source: { label, url } }];
  });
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
    const current = [basis(story), basis(target)];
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
      const changes = saved ? changedSources(saved, current, [story, target], relation) : [];
      comparison.note = { targetId: target.id, token, version: fingerprint(saved ?? null),
        choice: saved?.choice, reason: saved?.reason, changes };
    } catch {
      comparison.note = { unavailable: true };
      if (selected) review.noteProblem = 'Could not update your note. Refresh and try again.';
    }
  }));
}
