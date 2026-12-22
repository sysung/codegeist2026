# Round 51 · TicketAdvisor 3.85

**8.00/10** across three independent model judges. [Round 50](owner-feedback.md#round-50--86710) averaged **8.67** on 3.80. The live Jira evidence answered the layout and Undo questions. All three judges still gave evidence **1/2**.

In [the bookmark Story](panel-replay.md), the owner sees **Should bookmarked events appear on the shortlist?** The next sentence explains how a student could miss an event saved on a separate list. Both Story titles fit beside Dismiss on desktop. The button moves below them on a narrow screen. The panel used 32 fewer pixels of height at desktop width.

## Where the points went

| Judge | Story | Coherence | Evidence | Language | Agency | 3.85 | 3.80 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 2 | 2 | 1 | 2 | 1 | **8** | 9 |
| B | 2 | 2 | 1 | 2 | 2 | **9** | 9 |
| C | 2 | 1 | 1 | 2 | 1 | **7** | 8 |

- **A** changed just one field in an invoice Story. Writing “TBD” raised a question. Omitting the criteria entirely could show **All good**. A product owner could schedule work with no way to check delivery.
- **B** saw an unrelated launch question explain a three-day difference and the finance approval it depended on. To earn the last point, follow the source to the exact supporting passage and return to the same question.
- **C** found that “Field staff” versus “Payroll staff” left the owner to infer why the difference mattered. Would one export cover both audiences? A refund Story repeated A’s failure. A failed Undo could also show a question that remained dismissed in storage.

**Why the mean fell.** The two lost points came from agency and coherence. Story specificity and language stayed at full marks. These judges used different transfer cases from round 50, so the change in score cannot isolate the effect of the layout.

## What the judges could verify

All three used [the same rubric](judge-brief.md), [3.85 source](https://github.com/sysung/codegeist2026/tree/ee58da5beae43bb25c9dc8887e386595e2d4980d), Spec 005, the signed-in replay notes and desktop, dismissed and narrow captures. They exercised unrelated Stories locally and scored independently. They had no live session. The [PR video](https://github.com/sysung/codegeist2026/pull/4) was recorded after scoring.

The Jira links target whole Stories. Opening the addresses directly loaded the right records. Scripted clicks did not open a tab. A physical click, a Confluence heading and the return trip remain unverified. The video shows Dismiss → Refresh → Undo on RULETRACE-7. It speeds up waits and leaves both source links visible at the end.

## Which feedback drove the patch

Two readers ranked the reports for accuracy, traceability, coverage and priority, each worth two points. The independent reader gave A/B/C **8/6/8** and the maintainer gave **8/7/8**. These ratings select feedback and carry no product votes.

A’s controlled comparison gave the clearest first fix. B separated a missing observation from a link defect. C supplied the failed Undo and the export example. See [code review and verification](review-385.md) for the follow-up. The scores above apply only to 3.85.
