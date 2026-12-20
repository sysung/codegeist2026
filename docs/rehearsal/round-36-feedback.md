# Round 36 · Can a reader check each claim?

Three independent model judges rated development 3.66 at [78eb966](https://github.com/sysung/codegeist2026/commit/78eb966780f78764f5de3f59df1064e2ec64130b). Their **average was 7.33/10**. This starts a new [internal rubric](judge-brief.md). Earlier Codegeist practice scores measured different things.

Each judge read the same [seven Jira observations and two screenshots](informational-review.md), then the panel, question, source and Graph code. The launch still shows 3.65. The guest still shows 3.66. The judges had no live session or new film.

| Judge | Story | Coherence | Evidence | Language | Agency | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 1 | 1 | 1 | 2 | 2 | 7/10 |
| B | 2 | 1 | 1 | 2 | 2 | 8/10 |
| C | 1 | 1 | 1 | 2 | 2 | 7/10 |

## What each judge found wrong

- **A** found “The requests may overlap” interchangeable across unrelated tickets. State the specific requirements, preserve which owner recorded No-go and anchor the guest-list quote to its section.
- **B** found the right page but the wrong passage. Reserving a seat tells the reader nothing about failed admission. Prefer a sentence about cancellations and distinguish a possible cause from a measured failure rate. Follow one link out and back in the current build.
- **C** wanted a denominator. Ask how many attempts failed out of the total during outages. Keep the shared goal and the different requirements visible. A page-level link still leaves the reader looking for the right section.

All three credited the plain launch question, the two green controls and the separation between an incomplete review and a clear one. All three flagged the registration quote and the missing current-build navigation proof. B credited the specificity of the examples. A and C also penalized the generic fallback in source.

## What we kept

Two competing designs converged on a question with a short explanation. We took the second design's limited state and the first design's shared question identity and source attribution. A generated recommendation would give the app a decision the owner needs to make.

A separate reviewer and the maintainer independently ranked all three critiques. We used B’s passage check, C’s denominator and A’s attribution check. All three product scores count equally. There were no dropouts.

[Follow-up evidence and remaining limits](informational-review.md#follow-up-in-development)
