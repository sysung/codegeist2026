// Remember only which decision links must still be accounted for in this open panel.
export function trackDecisions(previous, { viewer, issueId, launches }) {
  const sameReview = previous?.viewer === viewer && previous.issueId === issueId;
  const expected = new Set(sameReview ? previous.expected : []);
  for (const url of launches) expected.add(url);
  return { viewer, issueId, expected, missing: expected.size > new Set(launches).size };
}
