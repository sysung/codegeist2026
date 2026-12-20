# Code review · TicketAdvisor 3.85

## Intent

Give the owner one short question, its consequence and readable sources. Dismiss and Undo affect only that viewer and the evidence they saw. A missing answer, an inaccessible source and a complete review with no concerns must look different.

## Reviewers

Two independent reviewers checked standards and requirements across the [original 100 commits](https://github.com/sysung/codegeist2026/compare/d673f1e30456d98e652e8d73a62b265cfd0aeb73...ee58da5beae43bb25c9dc8887e386595e2d4980d). Two adversarial reviewers independently checked correctness and failure paths. The working tree was clean at the start. The [three product scores](round-51.md) are a separate assessment.

## Standards

The [constitution](../../.specify/memory/constitution.md) requires a source, field or passage and revision for each finding. It also requires distinguishing prior automatic work from the current viewer’s assessment.

| Documented requirement | What happened in 3.85 |
| --- | --- |
| Evidence and honest uncertainty, line 9 | The panel skipped a validation warning when the acceptance field was absent. With complete search coverage, the panel could show **All good**. |
| Evidence and honest uncertainty, line 9 | SourceLinks omitted revisions. The guide citation and some prior decisions lost them before rendering. |
| Evidence and honest uncertainty, line 9 | A normalized multiline Jira criterion could be attributed to Description when its whitespace differed from the custom field. |
| Access and freshness, line 13 | The resolver discarded the automatic review status before sending the current review to the panel. |

Four engineering judgments accompanied these findings.

- **Duplicated code.** The panel and advisor both calculated the date difference. The panel now uses the advisor’s day count.
- **Data clumps.** Standard and Graph comparisons depend on the same ordered audience, scope and outcome values. An ordering change in only one place could change matching.
- **Speculative generality.** The viewer review supports running without the enhancement function even though the deployed resolver supplies it.
- **Divergent change.** Story intake, reuse and launch decisions share one large function. A change to any of these concerns touches the same module.

## Spec

The reviewers applied [Spec 005](../../specs/005-simplify-warnings/spec.md) and the continuing evidence rules of [004](../../specs/004-evidence-review/spec.md) and [003](../../specs/003-informational-review/spec.md). They found five problems and no new feature outside scope.

| Requirement | What happened in 3.85 |
| --- | --- |
| 005 FR-006, “Show green only after a complete review finds no concerns.” 003 line 99, “Ask about the benefit when it is missing.” | The panel dropped absent criteria and partial first-person requests when the missing field had no heading. |
| 005 FR-006, “up to 12 hours” | An open panel could keep hiding a question after expiry until the owner refreshed. |
| 005 line 33, “A failed save reports the problem and leaves a way to retry.” | A failed Undo could replace Undo with Dismiss even though the dismissal was still saved. |
| 004 line 29, “keep supported questions and withhold green.” 003 IR18, “Retain independent findings and signal limited coverage.” | Losing one linked page during comparison could discard the whole review. |
| 003 IR17, “decision owner” and IR30, “Show the audience and scope shared by the Story and the accepted decision” | The owner could see the date difference without the decision owner and matched audience. |

## Agreement map

Both adversarial reviewers identified the missing guide revision. A changed guide could leave a question hidden. One also traced prior citations, the missing acceptance question, the access comparison, failed Undo and indistinguishable section links. The second reviewer found no additional issue.

## Act on

[First correction](https://github.com/sysung/codegeist2026/commit/91c3e03cf78a61ef7e61dad78f0c4d9ebf4b099d)

- Keep questions about missing criteria and benefits visible. Explain why combining work for different audiences matters.
- Reread saved dismissal state after a failed write. Retry through Refresh if storage cannot be read. Recheck evidence when the first dismissal expires.
- Carry revisions into tooltips and dismissal identity. Label distinct Confluence headings. Show the automatic review status on Refresh and the verified decision context on the source.
- Keep different access rules distinct. Seeing your own marks and seeing the whole class’s records are different permissions.
- Recheck Jira inputs and Confluence passages after comparison. Omit unavailable pages, retain independent findings and withhold green when coverage is incomplete.

[Second correction](https://github.com/sysung/codegeist2026/commit/80fcb72bccfcc01a9b866774025392fd06aa1e66)

A follow-up reviewer reproduced four more errors. Free-form requests could still get green. A named audience could be asked for again. A prose acceptance example could be called absent. A long Confluence scope could be replaced by the Jira title. The panel now asks about the unresolved part, acknowledges what it could not identify and quotes scope only from the decision.

## Consider

Consolidate the comparison fields and separate launch review from Story intake when those rules next change. Check the callers before removing the optional viewer path. These are maintenance choices.

## Noted

The current automated suite exercises older paths, including deployment preparation. It gives little direct coverage of the panel. The signed-in 3.85 walkthrough did not exercise restricted users, service failures or green. The follow-up commits have local verification only.

## Dismissed

A scripted click failing to open a tab does not establish a broken physical link. Opening the expected addresses directly also cannot establish the click and return path. That remains a manual check.

## Verification

| Local observation | Result |
| --- | --- |
| Invoice with missing criteria, “TBD”, a valid example or an unreadable field | The first two ask the same question. The complete Story can go green. An unreadable field limits coverage. |
| Plain description with a valid acceptance field | The panel asks who benefits. An explicit audience is retained when the task is unclear. |
| Same guide passage, revisions 3 and 4 | The dismissal keys differ. |
| January 15 proposal and January 18 decision | The question reports three days. The source keeps the decision’s long scope, audience and owner. |
| Failed Undo, storage unavailable and expiry | Local storage and renderer exercises showed recovery, focus fallback and a scheduled refresh. |
| Build, existing test suite and Forge lint | The bundle built, all 10 tests passed and the linter reported no issues with the development manifest. |

Both reviewers found no further reproducible errors in the last correction. One replayed the four cases through the production functions, including blank descriptions with long or unresolved acceptance criteria. The other inspected the code and its callers.

**3.85 totals** · Standards had four documented findings and four judgment calls. The biggest risk was false green. Spec had five findings. The biggest risk was hiding a missing acceptance or benefit question.
