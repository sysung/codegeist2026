# TicketAdvisor release rehearsal

Use [the three-judge rubric](rehearsal/judge-brief.md) for all new rounds. Each judge scores out of ten. [Results and feedback](rehearsal/codegeist.md)

## Historical release rehearsal

The following instructions and scores document earlier rounds only.

Five simulated reviewers each score one [Codegeist criterion](https://codegeist2026.devpost.com/). These are internal evidence standards. Devpost has not scored this project.

**Stage one** · Provisional pass on theme and technology. TicketAdvisor uses Forge and Jira to help software teams triage backlog work. Check [entry requirements](submission.md) separately. A working installation link, accessible instructions and public YouTube demo are submission requirements. Teamwork Graph is a separate bonus claim. [Official rules, §§4, 6 and 8](https://codegeist2026.devpost.com/rules)

## Score the same work twice

Start with the [judge walkthrough](judge-guide.md) on a clean site. Before opening the panel, record the owner's plan. After review, note the citation, decision, elapsed time and irrelevant warnings. Repeat with the same fixtures after each change.

| Reviewer and criterion | 20/100 | 60/100 | 100/100 |
| --- | --- | --- | --- |
| Forge engineer · Technological Implementation | One staged path | Installed app handles a real Jira read and comparison | A fresh install handles quiet, overlap, conflict, denied-source and unavailable-model cases without leaking or blocking |
| Jira designer · Design | Finding requires coaching | Owner can scan warnings and follow citations | Uncoached newcomer enrolls, acts, checks limited coverage and refreshes after a saved correction |
| Product owner · Potential Impact | Pain asserted | A recorded decision improves for the target user | Repeated real backlog reviews improve decisions with measured time, misses and false alarms |
| Ecosystem reviewer · Innovation/Idea | Generic checklist | Cited prior context adds a distinct decision step | Matched trials show meaningful decisions that native alternatives miss |
| Demo reviewer · Presentation | Static walkthrough | End-to-end Jira footage explains what changes | A first-time viewer reproduces the decision unaided from a clear public demo and instructions |

Score **0** when evidence is absent, **40** for limited proof beyond the first anchor and **80** for repeated evidence with a remaining 100-point condition. Average all five equally. Use table order for official ties, then a judges’ vote. Stop at 100 in each category or the December 19 Pacific cutoff. A failed install, unusable review or restricted-data disclosure blocks release at any score.

## Case file

| Case | What would change a decision? | Failure to watch for |
| --- | --- | --- |
| Shortlist vs bookmark, RULETRACE-8 and RULETRACE-7 | Revisit an event before deciding to attend. Compare the two scopes before scheduling another build. | A keyword hit mistaken for a confirmed duplicate, or the model dropping a valid candidate |
| Profile link, RULETRACE-6 | Keep Go. Clarify who can see the link. | A shared student audience causes an unrelated event warning |
| Linked decision | Move the proposed date to the accepted boundary. | An ambiguous, outdated or unreadable decision appears as a verified conflict |
| Restricted viewer | Remove source access and reopen as that viewer. | Any old title, quote, URL or model-derived hint survives |

Compare with [Jira Triage Agent and Readiness Checker](https://support.atlassian.com/rovo/docs/atlassian-agents/) on the same inputs before claiming an advantage. A difference from title matching alone cannot establish that advantage.

## Evidence log

The two independent rubric drafts agreed on **48/100** at `d450a44`. A cross-review preferred criterion-specific anchors (22/25) over a common scale (20/25). This rehearsal combines those anchors with the second draft's observable cases. The five scores below follow table order.

| Round | Scores | Mean | Evidence and next change |
| --- | --- | --- | --- |
| Starting build | 60 / 60 / 40 / 60 / 20 | 48 | [Earlier trial](DECISION.md) clarified visibility. [Graph trial](../specs/001-ticketadvisor-backlog-review/verification.md) added two candidates over zero, flagging one. Setup required IDs. |
| Development 3.16–3.17 | 60 / 80 / 40 / 60 / 20 | 52 | Story lookup resolved the configured IDs and rejected an invalid key. The control stayed quiet. A missing comparison triggered the limited-evidence icon. Invalid model output still lost the match. |
| Development 3.18 | 80 / 80 / 40 / 60 / 60 | 64 | A reviewer inspected the final cut. The shortlist's first open and two refreshes cited the bookmark. The reverse match and linked Confluence page appeared on the bookmark. The LinkedIn control stayed quiet. |
| Development 3.19 and production 2.0 | 80 / 80 / 40 / 60 / 60 | 64 | A new private production install on the same site started empty, saved enrollment and returned the cited match before and after Refresh. The independent site and external owner checks remain open. |
| Round 1 · Development 3.20 | 80 / 80 / 40 / 60 / 60 | 64 | [Paired requests](rehearsal/comparison.md) show both scopes and their sources. Jira also suggested the event pair. |
| Round 2 · Development 3.21 | 80 / 80 / 40 / 80 / 60 | 68 | [Three linked records](rehearsal/comparison.md#would-january-15-work) exposed an earlier commitment. The simulated owner withdrew January 15. Combined failures hid an owner vote. |
| Round 3 · Development 3.22 | 80 / 80 / 40 / 80 / 60 | 68 | [Combined cases](rehearsal/mvp-cases.md#combine-failures-and-correct-one-at-a-time) preserved both critical findings. Correcting the date cleared only its warning. Explicit placeholders still passed. |
| Round 4 · Development 3.24 | 80 / 80 / 40 / 80 / 60 | 68 | [Ambiguity cases](rehearsal/mvp-cases.md#test-incomplete-answers) stopped false passes. A product owner wanted to clarify demand on Story 12. The three green checks did not address that decision. |
| Round 5 · Development 3.25–3.26 | 80 / 80 / 40 / 80 / 60 | 68 | [RSVP trial](rehearsal/mvp-cases.md#would-offline-check-in-help) exposed a gap in the proposed fallback. The owner already wanted to clarify demand and questioned what timing a mock checklist would prove. |
| Round 6 · Development 3.27 | 80 / 80 / 40 / 80 / 60 | 68 | The panel distinguished assumptions, drills and counterexamples. The 58-second video shows a saved date correction. The owner had already chosen Clarify. |
| Round 7 · Development 3.28 | 80 / 80 / 40 / 80 / 60 | 68 | The guide and video now cover both examples. Both orders of Go and No-go prompt a question. The date warning remains. No new independent trial occurred. |
| Round 8 · Development 3.29–3.32 | 80 / 80 / 40 / 80 / 60 | 68 | [A public duplicate](rehearsal/comparison.md#do-two-filter-requests-mean-the-same-thing) exposed a title-only comparison. Jira now shows short requests and asks which information remains open. The local replay supplied the pair. |
| Round 9 · Development 3.33–3.35 | 80 / 80 / 40 / 80 / 60 | 68 | [Three Rovo comparisons](rehearsal/comparison.md#round-9--which-decision-belongs-to-this-story) showed that prompted Rovo also found the scheduling facts. The panel now displays the recommendation and earliest date automatically. No owner changed a real decision in this trial. |
| Round 10 · Development 3.36 | 80 / 80 / 40 / 80 / 60 | 68 | [Five controlled failures](rehearsal/graph-reliability.md) retained verified matches and decisions. Both live builds found all six timetable matches. A second viewer with restricted access still needs to check the live experience. |
| Round 11 · Development 3.37–3.38 | 80 / 80 / 40 / 80 / 60 | 68 | [Four live Jira link directions](rehearsal/jira-links.md) changed the question and reverted to possible overlap on unlink. The public replay isolated interpretation. Jira already exposed the links and we measured no change to a real decision. |
| Round 12 · Development 3.39–3.40 | 80 / 80 / 40 / 80 / 60 | 68 | [The two gates](rehearsal/failure-rates.md) had equal failures and different rates. Jira showed both denominators and asked which failures offline access could prevent. The data was fictional. |
| Round 13 · Development 3.41–3.42 | 80 / 80 / 40 / 80 / 60 | 68 | One reviewer can raise both points. Jira displayed the concern correctly. One Graph run showed an unrelated timetable No-go on the check-in request. |
| Round 14 · Development 3.43 | 80 / 80 / 40 / 80 / 60 | 68 | [Controlled replay and 18 Jira reviews](rehearsal/graph-reliability.md#what-if-the-ai-links-unrelated-work) kept the timetables off the RSVP request and retained the intended matches. No outside installation or owner decision was observed. |
| Round 15 · Development 3.44 | 80 / 80 / 40 / 80 / 60 | 68 | Jira and Graph both cited the ticket carrying the Confluence link. A controlled unlink removed the outdated warning. One live run also suggested the unrelated shuttle. |
| Round 16 · Development 3.45 | 80 / 80 / 40 / 80 / 60 | 68 | [Matched replay](rehearsal/graph-reliability.md#what-counts-as-overlap) kept weak matches out of warnings. The live runs tied at 18 expected results per build. We observed no new owner decision. |
| Round 17 · Development 3.46 | 80 / 80 / 40 / 80 / 60 | 68 | [One reworded title](rehearsal/graph-reliability.md#can-a-title-change-bring-in-the-wrong-decision) exposed an unrelated No-go twice on 3.45. On the same saved Story 3.46 dropped both references. The owner outcome remains unknown. |

### Why the score stopped moving

The release scale moves in increments of 20 per criterion, or four overall. Tracing the unlinked Story to a dated decision moved innovation up one step. Repeated fixes to that path improved reliability within the same step. A simulated launch change cannot earn the next impact level. The real owner wanted to clarify demand before opening the review, and we observed no change to that decision afterward.

Two independent reviewers also [scored the demo and product against the published criteria](rehearsal/devpost-review.md). Compare revisions within each table. Subtracting one table's result from the other would count a change in measurement as a product improvement.

### Should the MVP suggest a solution?

Keep the question beside the evidence. The organizer needs to know why check-ins failed. Offering a paper list first assumes the bottleneck is access to names. A stale list or a slow lookup could cause the same delay. A timed exercise with fictional names could compare lookup speed, but cannot show how often connectivity caused a delay. [Read the owner example](../specs/003-informational-review/spec.md#what-the-owner-decides).

There is a risk in asking questions alone. A first-time owner may understand the gap and still have no idea where to look. In the next ordinary review, ask the owner which source they would check and what finding would change their mind. If they cannot name either, try a cited investigation prompt before adding a Suggestions box. An unchanged decision with a better reason is worth recording separately from a reversal.

### What would raise the score?

1. **Engineering and design** · Give the installation link and guide to a new admin. Observe setup, correction and refresh. Repeat with a viewer unable to read the linked source. Block release if anything about that source appears.
2. **Impact and innovation** · Pair each ordinary backlog review with its usual native workflow. Capture initial and final action, supporting URL, elapsed time, and whether a colleague judged the warning useful. Include quiet cases. A mock decision is insufficient to claim saved hours.
3. **Presentation** · Verify public playback and ask a cold viewer to reproduce the decision. The private cut shows a hypothetical owner response. The refresh tooltip briefly overlaps part of the first evidence line. The complete line appears before Refresh.
