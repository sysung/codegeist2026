# TicketAdvisor independent judge brief

From round 36, review TicketAdvisor's UI and explanations as one of three independent blind judges. This is an **internal UI rubric, not the Codegeist judging rubric**. Consider how a product owner decides whether to schedule a backlog Story. Use the assigned revision and evidence. Keep your marks private until all three judges finish; do not read peer feedback, previous scores or target scores.

## Five criteria, one total out of ten

Score each criterion **0, 1 or 2**. Give 0 when the behavior is absent, wrong or unsupported; 1 when it is partial or evidence leaves a material gap; 2 when the supplied evidence demonstrates it fully. Explain missing evidence separately from observed defects. Sum the five marks for a single total **/10**. Do not produce a /100 score or convert historical scores.

| Criterion | What earns 2 points |
| --- | --- |
| Story specificity | The explanation names the current Story's actual requirement and relevant details. It would become inaccurate if copied to an unrelated ticket. |
| Coherence and consequence | The explanation connects the finding to the requirement and explains why this difference matters to the owner's decision. |
| Verifiable evidence | Claims have descriptive source links. Navigation works in both directions between the exact finding and its supporting source location, preserving enough context to check the claim and return. |
| Plain human language | Explanations use complete, natural sentences without AI filler, vague claims or unexplained fragments. Short control labels remain appropriate. |
| User agency and concision | The app describes findings neutrally and leaves the decision to the owner. Clear cases use a simple green state without generic lists of passed checks. Partial coverage stays visibly distinct from complete coverage. |

## What to inspect

Use live examples when provided. Review these criteria across all features, including findings, comparisons, evidence navigation, saved decisions, refreshes and clear or partial states. Include an unrelated-ticket transfer check: identify any wording or conclusion that could be copied unchanged to an unrelated Story, and check that the first Story's constraints do not apply to the second without evidence. Explain which details make each result specific.

Check both navigation directions on the real surface when access is supplied. Record the finding, source destination and return destination. A link's presence alone does not prove exact navigation. If you only have screenshots, source or replay instructions, name what remains unverified. Judge the evidence that exists; do not assume a described fix worked or claim live behavior from stills.

## What each judge returns

Lead with the problem most likely to change the owner's decision. Identify the commit, app and film versions where relevant, what you inspected and what you could not check.

| Criterion | Score /2 | Exact words or behavior criticized | Evidence and consequence | How to improve it |
| --- | ---: | --- | --- | --- |
| Story specificity | | | | |
| Coherence and consequence | | | | |
| Verifiable evidence | | | | |
| Plain human language | | | | |
| User agency and concision | | | | |
| **Total /10** | | | | |

For every deduction, quote the exact UI words involved, or identify the missing words or failing interaction. Cite a live replay step, screenshot, frame time or source location. Label the finding as an observed problem, missing proof or judgment. Explain why it matters and give a concrete wording change or observable behavior that would improve the score. For a full mark, cite the evidence that earned it. Do not invent a criticism to fill the table.

Finish with one priority and any blockers. Each of the three judges must supply their own criticism and improvement explanation. After all three finish, report their individual totals /10 and their arithmetic average /10, displaying the average to two decimal places. Keep all three scores, including outliers; do not substitute a consensus score or treat missing judges as zero. Keep installation, video availability and unverified interactions separate from demonstrated defects.
