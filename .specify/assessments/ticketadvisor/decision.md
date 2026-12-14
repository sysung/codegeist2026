# TicketAdvisor assessment decision

- **Slug**: ticketadvisor
- **Decided**: 2026-12-13
- **Current decision**: Go for a sandbox PoC. Wider rollout needs real-team evidence.
- **Original trial-stage verdict**: needs-clarification
- **Trial decision**: Run the manual, non-blocking warning trial in one Jira project when an owner and suitable real cases are available.
- **Artifacts reviewed**: [Intake](intake.md), [research](research.md), [problem definition](problem.md), [concept](concept.md), and [constitution](../../memory/constitution.md).

## Build authorization after the rehearsal

On December 13 the owner explicitly requested an implemented Jira pilot. Proceed with the bounded advisory in the [feature specification](../../../specs/001-ticketadvisor-backlog-review/spec.md). The LinkedIn rehearsal refined the audience while the owner kept their initial Go. The scorecard below describes the earlier decision and still frames the real-team validation needed before wider rollout. [Trial record](trial-linkedin.md)

```mermaid
flowchart LR
  A[Manual trial] --> B[Sandbox PoC authorized]
  B --> C{Real team evidence}
  C -->|Added decision value| D[Consider wider pilot]
  C -->|Little value or excess noise| E[Narrow or stop]
```

## Original trial scorecard

| Criterion | Rating | Justification |
| --- | --- | --- |
| Problem validity | adequate | Public triage examples show that duplicate and previously considered requests can require rework in the review process. How often this matters to Jira product owners remains unknown. [Users and demand](research.md#users--demand) |
| Evidence strength | weak | The proposal has a synthetic walkthrough and public examples. There are no observed target-owner sessions showing a decision changed because the normal Jira workflow missed evidence. [Research gaps](research.md#gaps--open-questions) |
| Value vs. inaction | unknown | Existing search, linked Confluence pages, and Jira Triage Agent may already provide the useful evidence. Baseline effort and missed work are unmeasured. [Cost of inaction](problem.md#cost-of-inaction) |
| Feasibility / appetite | adequate | A manually prepared warning can be compared in days without building an integration. Real case access and participant availability are unconfirmed. [Option B](concept.md#option-b--facilitated-warning-on-a-saved-request) |
| Strategic fit | strong | An optional warning on a saved request fits the constitution’s requirements for human authority, viewer access, and traceable evidence. [Constitution](../../memory/constitution.md) |
| Risk posture | adequate | The trial leaves Jira operations available, limits warnings to evidence the owner could already access, and includes ordinary requests to expose false alarms. Automated discovery and production behavior remain untested. [Concept assumptions](concept.md#assumptions-to-validate) |

## Verdict & Rationale

Run Option B against Option A. The manual trial is a small way to learn whether the owner makes a better-informed decision after seeing a relevant fact the normal workflow missed. At that stage, the build verdict was **needs-clarification**. A scripted sandbox result and public prior art establish neither added value over Jira nor a reliable supply of usable evidence for the target team.

Use the historical export-retirement fixture to rehearse the session. For the assessment, use recent, anonymized real requests from one Jira project, including ordinary cases that warrant no warning. Record the owner’s intended next action and the evidence they found through normal Jira and Confluence review before showing a prepared warning. Include Jira Triage Agent in that baseline where available. Record its availability so the comparison is interpretable. Ticket creation, scheduling, and transitions remain available throughout.

## If needs-clarification

- **Blocking questions**
  - [NEEDS CLARIFICATION: Does the usual workflow miss material evidence in more than one request, or miss it in a single case with a documented consequence for scope, scheduling, or duplication? Record the case count and what the baseline surfaced.]
  - [NEEDS CLARIFICATION: Could the reviewing owner open and verify the missed evidence before scheduling? Record the cited source, the relevant date or revision, and which records were stale, inaccessible, or missing.]
  - [NEEDS CLARIFICATION: Does the warning lead to a useful change in the owner’s stated next action that they can explain from the evidence? Record the action before and after, extra review time, and irrelevant or misleading warnings on the ordinary cases.]
- **Build-planning gate:** Revisit the verdict when real cases show a recurring or consequential baseline miss, the supporting evidence is available to the owner at review time, and the owner makes a materially better-informed choice at a review cost they consider acceptable. Check whether the source was reachable through the proposed one-project, linked-evidence scope. A curated warning can validate usefulness while leaving automated discovery unresolved. If the baseline finds the same facts in time, the action stays the same, or the warnings add unacceptable noise, retain the existing workflow and reconsider the build.
- **Revisit stage:** Research. Add the comparison results to the assessment evidence, then rerun the decision. A dry run or a retrospective change in intended action is insufficient evidence of avoided rework.
