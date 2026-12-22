# TicketAdvisor judge rehearsal

[**Additional round 51 · 3.85**](round-51.md) · 8, 9 and 7 out of 10. The mean fell to **8.00/10**. All three judges wanted to see the exact source and the return to the question.

**Original series · round 50 of 50** · Judges scored development 3.80 **9, 9 and 8 out of 10**. The mean was **8.67/10**. All three wanted signed-in browser evidence. Development 3.81 fixes the missed contradiction and labels links that open a whole page. It received [local checks](panel-replay.md) only. The unanimous 10/10 target remains unmet.

Three independent model judges score each build out of ten. Each judge explains the deductions. The [internal UI rubric](judge-brief.md) focuses on how the owner reads and verifies a question. See the [official Codegeist criteria](https://codegeist2026.devpost.com/#judging-criteria) and [submission checklist](../submission.md) separately.

| Round and build | A | B | C | Mean /10 | What changed |
| --- | ---: | ---: | ---: | ---: | --- |
| [36 · 3.66](round-36-feedback.md) | 7 | 8 | 7 | 7.33 | Replaced the checklist with linked questions across seven Jira Stories. |
| [37 · 3.67](round-37-feedback.md) | 7 | 8 | 8 | 7.67 | Matched the cancellation passage and compared different export requirements. |
| [38 · 3.68](round-38-feedback.md) | 7 | 9 | 7 | 7.67 | Added the launch condition and explained what shared work would need to cover. |
| [39 · 3.69](owner-feedback.md#round-39--80010) | 7 | 9 | 8 | 8.00 | Kept decision passages and question order together. |
| [40 · 3.70](owner-feedback.md#round-40--80010) | 8 | 9 | 7 | 8.00 | Named the edited field and preserved copied section links. |
| [41 · 3.71](owner-feedback.md#round-41--83310) | 8 | 9 | 8 | 8.33 | Put the changed requirement ahead of the rename. |
| [42 · 3.72](owner-feedback.md#round-42--80010) | 8 | 9 | 7 | 8.00 | Preserved access differences and the direction of new dependencies. |
| [43 · 3.73](owner-feedback.md#round-43--83310) | 8 | 9 | 8 | 8.33 | Explained wider access and kept pilot counts neutral. |
| [44 · 3.74](owner-feedback.md#round-44--83310) | 8 | 9 | 8 | 8.33 | Kept the access and dependency questions separate. |
| [45 · 3.75](owner-feedback.md#round-45--83310) | 8 | 9 | 8 | 8.33 | Located the Jira field and compared reuse with the pilot target. |
| [46 · 3.76](owner-feedback.md#round-46--80010) | 7 | 9 | 8 | 8.00 | Asked whether differently named information overlaps. |
| [47 · 3.77](owner-feedback.md#round-47--80010) | 8 | 9 | 7 | 8.00 | A reordered requirement escaped review. A weak match looked like an access problem. |
| [48 · 3.78](owner-feedback.md#round-48--80010) | 7 | 9 | 8 | 8.00 | A placeholder hid a separate conflict on the same Story. |
| [49 · 3.79](owner-feedback.md#round-49--76710) | 7 | 9 | 7 | 7.67 | A missing field and a contracted prohibition could each yield green. |
| [50 · 3.80](owner-feedback.md#round-50--86710) | 9 | 9 | 8 | 8.67 | The mixed Graph and Jira replay worked locally. Browser proof and a same-paragraph contradiction cost points. |
| [51 · 3.85](round-51.md) | 8 | 9 | 7 | 8.00 | Signed-in Jira showed Dismiss and Undo. Missing acceptance criteria could still produce green. |

Rounds 39 through 50 used [local Forge interactions](panel-replay.md) after the seven earlier Jira checks. The [owner walkthrough](owner-recording.md) shows how to check the source and return in the host. A model score cannot establish whether the owner made a better decision.

## How to score each new round

Count each three-judge evaluation as one round. The rubric changed at round 36. Keep the original cap of 50.

1. Give three independent blind judges the [current brief and rubric](judge-brief.md), the same commit, live examples when provided, footage or frames, replay instructions and evidence. Keep historical scores, peer feedback and target scores hidden until all three finish. Do not send this page's historical reports to judges.
2. Each judge scores the five criteria below with 0, 1 or 2 and sums them into one **total /10**. Each independently criticizes the exact words or interaction, cites evidence, explains the consequence and gives a concrete improvement. Distinguish observed problems, missing proof and judgment. Ask the same judge to explain unsupported deductions.
3. In chat and the round report, show one row per judge with their **total /10**, exact-word criticism and suggested improvement. Link each judge's five marks and evidence. Add the three totals and divide by three for the **average /10**, displayed to two decimal places. Keep all scores, including outliers. Report an incomplete panel if a judge is missing; do not publish a three-judge average.
4. Review the rubric across all features. Use live examples when provided and record access limits. Include an unrelated-ticket transfer check and verify navigation from the exact finding to its supporting source location and back. Screenshots or link presence alone cannot establish working navigation.
5. Compare prior requests with new evidence as **resolved**, **open** or **untested**. Compare score changes only within this /10 rubric. Explain changed evidence and flag variation on identical evidence without calling it a product regression. Use Arena to choose one improvement and its observable check before building. The feedback reviewer has no vote.

| Internal UI criterion | What the reviewer checks |
| --- | --- |
| Story specificity | Does the explanation use this Story's actual requirements and details, and fail the copy-to-an-unrelated-ticket test? |
| Coherence and consequence | Does it explain why this finding or difference matters to the owner's decision? |
| Verifiable evidence | Do descriptive links connect the exact finding and supporting source location in both directions, with context preserved? |
| Plain human language | Are explanations complete, natural sentences without AI filler, vague claims or unexplained fragments? |
| User agency and concision | Is the wording neutral, with the owner deciding, a simple green state when clear, no generic passed-check lists and partial coverage distinguished from complete coverage? |

For each criterion, **0** means absent, wrong or unsupported; **1** means partial or a material evidence gap; **2** means fully demonstrated. The [judge brief](judge-brief.md) defines the inspection and reporting requirements.

## Historical Codegeist practice scores: rounds 1–35

The reports below retain their original rubrics, marks and wording. From round 27, judges used five Codegeist categories worth 20 points each: Implementation, Design, Potential impact, Innovation and Presentation. These historical **/100** totals are not comparable with the new internal **/10** totals. Do not convert, rescale or combine them, or report a score change between rounds 35 and 36. The [earlier release rehearsal](../judging.md) remains a separate historical reference.

## Round 35 · Ready for the owner's recording

**85/100** · Development 3.64 at `19772ac`. Stop here for the [owner walkthrough](owner-recording.md). We used 35 of 50 rounds. Another score on the same scripted evidence cannot show how the owner actually uses the panel.

| Criterion | A | B | C | Mean |
| --- | ---: | ---: | ---: | ---: |
| Implementation | 17 | 18 | 17 | 17.33 |
| Design | 17 | 18 | 17 | 17.33 |
| Potential impact | 17 | 18 | 17 | 17.33 |
| Innovation | 17 | 17 | 17 | 17.00 |
| Presentation | 16 | 16 | 16 | 16.00 |
| **Total** | **84** | **87** | **84** | **85.00** |

| Judge | Main criticism | What to show |
| --- | --- | --- |
| A · 84 (−2) | The earlier film skips the remaining owner hold. | Refresh immediately after the page change. |
| B · 87 (−1) | The video misses the requirement change and the scope decision. | Explain which requirement prior work covers, if any. |
| C · 84 (+2) | The shuttle answer was scripted. | Watch an owner use the two ticket links and form their own view. |

[All 15 marks](round-35-feedback.md) · Innovation gained one point across three judges. Presentation lost two on the same film. This is scoring variation. The [phone fix](recheck/open.jpg) moved the action above Jira's floating assistant but left some lower text behind it.

**Arena synthesis** · The reviewer and maintainer chose A's layout within the changed pair. We adopted B’s check before scrolling and kept the existing order across pairs. This preserves higher priority findings. A later pair may require scrolling. For feedback, both preferred B’s recording plan, A’s separate room check and C’s unscripted comparison. Three votes counted. All judges returned.

## Round 34 · What changed since my last comparison?

**85.33/100** · Development 3.63 at `5368d14`. A and B valued the specific recheck. C gave the scripted result less weight. The film did not change, so the lower presentation mark reflects judge variation.

| Criterion | A | B | C | Mean |
| --- | ---: | ---: | ---: | ---: |
| Implementation | 17 | 18 | 17 | 17.33 |
| Design | 17 | 18 | 17 | 17.33 |
| Potential impact | 18 | 18 | 16 | 17.33 |
| Innovation | 17 | 17 | 16 | 16.67 |
| Presentation | 17 | 17 | 16 | 16.67 |
| **Total** | **86** | **88** | **82** | **85.33** |

| Judge | Main criticism | What to show |
| --- | --- | --- |
| A · 86 (+2) | One launch confirmation can mask the loss of a stricter page. | Reopen after removing just the stricter page. |
| B · 88 (+3) | The filmed demo ends before the requirement changes. | Explain why sign-in might be shared but stop lookup remains separate. |
| C · 82 (−3) | The two approvals still look like one edit. | Refresh after Confluence confirms the rooms while No-go remains. |

[All 15 marks](round-34-feedback.md) · [Jira rehearsal](owner-recording.md) · All three identified an obstruction at phone width.

**Arena synthesis** · Both designers favored rule fingerprints over retained passages. The maintainer and reviewer chose A’s check for two readable values and B’s question about the owner’s earlier choice. Older notes and ambiguous labels retain a general cue. Hosted Jira verified the visibility change and saved choice. The separate acceptance field was checked locally.

## Round 33 · What if the decision disappears?

**84.67/100** · Three independent AI judges reviewed development 3.62 at `1495584`, including five [new Jira captures](../release-rehearsal.md#what-if-the-launch-decision-disappears). The combined score moved from 255 to 254 out of 300. Design gained one point and innovation lost two. No judge identified a new product regression. The two lower innovation scores reflect how persuasive the demonstration was relative to the Rovo comparison.

| Criterion | A | B | C | Mean |
| --- | ---: | ---: | ---: | ---: |
| Implementation | 17 | 17 | 17 | 17.00 |
| Design | 17 | 18 | 17 | 17.33 |
| Potential impact | 17 | 17 | 18 | 17.33 |
| Innovation | 16 | 16 | 16 | 16.00 |
| Presentation | 17 | 17 | 17 | 17.00 |
| **Total** | **84** | **85** | **85** | **84.67** |

| Judge | Main criticism | What would change their mind |
| --- | --- | --- |
| A · 84 (+3) | A surviving green confirmation can obscure a silently removed second decision. | Reopen with two decisions reduced to one and show the uncertainty. |
| B · 85 (−3) | The request-key example supplied its own matches. | Find the earlier request in Jira among distractions and record the owner’s decision. |
| C · 85 (−1) | We showed conflict, loss and recovery. We have yet to show a confirmed launch losing its support. | Film green, unverified and green again while the owner’s Go stays fixed. |

[All 15 marks and follow-up evidence](round-33-feedback.md) · The [two-page local replay](graph-reliability.md#when-graph-or-confluence-becomes-unavailable) confirmed A’s concern after scoring. B and C both requested a separate Refresh after the Confluence edit.

**Arena synthesis** · Use B’s current-source check and A’s narrow date and applicability rules. The design reviewer scored them 22 and 17 out of 25. Persisting page history would introduce expiry and access decisions. The chosen approach keeps the specific warning when the only applicable decision disappears, with no additional storage.

**Next evidence** · The feedback reviewer chose C’s controlled replay, A’s two-page case and B’s request-key decision. All three judges asked to see the owner inspect the earlier request and explain what remains in scope. No judge dropped out. The feedback reviewer has no product vote.

## Round 32 · Do similar tickets cover the same detail?

**85.00/100** · Down 1.67 from round 31. Three independent AI judges examined revision `b013a9a`, development 3.61. They reviewed 17 stills from the 3.56 lab and shuttle film, 15 Jira captures spanning 3.57, 3.59 and 3.61, the public requests, instructions and source. They did not install the app, replay Jira or assess continuous playback.

| Criterion | A | B | C | Mean | Change in mean |
| --- | ---: | ---: | ---: | ---: | ---: |
| Implementation | 16 | 18 | 17 | 17.00 | −0.67 |
| Design | 16 | 18 | 17 | 17.00 | 0 |
| Potential impact | 17 | 17 | 18 | 17.33 | +0.67 |
| Innovation | 16 | 17 | 17 | 16.67 | −0.67 |
| Presentation | 16 | 18 | 17 | 17.00 | −1.00 |
| **Total** | **81** | **88** | **86** | **85.00** | **−1.67** |

| Judge | Main criticism | What would change their mind |
| --- | --- | --- |
| A · 81 (−4) | The coverage icon cannot tell the owner which launch evidence is missing. | Show the unresolved check and next action on a phone, then recover the source. |
| B · 88 (+1) | The public example ends with a question. The note hides its lifetime after saving. | Inspect the search request, record what is still unknown and show the expiry on return. |
| C · 86 (−2) | Reopening a review can lose the explanation for a missing decision. The film combines two edits. | Reopen with the decision missing, then recover it. Show the page update while the owner still says No-go. |

[All 15 marks, evidence and suggested checks](round-32-feedback.md) · The same film earned three fewer points across the panel. We count that as scoring variation. The implementation concern revealed an existing gap, which we reproduced locally after scoring. The panel did not retain a stale green confirmation.

**Arena synthesis** · Both designs kept short descriptions intact. We chose A’s removal of unused raw citation passages and B’s rule to withhold an entire unsafe or incomplete quote. The design reviewer ranked them 21 and 19 out of 25. Longer requests exposed a separate need. We checked distinctive phrases without changing rank or sending more text to AI. [Live comparison](../release-rehearsal.md#can-the-same-timetable-serve-both-groups)

**Next check** · Show an unresolved launch question after the decision disappears, on a second Refresh and after reopening. Give the owner a way to check it without revealing any inaccessible source. A restored decision should bring back its actual constraint. The feedback reviewer chose C, with A’s phone check and B’s decision example. All three judges finished. Only their product marks count.

## Round 31 · Would you still make the same call?

**86.67/100** · Development 3.59 at `76c056b`. Each judge independently examined 17 stills from the 3.56 film, six launch screenshots from 3.57 and six [comparison screenshots from 3.59](../release-rehearsal.md#when-should-i-reconsider-a-comparison), plus code and replay instructions. They did not install the app.

| Criterion | A | B | C | Mean |
| --- | ---: | ---: | ---: | ---: |
| Implementation | 17 | 18 | 18 | 17.67 |
| Design | 17 | 17 | 17 | 17.00 |
| Potential impact | 16 | 17 | 17 | 16.67 |
| Innovation | 17 | 17 | 18 | 17.33 |
| Presentation | 18 | 18 | 18 | 18.00 |
| **Total** | **85** | **87** | **88** | **86.67** |

### What each judge found wrong

| Judge | Main concern | What would change their mind |
| --- | --- | --- |
| A · 85 | Ranking seven of eight reference titles first tells us little about an owner’s decision. Mobile Evidence takes scrolling. | Compare correct triage and time on unfamiliar requests. Jump straight to the changed source on a phone. |
| B · 87 | The demo uses carefully labeled Stories. It leaves open how a colleague would recover the reason for a decision. | Try an ordinary backlog request without rewriting it. Show a second owner reconsidering the earlier call. |
| C · 88 | The reuse line requires exact syntax. A 12-hour note can expire between planning sessions. | Show an owner recording reuse without memorizing field syntax, then a later source change reaching the next reviewer. |

[All 15 marks, evidence and next-point checks](round-31-feedback.md) · All three judges found the video missing the note workflow. All three also acknowledged that their original innovation comments left the exact deductions unsupported. We kept the original scores.

**What changed** · Innovation gained two points across three judges. An earlier reason can resurface beside a changed ticket. Implementation and presentation lost one point each. The unlinked path still depends on Graph indexing and the film predates the private notes. Impact held steady. No one measured time savings with product owners.

**Arena synthesis** · Both designs kept notes private. The cross-review preferred A’s pair-specific examples and fingerprints 23/25 to 21/25. We added B’s separate storage and Graph support. We read notes only for currently visible comparisons, which avoids loading hidden pairs. All three judges finished. The feedback reviewer favored B’s focus on the next owner, with C’s dated sources and A’s paired comparison.

**Next experiment** · Start with an existing informal request. Can an owner use its citations to distinguish a genuine hold from reusable work without rewriting the request? Change one source and check whether the owner sees why the decision needs review. Keep private notes private.

## Round 30 · Which edit cleared each warning?

**86.67/100** · Development 3.57 at `bef4942`. Three independent AI judges reviewed the same 17 frames of the 3.56 film, then six [3.57 screenshots](../release-rehearsal.md#which-edit-cleared-each-warning), code and replay instructions. They did not install the app or time a live review.

| Criterion | A | B | C | Mean |
| --- | ---: | ---: | ---: | ---: |
| Implementation | 18 | 18 | 18 | 18.00 |
| Design | 17 | 17 | 17 | 17.00 |
| Potential impact | 16 | 17 | 17 | 16.67 |
| Innovation | 17 | 16 | 17 | 16.67 |
| Presentation | 18 | 18 | 19 | 18.33 |
| **Total** | **86** | **86** | **88** | **86.67** |

**Why the score held** · The replay showed that confirming rooms leaves No-go intact, and that withdrawing confirmation reopens a warning. The film still combines the final two edits. The extra explanation repeats some evidence, and we have no comparison of owner decisions with ordinary Jira search.

**Arena synthesis** · The cross-review favored B’s inline explanation 22/25 to 18/25. We paired it with A’s Story summary and page-specific comparison. An unchanged Refresh clears the notes. All judges finished and all scores counted. The feedback reviewer tied B and C at 24/25 and chose C for its smaller scope.

**Next experiment** · Let owners record why work is separate or worth reusing, as C proposed. Use B’s idea to flag a changed source behind that choice. Compare mistaken reuse and unnecessary reconsideration across changed and unchanged examples. Keep the owner in control. A’s authenticated sign-off would expand the app’s role beyond intake review.

## Round 29 · Which Story has to wait?

**86.67/100** · Development 3.56 at `489ac32`. Three independent AI judges reviewed the same 17 frames from the [combined lab and shuttle walkthrough](../submission.md#testing-instructions-field), source changes and replay instructions. They did not watch continuous playback or install the app.

| Criterion | A | B | C | Mean |
| --- | ---: | ---: | ---: | ---: |
| Implementation | 18 | 18 | 18 | 18.00 |
| Design | 17 | 17 | 17 | 17.00 |
| Potential impact | 16 | 17 | 17 | 16.67 |
| Innovation | 17 | 16 | 17 | 16.67 |
| Presentation | 19 | 18 | 18 | 18.33 |
| **Total** | **87** | **86** | **87** | **86.67** |

**What changed** · One film shows the lab going from four warnings to two to six green checks. A similar shuttle request stays clear of the lab deadline. Presentation rose 1.33 points. Impact and innovation dipped. The app stayed on the same build, and the fictional replay cannot establish time saved.

**Arena synthesis** · All three scores counted. The feedback reviewer ranked B first (24/25), then A (21) and C (20). Use B’s idea to explain what changed after Refresh, with A’s concise format and C’s distinction between a Story edit and a team decision. Keep the source links inline. Defer a guided editor and identity verification for this hackathon.

**Next check** · Can owners explain faster, with equal or better accuracy, why moving the date clears one warning while room confirmation remains open? Repeat with the shuttle to catch any false transfer of the lab deadline.

## Round 28 · Why does this date apply?

**86/100** · Development 3.56 at `25a727b`. The same three model seats independently reviewed the [lab and shuttle screenshots](../release-rehearsal.md#which-story-has-to-wait), the 3.55 demo frames and the source changes. Each seat used a fresh session.

| Criterion | A | B | C | Mean |
| --- | ---: | ---: | ---: | ---: |
| Implementation | 17 | 18 | 18 | 17.67 |
| Design | 17 | 17 | 17 | 17.00 |
| Potential impact | 17 | 18 | 17 | 17.33 |
| Innovation | 18 | 16 | 17 | 17.00 |
| Presentation | 17 | 17 | 17 | 17.00 |
| **Total** | **86** | **86** | **86** | **86.00** |

**What changed** · The launch warning now names the audience and scope, then links the route to Confluence. The shuttle example shows shared words without the lab deadline. Design and innovation each gained a point on average. Presentation lost a point because the film and screenshots came from different builds.

**Arena synthesis** · The design cross-review favored B 20/25 to 19/25. We used B’s scope explanation with A’s single line of links. Both proposals added status text. We kept the icon and reused the existing summary space. All three judges called for one recording of both cases. The feedback reviewer chose C’s comparison, B’s visible source links and A’s final Backlog check. All scores add up. No judges dropped out.

## Round 27 · Three-judge baseline

**84.67/100** · Development 3.55 at `d3f8a52`. The panel reviewed the same build as round 26 with the completed [replay instructions](../judge-guide.md#replay-the-launch-review). The panel changed, so comparing these two scores cannot establish a product regression.

| Criterion | A | B | C | Mean |
| --- | ---: | ---: | ---: | ---: |
| Implementation | 17 | 18 | 18 | 17.67 |
| Design | 16 | 16 | 16 | 16.00 |
| Potential impact | 17 | 17 | 17 | 17.00 |
| Innovation | 16 | 16 | 16 | 16.00 |
| Presentation | 18 | 18 | 18 | 18.00 |
| **Total** | **84** | **85** | **85** | **84.67** |

The panel used GPT-6.1 Sol (A), GPT-6 Astra (B) and GPT-6.2 Sol (C). All three examined nine frames from the recorded launch demo, the source change, the [sandbox record](../release-rehearsal.md#current-development-build), the [public replay](public-requests.md) and the judge and submission guides. They did not run a fresh install or watch the full video.

- **What worked** · The owner followed an unlinked Story to a decision, corrected a 17-day conflict and kept the hold until the team recorded confirmation.
- **What cost points** · The edits require exact field names. The coverage icon is easy to miss and some close-ups clip text. The public replay measures ranking among supplied titles. Live discovery can still miss a Story.
- **Next experiment** · Show the lab and shuttle reviews side by side. Ask an owner which sources TicketAdvisor checked and why the lab deadline applies to only one Story. Repeat with the direct page link and check whether they can tell when Graph missed the earlier Story.

**Arena synthesis** · The cross-review favored C’s question about what green covers. The maintainer favored B’s shuttle example for its small scope. We used C’s question with B’s example and A’s missed-Story case. A new Story picker would add UI before we know where owners need help. All three scorecards passed the arithmetic check. The mean is (84 + 85 + 85) ÷ 3.

## Earlier two-judge rounds

Scores follow the order above. Each review uses the app evidence and the supplied video or selected frames. The mean gives both reviewers equal weight.

| Build | Product owner | Software team | Mean | What drove the next change |
| --- | --- | --- | ---: | --- |
| Baseline · `4494b21` | 18/17/16/16/16 | 18/17/17/16/15 | 83 | The video switches Stories. Show the owner following the evidence and reaching a decision. Establish the problem with real requests. |
| 18 · `defac15` | 18/17/17/16/16 | 18/17/18/16/15 | 84 | [Seven of eight unseen reference titles ranked first](public-requests.md). Both reviewers still wanted the owner to check the registrar condition and explain why the corrected date alone was insufficient. |
| 19 · `e1df89d` | 19/17/18/17/19 | 18/17/17/16/18 | 88 | [One owner follows the source and saves a hold](../judge-guide.md#replay-the-launch-review). The software reviewer asked what happens if the owner changes only the date. The product reviewer wanted the demo to explain earlier that the Stories had no link. |
| 20 · `7eb86ac` | 19/18/19/18/19 | 19/17/18/17/18 | 91 | Both reviewers examined the new date-only result and the same 3.49 film. The source stayed visible. A green date check still risked suggesting clearance. Both reviewers flagged a question that treated “start time” as an action. |
| 21 · `a33fe72` | 19/19/19/18/20 | 19/19/18/17/19 | 93.5 | Reviewers inspected selected frames from the new 81-second demo. The question now asks for an outcome and a count. The next gaps are reproducing the filmed workflow and seeing it used in a real backlog outside the campus example. |
| 22 · same application | 19/19/19/18/20 | 19/19/18/17/19 | 93.5 | Judges now have [all inputs in the testing field](../submission.md#testing-instructions-field). A local replay confirmed the behavior. Neither reviewer awarded points for another rehearsal of the same example. |

## Can the owner trust a match based on a title?

Two fresh AI reviewers scored all three checkpoints in order. They used the same five questions and examined selected frames from both demos, the source changes and supplied replay records. The new pair gave 3.52 a lower starting score than the earlier panel. Compare changes within this group. A change of reviewers can change the score even when the app stays the same.

| Round | Product owner | Software team | Mean | What changed |
| --- | --- | --- | ---: | --- |
| 23 · 3.52 · `b03b97d` | 18/17/17/16/18 | 18/18/17/17/18 | 87 | The owner filled in three requirements. Refresh turned three warnings green. |
| 24 · 3.53 · development only | 17/16/15/17/18 | 16/17/16/17/18 | 83.5 | Both judges caught a misleading result. The unrelated lab page asked the shuttle owner for a launch date. |
| 25 · 3.54 · `87f6972` | 19/17/18/18/18 | 19/18/18/17/18 | 90 | The shuttle owner could inspect both requests without inheriting a deadline. The lab owner still saw the 17-day conflict. |

Impact went from 17 to 18 for both reviewers. Innovation moved from 16 to 18 for one and held at 17 for the other. The new information is the difference between the words that found a request and the evidence that makes a decision apply. Both reviewers still want to see an owner use a source to change a real backlog decision. The [public replay](public-requests.md#would-the-same-change-cover-both-requests) checks one known classification. The [sandbox replay](../release-rehearsal.md#current-development-build) shows what the owner sees. Neither measures adoption.

**Design choice** · Both proposals grouped similar titles. The cross-reviewer preferred A, 23/25 to 22/25. The maintainer scored A 22 and B 21. We kept A’s compact question and keyboard-accessible button for Evidence, plus B’s source-specific history and validation of repeated fields. We kept search order and left out confidence scores. The first live run caught the unrelated deadline. We then required an explicit link or matching audience, scope and outcome before following another ticket to Confluence.

## Can the owner resolve a launch conflict?

Two new AI reviewers inspected selected frames of the [launch demo](../judge-guide.md#replay-the-launch-review), the code change and the public title replay. They scored the recorded workflow before the updated instructions were complete. The reviewers and evidence changed since round 25, so the scores cannot establish a trend.

| Round | Product owner | Software team | Mean |
| --- | --- | --- | ---: |
| 26 · 3.55 · `00335f4` | 18/17/18/17/18 | 18/17/17/16/18 | 87 |

Both reviewers could follow the two Refresh actions and see who decided. They flagged the small coverage indicator and the limits of one structured example. The public replay tests ranking among supplied candidates. A live test with differently phrased requests would tell us more about discovery.

**Design choice** · The independent reviewer scored A 23/25 and B 24/25. The maintainer scored them 22 and 24. B kept unrelated warnings visible and tied the confirmation to the readable decision. We used A’s two-stage walkthrough so the viewer sees why changing the date leaves a question open. The app reads the page revision directly.

## Earlier feedback

### What changed in round 18?

The two candidate implementations each retained only two development references. A cross-review preferred A 19/25 over B 18/25. The maintainer scored both 16. The final version keeps A’s ordering, uses B’s validated fields and avoids throwing out long references solely for their length. We saw a gain on a separate set of eight public requests. The comparison measures title ranking inside supplied results. It provides no estimate of team adoption.

### Why keep the owner's reason in the finding?

A product owner can move a launch date to satisfy one rule and still need confirmation from someone else. A separate Suggestions box would put another recommendation beside the owner's own call. Instead, Review quotes the saved condition and asks whether it has been met. Evidence gives the same question and a link back to the Story.

The round 19 cross-review scored the two implementations 21/25 and 18/25. Both repeated a contradictory test note. We kept the shorter layout, required a cited version of the current Story and limited excerpts to a single confirmation condition. Other wording keeps the generic question. This narrow wording check can miss valid reasons and cannot classify every sensitive phrase. The owner can always read the original Story.

### What happens if the owner edits the date alone?

The 3.49 review removed the conflicting date after the edit. An owner who had yet to write a hold could miss the other requirement in Review. On 3.50 we changed only the date on RULETRACE-11. Both tabs kept the accepted room condition. Evidence linked the current Story, the unlinked earlier request and the Confluence decision. We then saved an owner hold. It appeared separately. We restored the original nine lines and checked the four original warnings. RULETRACE-9 had six checks met and no warnings.

The independent reviewer preferred the version that kept the source with its observation, 20/25 to 19/25. Both versions added extra material outside the requested two groups. We kept the original checkbox layout and borrowed the other version's strictest-date-first order. Nine local comparisons covered early, equal and later dates, two applicable decisions, a mixed pair, supersession, duplicate wording, missing sources and an owner hold.

### How can a useful question go wrong?

In the date-only rehearsal, 3.50 asked about attempts to “start time in airplane mode”. It had treated the second item in “room and start time” as an action. The two proposals scored 19/25 and 22/25 in the cross-review. One still misread “Sign In and Sign Out” as an attempted sign-out. The other recognized one very specific check-in phrase.

Development 3.51 uses the short saved outcome and asks for failed attempts out of the total. Longer or unsuitable wording gets a general count question. The date check also stays yellow and points to the accepted decision. A matching date alone cannot verify the other conditions. [See the live replay results](../release-rehearsal.md#current-development-build).

### Can a judge reproduce the demo without this repository?

The two draft walkthroughs scored 22/25 and 23/25. The final version combines numbered steps with an explicit fallback and supplies both complete Descriptions. The judge can paste each independently without copying a page link into the wrong Story. The installation step requires an [Atlassian organization admin](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/#teamwork-graph-api).

We passed the four text blocks through the application locally. With simulated Jira, Confluence and Graph responses and an empty model selection, the field comparison preserved all three citations. The 17-day warning changed to a timing advisory. The owner hold appeared only after the second edit. This exercise checks the supplied text. It cannot verify installation or Graph indexing on a judge's site.

**Why the score held** · A second rehearsal cannot establish real-world impact. Both reviewers recommended keeping the feature set stable. An independent installation and an ordinary backlog decision would give us new evidence. A generated Suggestions box would address neither gap.
