// Compare only consecutive authorized reviews of this Story. Remember missing URLs
// for the open panel, but never render a vanished source's title or passage.
export function trackDecisions(previous, { viewer, issueId, story, snapshot }) {
  const prior = viewer && previous?.viewer === viewer && previous.issueId === issueId ? previous : null;
  const expected = new Set(prior?.expected);
  const pages = new Map([...(snapshot.decisions ?? []), ...snapshot.launches].map(page => [page.url, page]));
  const changes = [];
  if (prior?.revision && snapshot.revision !== prior.revision) {
    const text = snapshot.proposed && snapshot.proposed !== prior.proposed
      ? 'The Story now proposes ' + snapshot.proposed + '.' : 'The Story was updated.';
    changes.push({ source: story, text });
  }
  for (const [url, page] of pages) {
    expected.add(url);
    const old = prior?.pages.get(url);
    if (!old || old.revision === page.revision) continue;
    const text = !page.earliest ? 'The earlier decision was updated.'
      : page.earliest !== old.earliest ? 'Earliest launch changed to ' + page.earliest + '.'
      : page.confirmed !== old.confirmed ? (page.confirmed
        ? 'Conditions confirmed for ' + snapshot.proposed + '.' : 'The launch conditions need confirmation.')
        : 'Launch decision updated.';
    changes.push({ source: page, text });
  }
  return { viewer, issueId, expected, pages, revision: snapshot.revision, proposed: snapshot.proposed,
    missing: expected.size > pages.size, changes };
}
