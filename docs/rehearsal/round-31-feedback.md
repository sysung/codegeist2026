# Why TicketAdvisor stayed at 86.67

**The combined score was 260 out of 300 for [three rounds](codegeist.md).** Each judge kept their design and impact marks unchanged. From round 30 to 31, innovation gained two points across the panel. Implementation and presentation each lost one.

| Judge | Round 29 | Round 30 | Round 31 | Last change |
| --- | ---: | ---: | ---: | --- |
| A · GPT-6.1 Sol | 87 | 86 | 85 | Implementation −1 |
| B · GPT-6 Astra | 86 | 86 | 87 | Innovation +1 |
| C · GPT-6.2 Sol | 87 | 88 | 88 | Innovation +1, presentation −1 |
| **Mean** | **86.67** | **86.67** | **86.67** | **0** |

The same three models reviewed each round independently. Judge A had already raised Graph indexing in round 29. No new failure accompanied the lower implementation mark. Judge C saw the same film against a newer feature set. The gap between the video and the product grew. Neither change establishes a product regression.

## What the judges actually checked

Round 31 used development 3.59 at `76c056b`. Each judge saw 17 frames from the [3.56 film in PR #4](https://github.com/sysung/codegeist2026/pull/4), six [3.57 launch captures](../release-rehearsal.md#which-edit-cleared-each-warning), six [3.59 comparison captures](../release-rehearsal.md#when-should-i-reconsider-a-comparison), source changes and replay instructions. They did not watch uninterrupted playback, install the app or observe real owners.

The original judges clarified their marks afterward. The last column below records their **later suggestions**. None guarantees a point. An unsupported deduction tells us that a judge did not justify the gap. All original scores stand.

## Judge A · 85/100

**Main concern** · We can count matches, but we still cannot say whether a reviewer reaches the right decision faster.

| Mark | What cost points | What could earn another point |
| --- | --- | --- |
| Implementation 17 | [Step 6](../submission.md#testing-instructions-field) bypasses the earlier Story if Graph misses it. No actual miss was shown. | With Graph unavailable, recover the three-record path through Jira and keep the shuttle free of the lab deadline. |
| Design 17 | The [mobile decision path](refresh/mobile.jpg) wraps inside a scrolling list. | At 390 pixels, jump from Review to the changed evidence and focus the cited source. |
| Impact 16 | The [7/8 replay](public-requests.md) measured rank among supplied candidates. It did not measure decisions or time. | Compare correct triage and elapsed time on unfamiliar requests with ordinary Jira and Confluence review. |
| Innovation 17 | **Unsupported.** The card praised source tracing and rechecks without identifying what was missing. | Show a second reviewer receiving a rationale and noticing when its source changes. |
| Presentation 18 | The shuttle segment ends before the [note recheck](notes/changed.jpg). | Replace the extra RSVP comparison with saving a reason, changing a source and reopening the comparison. |

## Judge B · 87/100

**Main concern** · An owner with a loosely written backlog and a colleague taking over next week faces a harder task than the owner in the demo.

| Mark | What cost points | What could earn another point |
| --- | --- | --- |
| Implementation 18 | [Graph search is bounded](../submission.md#teamwork-graph-bonus-write-up). The judge saw no failed retrieval to support a reliability penalty. | Demonstrate a real miss, make the coverage limit clear and show direct-source recovery. |
| Design 17 | [Review](refresh/hold-desktop.jpg) and [Evidence](refresh/hold-links.jpg) repeat the confirmation. The [12-hour limit](notes/phone.jpg) is real. Its effect on continuity was untested. | Show a reviewer returning after expiry and finding an explicitly shared rationale with a current source check. |
| Impact 17 | The [launch instructions](../judge-guide.md#replay-the-launch-review) require structured descriptions. | Show an actionable comparison on an existing informal request without rewriting it. |
| Innovation 17 | **Unsupported.** The card called similarity checks familiar without comparing a specific workflow. | Show an earlier rationale prompting another owner to revise a decision after the source changes. |
| Presentation 18 | The film omits the saved-note workflow. Stills cannot establish pacing. | Include save, reopen, source change and reconsideration in the recording. |

## Judge C · 88/100

**Main concern** · The product owner has to remember how to write a reuse plan, and a future reviewer may lose the reasoning behind it.

| Mark | What cost points | What could earn another point |
| --- | --- | --- |
| Implementation 18 | The [indirect launch path](../judge-guide.md#replay-the-launch-review) depends on Graph indexing. The judge saw no failed replay. | Reproduce the unlinked three-source path and 17-day warning in a fresh sandbox. |
| Design 17 | [Step 3](../judge-guide.md#replay-the-launch-review) requires an exact reuse line. Dense mobile evidence adds friction. | Let an owner enter the key and purpose in labeled fields and show the cited reuse result. |
| Impact 17 | The [public cases](public-requests.md) establish ranking. They leave decision accuracy open. | Give fresh reviewers mixed cases and compare correct hold and reuse calls with Jira alone. |
| Innovation 18 | **Unsupported.** A short note lifetime limits persistence. The judge did not establish why that reduced novelty. | Demonstrate a second reviewer checking an explicitly shared rationale after its source changes beyond the private note window. |
| Presentation 18 | The note recheck appears only in [later screenshots](notes/changed.jpg). | Film the entire recheck in one captioned sequence. |

## What to do with this feedback

1. **Open · Update the demo.** All three identified the same omission. Show the changed title, the original reason and the revised choice in sequence.
2. **Untested · Compare decisions.** Start with an informal request as written. Use cases where one deadline applies and another does not. Record whether reviewers choose the right hold or reuse action before measuring time. Title rank cannot answer that question. A real customer study is optional for this hackathon.
3. **Untested · Check the handoff.** Show a second reviewer why a decision changed. Keep private notes private. Check whether the reviewer still gets the right answer when nothing relevant changes.

Track the production installation and public video links on the [submission checklist](../submission.md). The judges treated them as release gaps separately from the product marks.
