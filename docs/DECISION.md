# TicketAdvisor product decisions

TicketAdvisor helps a product owner decide what to do with a saved backlog story. The name covers questions of value, evidence and opportunity cost as well as the search for prior work. A recommendation never changes the issue’s status or priority.

## How a product owner reaches a decision

```mermaid
flowchart TD
  baseline["Before opening the panel, note your intended action"] --> read["Read the findings and check the cited evidence"]
  read --> verdict{"What does TicketAdvisor advise?"}
  verdict -->|Go| go["Consider a small trial or refinement"]
  verdict -->|Clarify| clarify["Compare earlier work or answer a missing question"]
  verdict -->|No-go| stop["Check the reason to defer and when to revisit"]
  go --> own["Owner chooses the next action and records why"]
  clarify --> own
  stop --> own
```

| Decision point | What to inspect | What to do with the answer |
| --- | --- | --- |
| Who has the problem? | A specific audience, a recent example, the current workaround and its cost | Describe the outcome for that audience. If the only evidence is a proposed solution, find a user who experiences the problem. |
| Why this work now? | Project goal, urgency, reach, cost of delay and work it would displace | Compare the smallest useful change with doing nothing. A feature can be worthwhile and still belong in Backlog. |
| Has someone solved or considered it? | Open and delivered Jira work, linked decisions, their owners and revisions | Compare outcome, audience and scope. Reuse a match, split partial overlap or explain what has changed since a deferral. |
| What could make the idea wrong? | Contrary evidence, the people missing from the discussion, privacy, dependencies and commitments | Record the strongest counterexample. Clarify a gap or reconsider a proposal that violates a current constraint. |
| How will we know? | Observable acceptance criteria, intended outcome, a validation method and an owner | Choose a small trial or a testable implementation. Decide ahead of time what would make the owner stop. |

**Go** means the owner can advance a bounded proposal to refinement or a trial. **Clarify** means a specific answer or source could change the choice. **No-go** means defer, reuse existing work, or drop the proposal as written. The owner can disagree with any verdict and continue in Jira. The automatic checklist inspects a subset of these inputs. Capacity, strategy, the cost of delay and the quality of evidence still need human judgment.

## What happened in the rehearsal

The owner gave an optional LinkedIn profile URL a Go because classmates could connect outside Campus Commons. A search in the sandbox found no matching issue and no LinkedIn-specific decision. That made novelty an open question. Asked who should see the URL, the owner clarified that anyone viewing the profile may open it. Only the profile owner adds or removes the link. Profile photo import and public access to student profiles are separate decisions. The owner kept the Go. [Manual trial](../.specify/assessments/ticketadvisor/trial-linkedin.md)

## Roadmap and decision gates

1. **Sandbox PoC.** Generate a checklist and provisional verdict for a newly saved backlog Story. Show source-backed context under the viewer’s permissions. Verify an ordinary story, a materially incomplete story and a concern the owner can ignore.
2. **One-team trial.** Sample recent real requests, including ones that should pass quietly. Before showing advice, record the owner’s intended action, evidence and elapsed time under normal Jira triage. Afterward record any change, the evidence behind it, extra review time and irrelevant warnings. Keep issue details in the team's authorized workspace.
3. **Wider pilot.** Continue only if owners can verify recurring or consequential misses, explain what improved, and accept the added effort. If normal Jira review finds the same facts in time, narrow or retire the redundant check. If access or coverage is unreliable, fix that before broadening discovery.
4. **Possible expansion.** Compare richer matching, additional decision sources and configurable checklists against the same cases. Keep editions and permissions visible and evaluate false warnings before rollout.

The sandbox rehearsal supports building a PoC. There are no measurements of real-team adoption, time saved or avoided rework. [Assessment decision](../.specify/assessments/ticketadvisor/decision.md)
