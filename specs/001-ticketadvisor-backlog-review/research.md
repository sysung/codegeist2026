# Design research

| Question | Finding | Decision |
| --- | --- | --- |
| Where can a review run automatically? | Forge delivers a Jira issue-created event after persistence. Delivery can be delayed. App-level retry must be requested explicitly. | Prepare a revision-stamped review privately. Keep the viewer path usable after a failed or missed event. [Jira events](https://developer.atlassian.com/platform/forge/events-reference/jira/) · [Event retries](https://developer.atlassian.com/platform/forge/events-reference/product_events/) |
| What can the app show safely? | An event handler and an interactive Jira user have different access. A Jira comment would make cited content visible to everyone who can read that comment. | Use app identity for the triggering Story alone. Use viewer identity for related work, cited pages and enrollment authorization. |
| How do local Jira configurations differ? | The sandbox Story, status and acceptance field use site-specific IDs. A status category can include multiple board columns. | Enroll by project, work type and status ID. Accept a configured field or a single exact field-name match. |
| How much meaning can the PoC infer? | In the rehearsal a search with zero similar issues did not settle novelty. A visibility question refined the input even though the owner still favored the feature. | Use explicit facts, bounded source lookup, actionable unknowns and a human decision. Compare with the ordinary workflow before expanding matching. [Trial](../../.specify/assessments/ticketadvisor/trial-linkedin.md) |

## Repository choice

The existing Forge branch supplied the UI, resolver, KVS and build conventions. The two Arena candidates compared private storage with a shared issue property across the same workflow. [Arena decisions](arena.md)
