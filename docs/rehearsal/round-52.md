# Round 52 · Inspect evidence without leaving Jira

**8.33/10** on [development 3.86](https://github.com/sysung/codegeist2026/commit/e10d2295a9ada5bbedd7019df919d84334c5194a), up from [8.00 on 3.85](round-51.md). Three independent judges applied the [same five criteria](judge-brief.md). Each column is worth two points.

| Judge | Story | Coherence | Evidence | Language | Agency | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 2 | 1 | 1 | 2 | 2 | **8** |
| B | 2 | 2 | 1 | 2 | 2 | **9** |
| C | 2 | 1 | 1 | 2 | 2 | **8** |

## What still got in the way

- **A** found a CSV export and a requirement to omit card numbers. The panel said “That limit could exclude what the other asks for.” The export can omit that column.
- **B** saw the launch question explain a 17-day discrepancy and the registrar’s decision. The external Confluence address opened the whole page. B wanted to see the owner reach the cited line and get back.
- **C** reproduced the same misleading conflict as A with two exclusions. A refund summary can omit customer names and street addresses together.

All three gave evidence one point. The judges had source, six current screenshots and signed-in replay notes. They exercised unrelated Stories locally. They did not operate the browser. Opening the recorded addresses and returning to the same expanded question established the destination and return path. It left title activation and automatic positioning unresolved.

## What changed after the vote

The owner clicked **Revisit gatherings while deciding whether to attend** on RULETRACE-7 and confirmed the shortlist opened and the same question was there on return. This observation came after the judges scored the build.

In the next revision the panel distinguishes two conditions from opposing instructions. It also uses fixed field labels to direct supporting browsers to the relevant text while preserving verified section links. The chevron keeps the evidence readable in Jira when a field is hidden.

## Feedback selection

The independent reader and maintainer both chose C’s report because its example isolates the effect of two exclusions. Their report ratings for accuracy, traceability, rubric coverage and actionability were respectively **8/6/8** and **8/7/8** for A/B/C. These ratings do not affect the product score.

We kept A’s format example and B’s distinction between missing proof and a broken link. We rejected the assumption that any restrictive word implies a conflict. All three judges completed the round.
