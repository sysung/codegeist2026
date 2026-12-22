import { createHash } from 'node:crypto';

function digest(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

async function readDismissal(storage, key) {
  try {
    return { expires: (await storage.get(key))?.expires };
  } catch {
    return null;
  }
}

async function editDismissal(storage, key, dismissed) {
  try {
    if (dismissed) {
      const expires = Date.now() + 12 * 3600000;
      await storage.set(key, { expires }, { ttl: { value: 12, unit: 'HOURS' } });
      return { expires };
    }
    await storage.delete(key);
    return {};
  } catch {
    return readDismissal(storage, key);
  }
}

// Only the viewer's freshly authorized questions are eligible for a write.
// Keep separate keys so dismissing one question cannot overwrite another.
export async function attachDismissals(panel, viewer, issueId, storage, edit) {
  const saved = await Promise.all(panel.questions.map(async item => {
    const token = digest([viewer, issueId, item.id, item.title, item.why, item.facts]);
    const key = 'ticketadvisor-dismiss-v2-' + token;
    const selected = edit?.token === token && typeof edit.dismissed === 'boolean';
    const state = selected
      ? await editDismissal(storage, key, edit.dismissed)
      : await readDismissal(storage, key);
    return { item, token, selected, state };
  }));

  const now = Date.now();
  let nextExpiry = Infinity;
  if (edit) panel.dismissalProblem = 'The question changed. Review the latest evidence before trying again.';
  for (const { item, token, selected, state } of saved) {
    if (state) {
      item.dismissalToken = token;
      item.dismissed = Number.isFinite(state.expires) && state.expires > now;
      if (item.dismissed) nextExpiry = Math.min(nextExpiry, state.expires);
    } else if (selected) {
      // Both the write and its readback failed. Offer the original action again.
      item.dismissalToken = token;
      item.dismissed = !edit.dismissed;
      item.unconfirmed = true;
    } else {
      panel.dismissalReadProblem = 'Could not check saved dismissals. Refresh to try again.';
    }
    if (selected) {
      if (state && item.dismissed === edit.dismissed) delete panel.dismissalProblem;
      else panel.dismissalProblem = 'Could not confirm your change. Try again or refresh the review.';
    }
  }
  if (panel.dismissalProblem) panel.limited = true;
  if (Number.isFinite(nextExpiry)) panel.dismissalRefreshAfter = nextExpiry - now;
}
