# Informational review for product owners

> [Spec 004](../004-evidence-review/spec.md) replaces the panel wording and checklist layout for all Stories.


**Decision, December 19** · Use one yellow question next to the relevant finding. Keep Review and Evidence as the only tabs. Omit a separate Suggestions box. This refines [the review rules](../001-ticketadvisor-backlog-review/spec.md) and [Refresh](../002-refresh-ticket-review/spec.md).

## What the owner decides

An organizer asks for an offline RSVP list. The Story describes the feature and who can use it. It says nothing about the share of people who failed to check in. A well-written Story can still describe an uncommon problem.

| The owner asks | TicketAdvisor shows |
| --- | --- |
| Why now? | The condition in the Story and the outcome it could prevent. Ask how many attempts failed out of all attempts. |
| Has anyone evaluated this? | A saved prior note or a relevant accepted decision and its source. Label related work separately. |
| What changed? | A question about what is different since the earlier record. A missing record leaves novelty unknown. |
| What else could work? | An alternative only when the team has recorded one. Ask which failures remain with it. |

**Example for a product owner** · Ask organizers for counts of failed and delayed check-ins out of all attempts, split by entrance. Check whether the cause was connectivity, a stale RSVP or something else. Look for earlier trials and ask what has changed.

A manual checklist would mean giving a door volunteer a list of fictional attendees, turning off connectivity and timing name lookups and check-offs. Reconcile the marks with the normal process afterward to find missed or duplicate entries. This exercise can test the speed and accuracy of a fallback. It cannot establish the frequency or cost of real outages.

Frequent failures that the current process cannot handle could justify a pilot. If a staffed entrance already solves the issue, the owner might narrow the scope or defer. Either decision needs evidence. TicketAdvisor never selects an option, estimates a financial return or changes Jira.

## Acceptance criteria

- **IR1** · When a complete request relies on a recognizable condition without supporting observations, show one demand question. Keep valid intake checks visible.
- **IR2** · Explicit assumptions and simulations cannot earn a green evidence check. Quote the source in Evidence. A drill leaves real-world frequency open.
- **IR3** · When the Story records contrary evidence, include its source. Ask about attempts by setting only when the Story describes failures. A concern and a request can come from one person. Neither establishes how many people agree.
- **IR4** · Use readable, current sources only. A related Story alone cannot prove a prior evaluation. Indicate limited comparison coverage and leave the decision with the owner.
- **IR5** · Show a saved alternative as supplied. Remove generated workarounds, numeric targets and model-written next actions. Graph and AI can surface candidates on open and Refresh. Code assigns severity.
- **IR6** · Use yellow text and a clickable, keyboard-operable label for warnings. Reserve Critical for a recorded owner stop or a verified conflict. Never block work.
- **IR7** · Refresh after saving changes. Preserve unrelated warnings, clear obsolete findings and keep citations aligned to the new revision.
- **IR8** · If the owner recommendation appears twice, ask which entry is current. Line order alone cannot establish a decision. Keep independent launch conflicts visible.
- **IR9** · For a readable Jira or Graph match, attribute a recorded recommendation, decision note or meaningful Jira resolution to that specific ticket. Ask what changed or which reason still applies. Keep the current Story's recommendation independent.
- **IR10** · A Done status alone cannot establish that work shipped. Never choose between conflicting records by line order. Hide superseded text and ask which record is current. Keep an applicable Confluence date boundary visible even if the new Story has no launch date yet.
- **IR11** · For a direct Jira dependency or duplicate link, identify which ticket refers to which. Quote a meaningful resolution with its own ticket. Ask what is still needed or which scope remains uncovered. A saved link alone cannot prove a live blocker or decide whether to close a request.
- **IR12** · Use only the relationship visible on the current Story and the freshly readable linked ticket. Never infer direction from a link type name, similar wording or a resolution. Treat custom labels as ordinary comparisons. Keep both citations in Evidence. Remove the recorded relationship after unlinking, even if the tickets still look similar.
- **IR13** · When an owner records failures out of attempts in a named setting, show both counts and the observed rate with the Story citation. With two comparable observations, keep each setting separate. Ask what accounts for the failures. Never infer the cause, expected benefit, statistical significance or a decision from the rates.
- **IR14** · A zero denominator or more failures than attempts needs correction. Never mark it as supporting evidence. Zero failures out of a positive number is a valid observation. Keep drill results, assumptions, repeated fields and mismatched units out of a rate comparison. Preserve the original source and independent checks on refresh.
- **IR15** · Keep a qualitative concern visible even when the request contains no “when” clause. Show the observation and concern with their source in Evidence. Ask what the proposal adds or what would resolve the concern. Never infer a split between users, a failure rate or a preferred solution from two comments. When both observations and a complete pilot plan are present, ask whether the measure covers the concern within the existing check. Without a complete plan, show one yellow question for the pair.

