# What each judge found wrong in round 33

[Three-judge scores](codegeist.md) · Development 3.62 · Revision `1495584`

**All three asked for the same impact evidence.** Can an owner find the earlier [search request](https://jira.atlassian.com/browse/JSDCLOUD-3424), check whether it covers [filtering by key](https://jira.atlassian.com/browse/JSDCLOUD-1800) and record what is still open? The reference came second in the supplied candidate list. No one observed an owner make that call.

The panel saw 17 stills from the 3.56 film, 20 Jira captures, the walkthroughs and source changes. Neither continuous playback nor a fresh installation was part of this review. The [local access and two-page replays](graph-reliability.md#when-graph-or-confluence-becomes-unavailable) came after the evidence was frozen.

## A · 84/100

| Mark | What cost points | What to show next |
| --- | --- | --- |
| Implementation 17 | Risk in [the date check](../../src/advisor.js). If a stricter page silently disappears, the confirmation from a second page can stand alone. | Keep January confirmation, remove the February constraint and reopen. Check whether the owner sees the missing decision. |
| Design 17 | The [phone warning](launch/phone.jpg) leaves the owner to trace why the source disappeared. | Find the changed scope and the earlier Story at phone width. |
| Impact 17 | [The first title](public-requests.md) concerns read-only fields. | Inspect the second ticket and check key support before scheduling. |
| Innovation 16 | [Rovo also found the decision](comparison.md). The distinct value of the automatic check needs a clearer example. | Show withdrawal and recovery with the right source at each step. |
| Presentation 17 | The film omits [loss and recovery](../release-rehearsal.md#what-if-the-launch-decision-disappears). | Show the Refresh actions and their results in sequence. |

## B · 85/100

| Mark | What cost points | What to show next |
| --- | --- | --- |
| Implementation 17 | [Local ranking](public-requests.md#how-to-read-the-comparison) leaves discovery in a real backlog untested. | Find the search request in hosted Jira among similar tickets without an explicit link. |
| Design 18 | The [shuttle comparison](notes/saved.jpg) repeats the current request for every candidate. | Show the current request once with both comparisons on a phone. |
| Impact 17 | The [public example](public-requests.md#does-the-earlier-request-cover-this-detail) ends before a requirement changes. | Record the owner keeping or removing a specific requirement and why. |
| Innovation 16 | [A title change](notes/changed.jpg) makes the earlier note visible again. The consequence for implementation remains unclear. | Change an acceptance criterion and reconsider which work can be shared. |
| Presentation 17 | At 1:04–1:30 the film combines a Confluence confirmation and a Jira decision. | Show the [page-only Refresh](refresh/page-only-links.jpg) while No-go still applies. |

## C · 85/100

| Mark | What cost points | What to show next |
| --- | --- | --- |
| Implementation 17 | The [hosted replay](launch/repeat.jpg) starts from a conflict. Losing an already confirmed date is untested on this build. | Start with February 1 confirmed, change scope, refresh twice and reopen. Restore scope before green returns. |
| Design 17 | The [earlier mobile check](../release-rehearsal.md) found that Jira’s floating assistant could obscure lower lines. | Activate each source link by keyboard at 390 pixels and check focus stays visible. |
| Impact 18 | The [request-key question](public-requests.md) is more specific, but leaves the owner’s decision unobserved. | Record what work remains after checking the source. |
| Innovation 16 | [Rovo found broader context](comparison.md). The decision benefit of an automatic recheck remains open. | Compare both workflows after the same scope edit. |
| Presentation 17 | At 1:19–1:30 the film does not isolate which authority cleared each warning. | Show confirmation, the remaining owner hold and its separate resolution. |

## Follow-up

- **Resolved in the sandbox** · A lost scope match stays yellow after Refresh and reopen. Restoring the match recovers the actual 17-day conflict.
- **Open** · A second valid page can mask a silently unlinked one. We reproduced that limit locally. The old film still combines the final edits.
- **Untested** · A live decision on a less structured backlog, a separate restricted viewer and a production installation. The [release checklist](../submission.md#owner-release-checklist) tracks public links separately.
