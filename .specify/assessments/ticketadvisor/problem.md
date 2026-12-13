# Problem Definition: Assessing Jira requests before scheduling

- **Slug**: ticketadvisor
- **Created**: 2026-12-13
- **Inputs used**: [Intake](intake.md) and [research](research.md)

## Problem Statement

A product owner reviewing a saved Jira request before scheduling needs to know whether existing work already covers it, whether the team previously considered it, and whether a current commitment affects the proposed scope or timing. When material evidence surfaces only after the team commits, the owner may have to revisit the scope, timing, or decision to proceed. How often this happens in the target Jira workflow and how much rework follows are unverified. [Intake](intake.md) · [Research on users and demand](research.md#users--demand)

## Affected Users & Stakeholders

- **Primary user:** A product owner deciding whether to pursue, reuse, narrow, or reconsider a saved Jira request before scheduling it. [Intake](intake.md)
- **Stakeholders:** The team expected to carry out the scheduled work and the owners of earlier decisions or commitments that could affect it. Which roles hold those responsibilities on the first validation team remains open. [Intake](intake.md) · [Research on prior decisions](research.md#prior-art)

## Goals

- Give the product owner a basis for choosing the next action before the team commits time.
- Distinguish work that already covers the request from partial overlap, and historical decisions from commitments that still apply.
- Make uncertainty visible when evidence is unavailable, stale, or insufficient. Preserve the owner's authority to continue. [Intake](intake.md) · [Research on data and constraints](research.md#data--constraints)

## Non-Goals

- Blocking Jira ticket creation, scheduling, or workflow transitions.
- Enforcing decisions, approving requests, merging tickets, or deciding priorities on the owner's behalf.
- Reviewing unsaved drafts or establishing organization-wide coverage in this assessment. Validate one Jira project and the related decisions or commitments owners can access. [Intake](intake.md) · [Research on data and constraints](research.md#data--constraints)

## Success Metrics

| Metric | How to measure it | Baseline |
| --- | --- | --- |
| Late discovery | Count reviewed requests where a material overlap, earlier decision, or current commitment was first identified after scheduling. Record the total requests sampled and any resulting change or rework. | Unknown for target teams |
| Added decision value | Count cases where evidence missed by the normal workflow leads the owner to change their intended next action. Record the action before and after, the cited evidence, and the owner’s explanation. | Unknown for target teams |
| Review burden | Record time to a decision and the number of irrelevant or misleading matches owners have to dismiss. Include cases with no actionable overlap. | Unknown for target teams |
| Usable evidence coverage | Count relevant records that the reviewer could access and verify at the time of review. Record missing, inaccessible, stale, and usable records separately. | Unknown for target teams |

Use recent, anonymized cases from one Jira project. Include both cases with late discoveries and ordinary cases with no actionable overlap. Reconstruct what the owner could access before scheduling so later edits do not count as evidence that was available then. Start with the owner’s usual Jira and Confluence workflow, including Jira Triage Agent if available. Record what it found and the intended action before showing any missed evidence. Ask whether that evidence would change the action and why. Treat this retrospective comparison as evidence about decisions, with actual avoided rework still unmeasured. [Research gaps](research.md#gaps--open-questions)

Before planning, look for a recurring or consequential miss in the current workflow, evidence the owner can verify, and a credible change in what the owner would do. If the baseline already finds the same evidence or the owner would make the same decision, the comparison has yet to demonstrate added value. Set numerical targets after observing the baseline. [Evidence against the idea](research.md#evidence-against-the-idea)

## Cost of Inaction

Product owners continue with Jira and Confluence search, manual triage, and native similar-issue suggestions where available. If those checks surface the evidence in time, the added cost of inaction may be small. If they repeatedly miss material context until after scheduling, the team continues to absorb the resulting scope changes or rework. The frequency, time cost, and impact have not been measured for the intended users. [Research on current alternatives](research.md#market--context)

## Open Questions

- [NEEDS CLARIFICATION: How often does evidence surface after scheduling in the target project, and what changed as a result?]
- [NEEDS CLARIFICATION: Which material facts does the owner's usual Jira and Confluence review miss, including when the native Jira Triage Agent is available?]
- [NEEDS CLARIFICATION: How often can the owner verify a relevant earlier decision or current commitment with the access and records available before scheduling?]
- [NEEDS CLARIFICATION: Which missed evidence changes an owner's next action, and how much extra review time or noise accompanies that benefit?]