- **IR16** · Two requests can both involve an outage while serving different needs. If audience, scope and outcome are usable on both and all three differ, withhold the AI-only suggestion before following links. Mark the comparison limited. Preserve exact matches and allow sparse Stories to use AI. Keep a model-only suggestion in its own comparison. Never present its owner recommendation as the history behind a demand question.

- **IR17** · For a launch conflict, show the proposed and earliest dates, decision owner and a short verbatim decision when available. Keep the source chain in order from the current Story through the Jira ticket carrying the link to the Confluence decision. Prefer a direct link when it still exists.
- **IR18** · After AI comparison, confirm each contributing Jira ticket still links to the page. If one path disappears, use another verified path. If none survives, discard that page, its findings and its planning notes together. Retain independent findings and signal limited coverage. Keep source discovery out of the issue-created trigger.

- **IR19** · A shared audience or a detail in a visibility rule cannot justify an overlap warning. Compare the saved task and outcome, using the title for sparse requests. If AI alone sees a connection, show at most one short question with its source in Evidence. Never infer an earlier decision or follow page links from an AI selection alone. This narrows IR9 to Jira links, Jira search and verified field matches. Withhold conflicting triples entirely.

- **IR20** · Rewording the title alone must never import a recommendation from a request with a different recorded audience, scope and outcome. Apply the same rule to Jira search and Graph before following page links. Keep a partial title match and its recommendation in their own comparison, outside the demand question. Keep explicit Jira relationships visible, even when the fields differ. Confirm the relationship on reread. If it vanishes during review, ask the owner to refresh.

- **IR21** · When several Jira titles match, prefer the request with more shared content words. Allow common word endings to vary. Keep recency as the last tie-breaker. A weak title match must never move up just because its owner recorded a recommendation. Preserve verified field matches, explicit relationships and the current viewer’s access checks.

- **IR22** · A date that meets the accepted boundary leaves the owner's decision intact. If this Story has a single current No-go and an unambiguous short hold note, quote the saved note under that finding and in Evidence. Keep the generic question when the note is missing or unsafe. Never invent a reason, approve the work or change its status.

- **IR23** · When an owner changes only the launch date, keep the accepted decision visible in both tabs. Show the proposed date, the earliest date and the link to the original record. The date comparison answers only the timing question. It cannot tell whether the registrar has confirmed the rooms. Preserve the strongest applicable date and show each source in Evidence. An ambiguous or superseded decision cannot establish that the date fits.

- **IR24** · A matching date alone stays yellow. Ask whether the decision owner has confirmed the conditions. A green check requires the dated record in IR28. Never infer permission to launch.

- **IR25** · Ask about failures against the Story's stated outcome. A list such as “room and start time” describes two details. Never infer an attempted action from words after “and”. When the outcome cannot be quoted briefly, ask for failed and total attempts without repeating it.

- **IR26** · When Jira finds similar titles without a link or a verified match on audience, scope and outcome, show one yellow comparison question. Point out words in the current title missing from the other titles when possible. Let the owner open Evidence to compare every request, with shared wording and links. Keep each ticket's decision on its own row. A title match alone cannot put a different owner's decision in Review. Preserve ranked discovery, recorded Jira relationships and independently verified launch conditions.

- **IR27** · A similar title is enough to compare two requests. To follow a Confluence link through another Jira ticket, require a direct Jira relationship or a verified match on audience, scope and outcome. Recheck that basis after reading the source. A link on the current Story still works directly.

- **IR28** · For each applicable accepted decision, show **Launch confirmation recorded** only when the date fits and the same readable Confluence revision contains a decision, one **Launch conditions confirmed for** date equal to the proposal, and one **Confirmed by** value matching its owner. Cite the revision. These fields record the owner's statement. They cannot authenticate a signer or override a separate hold.

- **IR29** · A single **Reuse** entry naming a freshly matched Story and what will be reused can answer that comparison. Require matching audience, scope and outcome. Keep both links, prior decisions, other matches, pilot gaps and demand questions independent. If the saved reuse target cannot be verified, leave a warning.

