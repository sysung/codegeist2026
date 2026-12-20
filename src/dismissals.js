import { createHash } from 'node:crypto';

function digest(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

// Only the viewer's freshly authorized questions are eligible for a write.
// Keep separate keys so dismissing one question cannot overwrite another.
export async function attachDismissals(panel, viewer, issueId, storage, edit) {
  if (edit) panel.dismissalProblem = 'The question changed. Review the latest evidence before dismissing or restoring it.';
  await Promise.all(panel.questions.map(async item => {
    const token = digest([viewer, issueId, item.id, item.title, item.why, item.next, item.facts,
      item.note?.token, item.note?.version]);
    const key = 'ticketadvisor-dismiss-v1-' + token;
    const selected = edit?.token === token && typeof edit.dismissed === 'boolean';
    try {
      if (selected) {
        if (edit.dismissed) {
          await storage.set(key, { expires: Date.now() + 12 * 3600000 }, { ttl: { value: 12, unit: 'HOURS' } });
        } else {
          await storage.delete(key);
        }
        item.dismissed = edit.dismissed;
        delete panel.dismissalProblem;
      } else {
        item.dismissed = (await storage.get(key))?.expires > Date.now();
      }
      item.dismissalToken = token;
    } catch {
      // Keep the finding visible if storage is unavailable.
      if (selected) panel.dismissalProblem = 'Your change could not be saved. Refresh and try again.';
    }
  }));
}
