# TicketAdvisor backlog story review

A product owner opens a newly saved Jira backlog Story and sees a checklist, a provisional verdict and a reason. The owner can keep their original decision. The first release supports a single configured project and its chosen Story type and backlog status.

## User stories and acceptance scenarios

**US1 · Decide what to do next (P1).** Save a Story in the pilot backlog. Jira saves immediately. TicketAdvisor automatically prepares the issue-only review. Repeated delivery for the same issue must not create duplicate visible reports. A well-described proposal can earn a provisional Go, an unanswered material question yields Clarify, and a concrete stop condition can support a No-go. Each verdict includes a reason and a next action.

**US2 · Inspect evidence before scheduling (P1).** Open the saved issue panel. Each check names the question, the available evidence or missing input, and what to do next. The owner can compare related open or delivered work and linked decisions with the story. Permission loss, search failure, inaccessible evidence or a truncated search must limit the conclusion. A current, applicable conflict may strengthen an advisory. The owner can proceed without acknowledgment.

**US3 · Revise and compare (P2).** Clarify a criterion and rerun. The panel uses the saved revision and the current viewer's permissions. A missing background review must not prevent inspection of the saved issue. An unrelated project, different work type or later workflow state must not receive a new backlog review at creation.

## Functional requirements

- FR-01. Automatically assess eligible stories after creation. Preserve the ordinary Jira create, edit and transition paths.
- FR-02. Present one reasoned advisory verdict and checks covering need and outcome, prior work and decisions, tradeoffs and risk, acceptance and validation, evidence and counterevidence, and audience or access and uncertainty.
- FR-03. Inspect Jira acceptance criteria wherever the configured project captures them. State which inputs can be read and how to provide an answer. Missing structure cannot establish that the user need is invalid.
- FR-04. Bound Jira discovery to the enrolled project, exclude the current issue and distinguish comparable candidates from proven duplicate work. Trace findings to accessible evidence. Identify limits on discovery and conclusions.
- FR-05. Read linked Confluence evidence as the viewer. Distinguish a possible prior decision from a current obligation. Inaccessible evidence is unverified.
- FR-06. Keep app-owned background results isolated from viewer-only evidence. Never change issue priority, assign work, approve, block or transition on a verdict.
- FR-07. Support existing stories and reruns from the saved issue. Indicate when a background result is unavailable for the saved revision.
- FR-08. Provide project setup, Jira installation, a working example and a walkthrough for a product owner. Make unverified deployment conditions explicit.
- FR-09. Show the owner’s most useful next action before the checklist. Group short findings by critical warning, warning, or a positive check. Use written labels alongside color, keep the reason and action with each finding, and put source links last.
- FR-10. Use critical warnings for an owner-recorded stop or a verified applicable conflict. Use warnings for unresolved inputs, potentially relevant work or incomplete evidence. Green indicates sufficient stated information for that check. Severity comes from the review rules. The agent may tailor next steps, while the owner keeps the decision and normal Jira actions.
- FR-11. Screen weak keyword hits before surfacing them or using evidence linked from them. Keep explicit Jira links eligible and use the on-demand Graph review to compare differently worded Stories in the enrolled project. A similarity candidate remains advisory.
- FR-12. Ask separately for observable acceptance criteria, a pilot measure tied to the intended benefit, and a success threshold. A planned measure without a threshold remains open. The owner confirms that the chosen measure actually tests the intended benefit.

## Clarifications

“Go” is permission to consider refinement or a small trial. A blank search does not prove novelty. “Anyone” in the sample means every viewer already able to open the student's profile. The story covers an optional URL. It does not grant public access or import a profile photo. The owner approved a sandbox build while retaining real-team validation as a rollout gate.

## Success criteria

1. An eligible Story creation invokes assessment without an owner clicking Run. A duplicate event has the same visible result.
2. Inspect a complete story, a missing input and an explicit concern. Explain the different verdicts from the checklist and cited sources.
3. An unauthorized source discloses no identity or excerpt. Ordinary Jira actions stay available with any verdict or during an outage.
4. A different user can follow the installation and Jira walkthrough and identify a current result versus an on-demand fallback. Record a hosted sandbox observation before claiming installation success.
5. On RULETRACE-6, find the recommended owner action before the checklist, distinguish warnings from positive findings, and locate sources at the bottom. A fixture with a verified applicable conflict must show a critical warning. Candidate-only and incomplete-evidence fixtures must never show red.

Retain this spec through the pilot. Revise it with code when eligibility, evidence scope or verdict meaning changes. Keep historical trial results separate. [Product-owner roadmap](../../docs/DECISION.md)
