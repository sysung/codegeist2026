# Round 38 · What should the owner check in Jira?

**7.67/10** for development 3.68 at [3158279](https://github.com/sysung/codegeist2026/commit/3158279a57103b4dbef5535cf69962b14b0fd7bb). We paused at 38 of 50 rounds for the [owner walkthrough](owner-recording.md). The next useful evidence is a person following the source links in the current build.

Three independent model judges read the [same seven Jira observations, two earlier screenshots and follow-up replays](informational-review.md), then the same source. They did not use the live app. Each gave five marks from zero to two. The mean is the sum of the three totals divided by three. These are internal reviews of the information presented to the reader. They do not measure actual time saved or predict a Codegeist result.

| Judge | Story | Coherence | Evidence | Language | Agency | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 1 | 1 | 1 | 2 | 2 | 7/10 |
| B | 2 | 2 | 1 | 2 | 2 | 9/10 |
| C | 1 | 1 | 1 | 2 | 2 | 7/10 |

## What each judge found wrong

- **A** found “two people could test different results” interchangeable between a shuttle and an invoice. Name the outcome to test. If one export allows only account totals, explain why adding invoice details could violate that constraint.
- **B** credited the separate registrar and finance conditions and the combined export requirements. The launch source still opens a whole page. Check where the reader lands and whether the return link brings back the same question.
- **C** wanted the comparison to ask whether both outputs are compatible when one says “only”. C also flagged “What result would count as success?” in the older screenshot. That fallback still exists, although the live 3.66 room example already asked how many students needed to find the room offline.

All three credited natural language and owner control. All three withheld one evidence point. A source title, excerpt and code path do not establish how a live link scrolls.

## Why the average stayed flat

Compared with [round 37](round-37-feedback.md), B gave one more point for explaining a shared change. C gave one fewer for specificity. A's total stayed the same. The judges agreed the launch question now distinguishes identical dates in unrelated projects. They disagreed about whether two original quotes were sufficient when an explicit restriction made combining them risky.

## What to record

1. On the check-in Story, follow **View evidence** to the cancellation quote. Open **Who sees a guest list?**. Say whether you landed on the right paragraph.
2. On the launch proposal, follow the date question to the proposal, earlier ticket and room decision. The launch citation opens the decision page. The relevant words should be visible in Evidence before leaving Jira.
3. Choose **Back to question**. Save a comparison, refresh, and check that the same pair retains its reason. Capture any point where you had to search for your place.

The latest screenshot evidence predates this build. Teamwork Graph, scrolling to the heading, the return path and note persistence after Refresh still need a current live replay.

The maintainer and feedback reviewer independently ranked B first for its concrete navigation check. We kept C’s restricted export example and A’s saved comparison check. The ranking affected the walkthrough only. All product votes count equally and all three judges completed the review.