- **IR30** · Explain why a launch date applies. Show the audience and scope shared by the Story and the accepted decision, then link the verified path to Confluence. Distinguish a page on this Story from one reached through another ticket. Label title-only comparisons and keep their launch conditions out of this review. When a readable decision names a different audience or scope, show the difference in Evidence without applying its date. Preserve the limited-comparison indicator independently.

- **IR31** · After Refresh, distinguish a change to the Story from a change to a launch check. Cite the saved Story for new answers and the current Confluence revision for the date and confirmation. A new date can meet the boundary while confirmation stays open. Removing a hold alone cannot establish Go. Compare each page only with itself. If a launch comparison disappears, flag the gap without repeating old source details or claiming resolution. Keep the comparison in memory for the same viewer and Story. Omit change notes on first open, unchanged refresh, failed review or remount.

- **IR32** · In Evidence, let the viewer record **Different needs** or **Potential reuse** and a reason for one pair. Keep the note private to that viewer for 12 hours. Check access and reread both tickets on open, Refresh and save. Reject a save against changed inputs. When either ticket’s text, status, resolution or the displayed relationship changes, ask the viewer to recheck the note. Ignore timestamp-only changes. Withhold notes for missing pairs. Support correction and removal. Keep the review rules, the Story’s reuse plan, launch checks and owner recommendation independent.

### Recheck a comparison after a requirement changes

- **IR34** · When a saved comparison is still readable, identify changes to explicit Visibility or Acceptance criteria in Description and to the separate Jira acceptance field. Link the current ticket and quote only a short, safe current value. Store fingerprints for comparison, without retaining previous rule text.
- Ask whether the earlier choice still fits. Keep the note private and show its expiry. Only the viewer can revise the choice. An edited requirement alone cannot change the owner's recommendation or clear an overlap warning.
- Fall back to a general field change when the old note lacks rule fingerprints, labels repeat or a field reading is unavailable. Hide the note if either ticket leaves the readable pair.
- Show the changed rule, question, earlier reason and edit action before the two source descriptions in the affected comparison. Keep all inline links. Preserve ordinary comparison order for a current note.

## What would justify a Suggestions box later?

Observe owners who understand the evidence and still cannot choose an investigation. A separate, optional comparison could help them. For this release, adding a prominent generated solution risks anchoring the owner on the first idea and obscuring the missing fact.

One owner asked how a manual list would work and questioned whether presenting it as a suggestion would steer the decision. Those comments support explaining the purpose and limits of an exercise. They leave demand for a Suggestions box open. Ask what an owner still cannot decide after reading a cited question.

[Sandbox cases and observed results](../../docs/rehearsal/mvp-cases.md) · [Scoring](../../docs/judging.md)

## When a proposed date cannot be checked

- **IR33** · On every viewer review with a single valid proposed date, ask the owner to verify timing if no matching launch decision can be checked. Distinguish an incomplete lookup from a search that found no applicable decision. Neither establishes that a hold exists.
- Keep this question visible after a second Refresh and after reopening. Cite only the current Story. Never repeat details of a missing source. If a readable decision already raises a verification question, avoid a second one.
- A verified condition answers for its own source. If another linked page cannot be checked, keep a separate warning. Unrelated AI or title comparisons must not invalidate a verified date. Do not keep any new history.

## Comparing informal requests

- A partial “As a student, I want …” states an audience and a need. Ask about the benefit when it is missing.
- When a request has no structured need or scope, Evidence may quote the whole plain request from a readable source. Allow one or two complete sentences totaling at most 110 characters. If either is unsafe or incomplete, fall back to the title. Keep the link and label the quote **Description**.
- For similar titles, look for one distinctive two-word detail repeated in the current title and description. Ask whether the earlier work covers it. Where readable descriptions allow comparison, distinguish a literal mention from a missing phrase. A mention can be a denial. Never transfer a decision or change match priority based on wording.
- If every title comparison exposes the same kind of difference in audience, visibility or acceptance criteria, ask about that difference. The two source links let the owner check what the wording means.
- Keep the source key, link and revision. Exclude unused raw citation passages from the panel response. Keep comparison notes private and leave model inputs unchanged.
- A quote alone cannot validate demand, establish a duplicate or change the owner’s decision. [Worked example](../../docs/rehearsal/comparison.md#do-two-filter-requests-mean-the-same-thing)
