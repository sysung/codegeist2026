# How to decide on a backlog Story

Before opening TicketAdvisor, write down your next action and why. After reviewing the evidence, record whether your decision changed.

```mermaid
flowchart LR
  Story[Saved Story] --> Review[Read the findings]
  Review --> Choice{Owner decision}
  Choice -->|Go| Trial[Refine or run a small trial]
  Choice -->|Clarify| Ask[Answer the open question]
  Choice -->|No-go| Defer[Record when to revisit]
```

## Six questions to ask

| Question | Evidence to look for | Owner action |
| --- | --- | --- |
| Who benefits? | Audience, current problem, intended outcome | Check the problem with one user. |
| What already exists? | Prior Jira work and linked decisions | Compare audience, outcome and scope. |
| Is it worth the tradeoff? | Alternatives, risks and cost of delay | Compare with the current workaround. |
| How will we know? | Acceptance criteria, pilot measure and threshold | Agree what result warrants continuing. |
| What could change our minds? | Supporting and contrary examples | Seek one case the idea fails to help. |
| Who has access? | Visibility rule and unresolved questions | Confirm who can see and change it. |

At intake, warn about missing user intent or acceptance criteria, an explicit unresolved access question, a candidate to compare, or a decision that may apply. A stated pilot measure calls for a threshold. Explore alternatives, demand and uncertainty during refinement. A warning icon beside **Evidence** flags a limited comparison. A green check names an input the Story supplies. You still weigh demand, urgency, team capacity and evidence quality.

## Example from the pilot

The owner kept **Go** for an optional LinkedIn URL. The warning prompted a clearer rule: anyone who can already see the student’s profile can follow its link. Only the profile owner adds or removes it. Profile photo imports were outside this Story. [Trial record](../.specify/assessments/ticketadvisor/trial-linkedin.md)

## Does offline access solve the problem?

1. **Check frequency.** [Four failures at each gate](rehearsal/failure-rates.md) could mean 20% or 2%. Ask how many involved connectivity.
2. **Check the explanation.** A host might want a faster line and worry about late cancellations. [Read both observations](rehearsal/mvp-cases.md#what-jira-showed) before comparing options.
3. **Check the remaining gap.** A timed mock list can reveal missed updates. It cannot tell you how often outages disrupt real events. The owner can narrow the trial, defer the idea or proceed.

## When to expand

1. **Sandbox.** Verify automatic review, source permissions and the owner’s ability to proceed.
2. **One team.** Compare ordinary triage with the advisory on real requests. Include quiet cases.
3. **Wider pilot.** Expand when owners can cite a consequential miss and accept the extra effort.
4. **New sources.** Compare each change on the same cases and count irrelevant warnings.

The mock trial shows how the review works. Time saved and avoided rework still need real-team observations. [Assessment decision](../.specify/assessments/ticketadvisor/decision.md)
