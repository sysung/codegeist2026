# What the demo proves

Two independent AI reviewers assessed the same two builds and then reviewed the fixes. These are practice scores. The organizers publish [five equally weighted criteria](https://codegeist2026.devpost.com/rules), not these questions or results.

| Build | Reviewer A | Reviewer B | Mean |
| --- | ---: | ---: | ---: |
| Earlier bookmark demo · `ce92b69` | 72.5 | 77.5 | 75 |
| Round 6 · `f8ff7ad` | 82.5 | 85 | 83.75 |
| Round 7 · `9f5f593` | 85 | 90 | 87.5 |
| Round 8 · `eb99ebb` | 87.5 | 92.5 | 90 |
| Round 9 · Related recommendations | 90 | 92.5 | 91.25 |
| Round 10 · Verified matches · `8d2433c` | 92.5 | 92.5 | 92.5 |
| Round 11 · [Jira link direction](jira-links.md) · `bb67eda` | 92.5 | 92.5 | 92.5 |
| Round 12 · [Reported failures](failure-rates.md) · `8054a2c` | 92.5 | 92.5 | 92.5 |
| Round 13 · [Qualitative feedback](mvp-cases.md#can-a-product-owner-raise-a-concern-without-reporting-a-failure) · `0d03729` | 90 | 90 | 90 |
| Round 14 · [AI-only overlap](graph-reliability.md#what-if-the-ai-links-unrelated-work) · `fa5af1a` | 92.5 | 92.5 | 92.5 |
| Round 15 · [Decision sources](graph-reliability.md#why-does-this-decision-apply) · `fb798a1` | 92.5 | 92.5 | 92.5 |
| Round 16 · [Overlap warnings](graph-reliability.md#what-counts-as-overlap) · `a2f4eff` | 92.5 | 92.5 | 92.5 |
| Round 17 · [Title search](graph-reliability.md#can-a-title-change-bring-in-the-wrong-decision) · `ac6bcc0` | 92.5 | 92.5 | 92.5 |

Both reviewers took 2.5 points off Implementation in round 13. An AI match brought an unrelated owner’s No-go into the RSVP review. An unchanged refresh removed it. In round 14 both reviewers restored those points after the controlled replay and live rechecks.

The public example raised the credibility of the problem. We supplied the two records in a local comparison, so both reviewers kept the real decision improvement question at zero.

The [release rehearsal](../judging.md) uses different anchors. It rose from 64 to 68. The two tables answer different questions.

## What changed?

| Criterion | Earlier mean / 20 | Final mean / 20 | What the reviewers saw |
| --- | ---: | ---: | --- |
| Implementation | 13.75 | 17.5 | [Controlled failures and a warehouse example](graph-reliability.md) raised one reviewer’s implementation score. The two builds tied on live detection. No outside admin has verified installation. |
| Design | 17.5 | 20 | Correcting one date preserves unrelated findings. A 430 px browser check kept each rate together. Native mobile remains untested. |
| Impact | 11.25 | 15 | A [public Jira duplicate](comparison.md#do-two-filter-requests-mean-the-same-thing) shows the triage problem exists outside the sandbox. We observed no decision improvement on a real backlog. |
| Innovation | 12.5 | 20 | [Three matched Rovo chats](comparison.md#round-9--which-decision-belongs-to-this-story) showed the workflow difference. TicketAdvisor surfaced the cited recommendation on open. Rovo found both dates and broader access context when asked. |
| Presentation | 20 | 20 | Round 6 paired a new video with obsolete chapters. The updated guide covers both examples, and the revised caption explains the illustrative next step. |

Round 9 scores cover the matched comparison and screenshots in `0dc49f7`. A follow-up fix kept the confirmation prompt when either request appears only as a description excerpt. We assigned no extra credit for that fix.

## How to score another build

Freeze the questions before review. Score each question 0 for absent or contradicted, 2.5 for partial, or 5 for clear supporting evidence. Record a counterargument for every section. Exclude future work, unobserved savings and commit counts.

| Criterion | Four questions, in order |
| --- | --- |
| Implementation | Can a judge install and configure it? Does the complete workflow actually run on Forge? Is it nontrivial and general across unseen input? Does it handle missing or conflicting sources safely? |
| Design | Can the audience find and operate the controls? Are advisory findings concise and clear? Do the tabs and links support checking a conclusion? Can a user correct one concern without losing unrelated ones? |
| Impact | Is the target user, decision and cost of a bad decision clear? Is the problem credible beyond fictional data? Does the demonstrated information change what that user knows? Is there observed improvement in what the owner does, with limitations disclosed? |
| Innovation | Does this go beyond a generic checklist? Is the reason to use the Graph demonstrated? Is there a meaningful difference from native alternatives on matched cases? Does the product expose evidence or limits in a useful distinctive way? |
| Presentation | Does recorded Jira footage establish who and why? Does it visibly show the product working end to end? Does it demonstrate a consequential owner decision with readable evidence? Can someone replay and understand the demo with the instructions provided? |

## What would count as impact?

Take the next ordinary Story. Before opening the panel, record the owner's next step and the reason. Then record the following privately. A confirmation or a false alarm is a valid result.

| Before | Evidence | After | Follow-up |
| --- | --- | --- | --- |
| Proceed, investigate, reuse or defer | Which citation added information? | What changed and why? How long did review take? | Did a colleague verify it? Which warnings were noise? |

The offline RSVP example started at **Clarify**. The owner challenged the proposed checklist. That feedback changed the product. It provides no evidence that the product changed the owner's plan.
