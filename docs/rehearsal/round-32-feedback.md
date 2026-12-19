# What each judge found wrong in round 32

[Three-judge average and method](codegeist.md) · Development 3.61 · Reviewed revision `b013a9a`

**The strongest finding was a disappearing warning.** We reproduced it after scoring using the saved [lab example](mvp-cases.md#follow-a-prior-decision) and the product’s review and change functions. This was a local simulation. We did not revoke anyone’s access or observe a failed Graph request on the hosted site.

| Review | Result |
| --- | --- |
| Read the accepted page | The January 15 proposal conflicts with February 1. |
| Supply no page and mark coverage incomplete | The conflict disappears. The first Refresh flags a missing check. |
| Refresh again with the same incomplete result | No date finding. The missing-check flag is false. |
| Start a new panel with that result | No prior snapshot. Only general coverage guidance remains. |

The [panel](../../src/panel.jsx) replaces its previous snapshot on every result. The [change comparison](../../src/review-changes.js) can only see a loss once. The owner may mistake a missing check for a resolved one. We saw no actual scheduling error.

## Judge A · 81/100

| Mark | What cost points | What to show next |
| --- | --- | --- |
| Implementation 16 | Missing proof. The [direct page fallback](../judge-guide.md#replay-the-launch-review) bypasses the earlier Story. | Lose the source on the lab review, reopen and recover it without stale confirmation. |
| Design 16 | Observed. The [limited coverage icon](refresh/green-desktop.jpg) names no individual missing check. | At 390 pixels, name the unresolved launch check and give an action without requiring a tooltip. |
| Impact 17 | Missing proof. [The top title](public-requests.md) concerns read-only fields. It cannot establish filtering by key. | Follow both citations to the request-key question. |
| Innovation 16 | Judgment. [Rovo also finds earlier work](comparison.md). The [recheck](notes/changed.jpg) follows a title edit. | Change the access rule and show which assessment needs another look. |
| Presentation 16 | Observed. The film at 1:24–1:30 combines the final edits. | Refresh after the page edit while the Jira hold remains. |

## Judge B · 88/100

| Mark | What cost points | What to show next |
| --- | --- | --- |
| Implementation 18 | Missing proof. The [public replay](public-requests.md#does-the-earlier-request-cover-this-detail) supplied its own candidate pool. | Retrieve the filtering and search pair in Jira among similar requests. |
| Design 18 | Observed. The editor shows the 12-hour lifetime. The [saved note](notes/saved.jpg) omits it. | Show expiry after the owner reopens the note. |
| Impact 17 | Missing proof. The filter comparison stops at a wording question. | Check [the search request](https://jira.atlassian.com/browse/JSDCLOUD-3424) and record whether key coverage remains unresolved. |
| Innovation 17 | Judgment. The [revised choice](notes/updated.jpg) shows little about what changed for the owner beyond retrieval. | Show how a change of scope alters a reuse decision. |
| Presentation 18 | Observed. The shuttle sequence at 1:58–2:06 predates private notes. | Film the changed evidence, earlier reason and owner’s new decision. |

## Judge C · 86/100

| Mark | What cost points | What to show next |
| --- | --- | --- |
| Implementation 17 | Missing proof. [Graph discovery](../../src/graph-review.js) can miss the intermediate Story. | Recover the 17-day conflict through that Story without adding a direct link. |
| Design 17 | Observed in source. The specific notice depends on a [previous snapshot](../../src/review-changes.js). | Reopen on a phone and identify what still needs checking. |
| Impact 18 | Missing proof. The [primary-key example](public-requests.md) leaves coverage open. | Show the owner keeping that question open pending confirmation. |
| Innovation 17 | Judgment. Rovo found the same decision. The [withdrawal capture](refresh/withdrawn.jpg) leaves the effect of reopening unclear. | Withdraw confirmation, reopen and show the new source revision and pending condition. |
| Presentation 17 | Observed. From 1:04 to 1:30 the film moves from two changes to one Refresh. | Isolate the Confluence update and show why the Jira hold still matters. |

## Carryover from round 31

- **Resolved for the local comparison** · We used eight existing descriptions without rewriting them. Three surfaced a specific question. All rankings held.
- **Open** · The film still needs the note recheck and a separate Refresh for each source. Reuse still requires a formatted line.
- **Untested** · Better decisions by independent owners, handoff to a second viewer and elapsed time. No adoption claim follows from simulated reviews.

The [submission checklist](../submission.md#owner-release-checklist) tracks the production install and public video links separately.
