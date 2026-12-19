# Informational review for product owners

**Decision, December 19** · Use one yellow question next to the relevant finding. Keep Review and Evidence as the only tabs. Omit a separate Suggestions box. This refines [the review rules](../001-ticketadvisor-backlog-review/spec.md) and [Refresh](../002-refresh-ticket-review/spec.md).

## What the owner decides

An organizer asks for an offline RSVP list. The Story describes the feature and who can use it. It says nothing about the share of people who failed to check in. A well-written Story can still describe an uncommon problem.

| The owner asks | TicketAdvisor shows |
| --- | --- |
| Why now? | The condition in the Story and the outcome it could prevent. Ask how many attempts failed out of all attempts. |
| Has anyone evaluated this? | A saved prior note or a relevant accepted decision and its source. Label related work separately. |
| What changed? | A question about what is different since the earlier record. A missing record leaves novelty unknown. |
| What else could work? | An alternative only when the team has recorded one. Ask which failures remain with it. |

A rehearsal with mock names measures whether staff can operate a fallback. It cannot establish the rate of failures at actual events. The owner can seek that information, compare options or proceed. TicketAdvisor never selects an option, estimates a financial return or changes Jira.

## Acceptance criteria

- **IR1** · When a complete request relies on a recognizable condition without supporting observations, show one demand question. Keep valid intake checks visible.
- **IR2** · Explicit assumptions and simulations cannot earn a green evidence check. Quote the source in Evidence. A drill leaves real-world frequency open.
- **IR3** · When the Story records contrary evidence, include its source and ask about attempts and failures by setting. Avoid implying that every counterexample invalidates the feature.
- **IR4** · Use readable, current sources only. A related Story alone cannot prove a prior evaluation. Indicate limited comparison coverage and leave the decision with the owner.
- **IR5** · Show a saved alternative as supplied. Remove generated workarounds, numeric targets and model-written next actions. Graph and AI can surface candidates on open and Refresh. Code assigns severity.
- **IR6** · Use yellow text and a clickable, keyboard-operable label for warnings. Reserve Critical for a recorded owner stop or a verified conflict. Never block work.
- **IR7** · Refresh after saving changes. Preserve unrelated warnings, clear obsolete findings and keep citations aligned to the new revision.
- **IR8** · If the owner recommendation appears twice, ask which entry is current. Line order alone cannot establish a decision. Keep independent launch conflicts visible.

## What would justify a Suggestions box later?

Observe owners who understand the evidence and still cannot choose an investigation. A separate, optional comparison could help them. For this release, adding a prominent generated solution risks anchoring the owner on the first idea and obscuring the missing fact.

[Sandbox cases and observed results](../../docs/rehearsal/mvp-cases.md) · [Scoring](../../docs/judging.md)
