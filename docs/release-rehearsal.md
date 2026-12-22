# TicketAdvisor release rehearsal

**December 19, 2026** · [PR #4](https://github.com/sysung/codegeist2026/pull/4)

## Current development build

**Development 3.85** · [Owner recording guide](rehearsal/owner-recording.md) · [What the three judges found](rehearsal/owner-feedback.md)

- **Jira** · We checked [seven sandbox Stories](rehearsal/informational-review.md) in development 3.66.
- **Private dismissal** · [See the current Jira panel](rehearsal/panel-replay.md). We dismissed the bookmark question, refreshed, chose Undo and refreshed again. Both linked titles returned.
- **Local Forge panel** · [The launch replay](rehearsal/panel-replay.md) follows a Graph match through the earlier Jira Story to a Confluence heading. It shows which question clears after each edit and what happens when the viewer loses access.
- **Service responses** · We simulated Jira search, Teamwork Graph and the model to check which question survived a missed result. We also checked that losing access to the decision removed green.
- **Still open** · Check a physical link click, keyboard navigation and a Confluence heading. Both Jira addresses loaded in Chrome when opened directly.

## Earlier builds

**Development 3.64** · [Phone view and two-pair replay](rehearsal/owner-recording.md#earlier-rehearsal--development-364). At 390 × 844 the edit button moved from y=784 to y=636. The question, earlier reason and edit action appeared above Jira’s floating assistant before scrolling. It could still obscure the lower description. A separate desktop edit changed acceptance criteria on the shuttle Story and prompted a recheck only on the lab pair with a saved note.

### Would you still make the same call?

Development 3.63 · [Recording guide and four Jira screenshots](rehearsal/owner-recording.md)

We changed who could see saved departures. On Refresh, the shuttle comparison named the change, linked the new rule and kept the earlier reason for treating the Stories separately. Reopening Jira preserved the prompt. The viewer then recorded possible reuse of sign-in and a separate stop lookup. This was a scripted rehearsal on mock tickets.

### What if the launch decision disappears?

Development 3.62 · Source `b04f643` · [Repeat the check](judge-guide.md#when-the-launch-decision-disappears)

On January 15 the owner needs to know whether a room change could send someone to the wrong lab. Losing the link to that decision tells us nothing about whether the rooms are ready.

| Jira Cloud sandbox | What the owner saw |
| --- | --- |
| Start with the two offline lab Stories | January 15 is 17 days too early. The owner’s No-go is a separate warning. |
| Change only the earlier Story’s scope to **Offline lab schedules archive** | The [AI comparison](rehearsal/launch/evidence.jpg) still found a possible overlap. The launch question cited only the current Story. The page and February date disappeared. |
| [Refresh again](rehearsal/launch/repeat.jpg), reload and open a fresh 390 × 844 tab | **Check launch timing** stayed visible. The owner could check with the release owner or link the decision. |
| Restore the earlier scope and refresh | The [three source links](rehearsal/launch/path.jpg) and [17-day conflict](rehearsal/launch/conflict.jpg) returned. The timing question cleared. No-go stayed. |

![The phone layout identifies the unverified date, action and Story.](rehearsal/launch/phone.jpg)

**Scope of the replay** · We restored the exact description and page link on RULETRACE-10. Both Stories stayed in Backlog. We changed applicability, leaving Graph and page permissions intact. No direct page link was added to RULETRACE-11.

**Local checks** · With a missing second page, the first page kept its own green confirmation alongside the yellow timing question. A general comparison gap alone left a verified confirmation intact. Blank, invalid and repeated dates did not trigger this question. The build, Forge lint and ten existing tests passed. We exercised the launch cases separately.

**Limit** · The app reviews the current evidence on each run. If one page disappears without any sign of a missing link and a second applicable page remains, a new panel cannot tell the first page used to exist.

## Earlier development builds

### Can the same timetable serve both groups?

Development 3.61 · Source `2168e95` · [Try the comparison](judge-guide.md#compare-a-detail-in-two-descriptions)

We changed only the summary of the fictional shuttle Story to **Download the last shuttle timetable**. Jira found the earlier lab timetable. In 3.60 the question was “Does the proposed change cover that detail?” The next build asks about the access rule that separates the two requests.

![Review asks whether one feature can meet both visibility rules.](rehearsal/requests/review.jpg)

**Compare in Evidence** shows that anyone on campus can see the shuttle schedule. Only an enrolled student can see their saved classes. The owner can investigate sharing the download code while keeping access separate. The lab deadline stayed off the shuttle Story.

![The linked shuttle and lab Stories show who can see each schedule.](rehearsal/requests/evidence.jpg)

**Checked in Jira** · Chrome at 1672 × 947 and [390 × 844](rehearsal/requests/mobile.jpg). Enter opened Evidence on the phone layout. Restoring the original title and refreshing brought back six green checks. The Story stayed in Backlog.

**Checked locally** · The [eight public request pairs](rehearsal/public-requests.md#does-the-earlier-request-cover-this-detail) used their original descriptions. Three reviews surfaced a specific phrase. Five kept the existing comparison. Forge lint, build and all ten existing tests passed. The tests cover setup and earlier decision behavior. We checked the new questions separately.

### When should I reconsider a comparison?

Development 3.59 · Source `e0df29c` · [Current comparison walkthrough](judge-guide.md#dismiss-one-question-and-undo-it)

The shuttle owner decided that public departure times and private lab rooms served different needs. We then added **shuttle** to the lab ticket’s title. The original reasoning about access still held, but the two teams might share download code.

![Evidence shows the new title, links to RULETRACE-10 and retains the earlier reason.](rehearsal/notes/changed.jpg)

| What we did in Jira | What happened |
| --- | --- |
| [Recorded Different needs](rehearsal/notes/saved.jpg) and reopened the Story | The reason stayed with the lab comparison. The check-in pair had no note. |
| [Saved a draft after the lab title changed](rehearsal/notes/stale.jpg) | The panel rejected the edit and kept the original note. |
| [Refreshed Review](rehearsal/notes/review.jpg) | The recheck action opened the updated title in Evidence. The lab deadline stayed off the shuttle Story. |
| [Recorded Potential reuse](rehearsal/notes/updated.jpg) | The recheck cleared. The ordinary overlap question remained. |
| Restored both original titles, then recreated the match | The note disappeared with the pair and returned for the same tickets. Removing the note survived a reload. |

**Verification** · Chrome at 1672 × 1003 and [390 × 844](rehearsal/notes/phone.jpg). Enter opened the comparison. We fixed a Cancel bug in 3.58, then verified that Cancel restored the saved choice and reason in 3.59. We removed the test note, restored both summaries and confirmed both tickets stayed in Backlog. The shuttle returned to six green checks.

Forge lint, build and 10 existing tests passed. In a local Graph example using an in-memory store, changing the viewer hid the note, timestamp-only edits stayed quiet, an acceptance edit triggered a recheck and an expired note disappeared. The hosted replay used one account and title matches. It did not exercise permission revocation or wait 12 hours for expiry.

### Which edit cleared each warning?

Development 3.57 · Source `8976edf` · [Replay on a sandbox Story](judge-guide.md#replay-the-launch-review)

We separated the two edits in the last step of the 3.56 film. The registrar can confirm the rooms while the product owner still wants to wait.

| Change to the fictional example | Warnings left | What the owner saw |
| --- | ---: | --- |
| January 15 proposal | 4 | Owner hold, date conflict, pilot target missing and possible overlap |
| Move to February 1, add the target and specify reuse | 2 | [No-go and room confirmation pending](rehearsal/refresh/hold-desktop.jpg) |
| Publish room confirmation in Confluence only | 1 | [Confirmation on revision 8, No-go still in Jira](rehearsal/refresh/page-only-links.jpg) |
| Record Go and a student example in Jira | 0 | [Six green checks and limited coverage](rehearsal/refresh/green-desktop.jpg) |

![The Story edit meets the date boundary while the launch condition stays open.](rehearsal/refresh/hold-links.jpg)

**Reverse check** · Removing the confirmation [reopened the yellow question](rehearsal/refresh/withdrawn.jpg) on revision 9 while Jira still said Go. We restored both records. The original four warnings returned and RULETRACE-11 stayed in Backlog.

**Verification** · Forge lint, the build and 10 existing tests passed. We exercised Refresh with Enter on both tabs in Chrome at 1672 × 1003. Switching tabs kept the explanation. An unchanged Refresh cleared it. At [390 × 844](rehearsal/refresh/mobile.jpg) the Jira line wrapped and keyboard focus reached the links. The floating assistant can cover text at the bottom until the reader scrolls. A panel reload clears the comparison. We did not switch accounts or revoke a viewer’s access during this replay.

We also called the comparison function locally with sample records. Switching viewer or Story, opening the panel and failing a review produced no comparison. Removing a page or substituting another page returned a gap without a resolution claim. Removing No-go alone produced no Go.

### Which Story has to wait?

Development 3.56 · Source `27280b8` · [Repeat this comparison](judge-guide.md#when-similar-titles-describe-different-work)

**The lab schedule has a date conflict.** The owner needs to check room assignments. The accepted decision covers students and offline lab schedules. The earlier Story links to the decision.

![The lab review shows the 17-day conflict and the link through RULETRACE-10.](rehearsal/lab-review.jpg)

**The shuttle shares two words with the lab request.** We changed just the shuttle summary. Evidence showed the matching words and both requests. The lab deadline stayed out of the shuttle review.

![Two pairs of tickets share title words with the shuttle request.](rehearsal/shuttle-evidence.jpg)

[Lab evidence](rehearsal/lab-evidence.jpg) · [Phone-width evidence](rehearsal/lab-mobile-evidence.jpg) · [Shuttle review](rehearsal/shuttle-review.jpg)

We opened **Compare in Evidence** with Enter, restored the shuttle summary and reloaded. Six green checks returned. Both Stories stayed in Backlog. The limited-comparison icon appeared on the lab Story. Chrome showed the lab links at 1672 and 390 pixels wide. Jira’s floating assistant can cover text near the bottom of a narrow screen.

Local runs with sample records also showed a direct page without an intermediate ticket and a different scope without a date warning. The build, 10 existing tests and Forge lint passed.

### Both cases in one recording

We repeated the full launch review on development 3.56. Four yellow findings became two after the first edit. After a dated confirmation, a student example and the owner’s change to Go, six green checks appeared. Evidence cited both Jira Stories and Confluence revision 6. The checks applied only to the evidence shown.

The [2-minute walkthrough](submission.md#video-description) combines takes from the same development build. We held frames for reading and shortened loading waits. After restoring the original Story, title and page content, we reloaded all three records. The lab had four warnings and the shuttle had six green checks. The sandbox histories retain the edits.

### Resolving the launch warnings

Development 3.55 · Source `00335f4` · [Replay the launch review](judge-guide.md#replay-the-launch-review)

| On RULETRACE-11 | Observed in Jira Cloud |
| --- | --- |
| January 15 | Four yellow findings. Teamwork Graph surfaced RULETRACE-10. Only that Story linked to the Confluence decision. |
| First Refresh | The owner moved the date to February 1, set a 9-of-10 target and named RULETRACE-10 for reuse. The date fit. The hold and room confirmation stayed yellow. |
| Second Refresh | The fictional team recorded a dated confirmation in Confluence. The owner added a student example and changed No-go to Go. Six checks appeared in green. Evidence cited both Stories and revision 2. The limited-comparison icon remained visible. |
| Reset | Restored the original page content and nine-line Story. Reloading brought back all four warnings. Status remained Backlog. |

The desktop recording uses fictional data. The app checks a published statement against the decision owner and proposed date. It cannot verify authorship or room changes. The build, 10 tests and Forge lint passed. Local checks also covered a wrong date, wrong owner, repeated confirmation, superseded decision, wrong reuse key and an AI-only match.

### Comparing similar titles

Development 3.54 · Source `87f6972`. We changed only the summary on RULETRACE-9 to **Download the shuttle timetable during network outages**. Neither of the two matching Stories links directly to the shuttle request.

| Owner check | What happened in Jira Cloud |
| --- | --- |
| Why did two requests appear? | Review highlighted “shuttle” as the missing word. Pressing Enter on **Compare in Evidence** showed the RSVP request (network, outages) and lab request (download, timetable), each beside the shuttle request with inline Jira links. |
| Does the lab launch rule apply? | In 3.53, the shuttle owner was asked for a launch date. On 3.54, both comparisons stayed visible and the lab page and date question disappeared. |
| Did we lose a real warning? | RULETRACE-11 still showed the 17-day conflict through RULETRACE-10, the accepted decision and the owner’s separate No-go. |
| What happened after restoration? | RULETRACE-9 returned to six green checks, zero warnings and Backlog after a reload. |

We inspected Review and Evidence in Chrome at 1672 and 390 pixels wide. The question and links wrapped at phone width. Jira’s floating assistant can cover the end of lower lines until the reader scrolls. We did not exercise the native mobile app.

Local viewer runs with simulated source responses kept the linked page for a direct Jira relationship and a matching audience, scope and outcome. A title alone or repeated outcome skipped the candidate’s page lookup. When the fields disappeared on reread, the page disappeared from the review. [Public title replay](rehearsal/public-requests.md#would-the-same-change-cover-both-requests)

### Earlier rehearsals

Development 3.52 · In the [52-second Jira demo](judge-guide.md#replay-the-green-checks-demo), RULETRACE-9 starts with three yellow warnings. After the owner saved the outcome, acceptance criteria and visibility rule and chose Refresh, the three matching checks turned green. The empty warning heading disappeared. The Story stayed in Backlog. We toggled the acceptance checkbox by keyboard and restored the original 14 lines. On reload, all six original checks returned.

Development 3.51 ran application source `a33fe72`. The [81-second demo](judge-guide.md#replay-the-launch-review) shows an unlinked Story, the 17-day conflict, a date-only correction and a separate owner edit. We opened the actual linked Confluence record in its own tab. The recording switches to that page for the source check.

| Sandbox check | Observed in 3.51 |
| --- | --- |
| RULETRACE-11 · Change only the date | Review kept the room condition in yellow. Evidence linked both Stories and Confluence. |
| RULETRACE-11 · Add an owner hold | Both tabs attributed the hold to 11. The launch terms still came from Confluence. |
| RULETRACE-11 · Restore and reload | All nine original lines matched. The hold, date conflict, missing pilot threshold and overlap returned. |
| RULETRACE-12 · Offline RSVP list | The question asked for failed and total attempts when Wi-Fi was down. No evaluation surfaced in the checked sources. |
| RULETRACE-9 · Quiet control | Six checks met and no warnings. |

Development 3.49 ran application source `335a3c2`. In the earlier 55-second recording, two unlinked Stories led to the accepted Confluence decision. Saving February 1 and a new owner hold cleared the January 15 conflict. Both tabs showed the saved condition, the question and the current Story link. We restored all nine original lines on RULETRACE-11 and reloaded. The No-go, date conflict, missing pilot threshold and RULETRACE-10 overlap returned.

Development 3.47 ran `defac15`. [The public Jira replay](rehearsal/public-requests.md) isolates ranking within a fixed candidate pool.

Development 3.46 ran application source `ac6bcc0`. [Changing only the RSVP title](rehearsal/graph-reliability.md#can-a-title-change-bring-in-the-wrong-decision) exposed an unrelated lab recommendation on 3.45. The new build removed it from both tabs. We restored the title and confirmed the expected findings in 18 reviews across six Stories.

Development 3.45 ran application source `a2f4eff`. [Compare the warnings](rehearsal/graph-reliability.md#what-counts-as-overlap) across six Stories. The owner can [follow the proposed date](rehearsal/graph-reliability.md#why-does-this-decision-apply) through Jira to the accepted decision. Weak AI leads stay in Evidence.

Development 3.43 ran application source `fa5af1a`. [Eighteen Jira reviews and a controlled replay](rehearsal/graph-reliability.md#what-if-the-ai-links-unrelated-work) cover an unrelated No-go, a real timetable conflict in the sandbox and a quiet control.

[One organizer, two comments](rehearsal/mvp-cases.md#can-a-product-owner-raise-a-concern-without-reporting-a-failure) shows the concern and the owner’s own alternative on a narrow screen. [Compare two gates](rehearsal/failure-rates.md) to see which failures might justify offline access. We restored the original Story after checking both tabs.

[The Jira link walkthrough](rehearsal/jira-links.md) shows how the question changes when a team records a dependency, records a duplicate or removes a link. We restored both Stories to their original unlinked state.

[Nine live reviews and controlled failures](rehearsal/graph-reliability.md) on 3.36 distinguish a match on three Story fields from an AI comparison.

The earlier 58-second video shows development 3.27 (`f8ff7ad`). Later builds add checks for repeated owner recommendations, informal wording and [decisions on related Stories](rehearsal/comparison.md#replay-on-development-334). We reopened the RSVP example and repeated the launch and split-line examples on 3.32. Node.js 22 bundled all three entry points and the 10 inherited tests passed from an exported checkout. These tests do not measure review quality.

- [Manual Jira cases](rehearsal/mvp-cases.md) include an unsupported assumption, a drill, conflicting observations, and an owner decision that survives a date correction.
- [Replay the demo](judge-guide.md#check-whether-a-feature-is-worth-building) with synthetic data. On the sandbox we restored Story 12 to the original request and Story 11 to January 15.
- The private production rehearsal below predates these changes. Public distribution is still off.

## Earlier installation rehearsal

Application source `7f2797c2d4772fa99c193f2e4f2bd17abc4f0910`.

| Surface | What happened |
| --- | --- |
| Clean Node.js 22 directory | Installed 1,215 packages from the lockfile. npm reported peer and deprecation warnings. Build and all 10 existing tests passed. The inherited tests cover deployment preparation and older relay behavior. |
| Admin | A malformed key failed before preview. RULETRACE-8 returned project 10266, type 10022 and status 10032. The existing optional field was preserved. |
| Development 3.16–3.17 | The event comparison went missing. Logs included a truncated response and later rejected comparisons. We reduced the output contract, increased the completion budget and added a saved-outcome fallback for verbose explanations. Unknown keys remain excluded. |
| Development 3.18 | On RULETRACE-8, first open and two refreshes surfaced RULETRACE-7 with both source URLs. RULETRACE-7 showed the reverse and the Campus Commons Confluence link. RULETRACE-6 showed only the three checks met. |
| Video | The captioned 46-second [PR walkthrough](https://github.com/sysung/codegeist2026/pull/4) shows development 3.18, a checked finding, Evidence, Refresh and the original Story. The final owner decision is illustrative. |
| Development 3.19 and production 2.0 | Forge lint and deployment passed. Same panel and comparison logic as the recording. Automatic review storage now keeps revision, finding IDs and severities for 12 hours. |
| Production install | Installed Jira and Confluence on the existing demo site. New empty settings opened in lookup mode. Saved the scope above with customfield_10594 and reloaded to verify. RULETRACE-8 cited RULETRACE-7 on first open and after Refresh. Removed the temporary production installation to avoid a duplicate menu. The original development installation remains. Production distribution stays private. |
| Local review function | A January 15 proposal conflicted with a February 1 boundary. Changing to February 1 cleared the conflict. A denied input Story returned unavailable. These are local observations. |

## Still to prove

- An independent Atlassian organization admin installs from the external link with only the supplied instructions. Forge returned the existing demo site for this account.
- A second viewer without access to a previously readable issue or page receives no restricted text, link or hint. Recheck after revoking access during comparison.
- A product owner measures actual decision changes and false positives on ordinary backlog work. [Rubric and release gates](judging.md)
