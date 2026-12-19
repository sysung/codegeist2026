const checkNames = {
  need: 'user benefit', validation: 'acceptance criteria', access: 'visibility', bias: 'supporting evidence',
};

function launchChange(before, now) {
  const newDate = before.proposed !== now.proposed;
  const newBoundary = before.earliest !== now.earliest;
  const newPage = before.revision !== now.revision;
  if (!newDate && !newBoundary && before.confirmed === now.confirmed) return;
  const changes = [];
  if (newBoundary) changes.push(`Earliest date changed to ${now.earliest}`);
  if (now.proposed < now.earliest) changes.push('Proposal is too early');
  else if (now.confirmed) changes.push(newPage && !before.confirmed
    ? `Confirmation recorded for ${now.proposed}` : 'Confirmation matches the proposal');
  else changes.push(before.confirmed ? 'Confirmation no longer matches' : 'Date fits, confirmation pending');
  return changes.join(' · ');
}

export function reviewChanges(previous, review) {
  const now = review?.snapshot;
  if (!previous || !now?.viewer || previous.viewer !== now.viewer || previous.issueId !== review.issueId ||
      !review.storyUrl || previous.storyUrl !== review.storyUrl) return;

  const story = [];
  if (review.revision && previous.revision !== review.revision) {
    const date = now.launches[0]?.proposed;
    if (date && previous.launches.some(item => item.proposed !== date)) story.push(`Proposed date now ${date}`);
    if (now.owner && now.owner !== previous.owner) story.push(`Owner recommendation now ${now.owner === 'go' ? 'Go' : 'No-go'}`);
    if (now.pilot && !previous.pilot) story.push('Pilot target set');
    if (now.reuse && now.reuse !== previous.reuse) story.push(`Reuse planned with ${now.reuse}`);
    const added = now.checks.filter(key => !previous.checks.includes(key)).map(key => checkNames[key]);
    if (added.length) story.push(`Added ${new Intl.ListFormat('en').format(added)}`);
  }
  const launches = new Map();
  let missing = false;
  for (const before of previous.launches) {
    const current = now.launches.find(item => item.url === before.url);
    if (!current) {
      missing = true;
      continue;
    }
    const text = launchChange(before, current);
    if (text) launches.set(current.url, { text, revision: current.revision });
  }
  return { story: story.join(' · '), launches, missing };
}
