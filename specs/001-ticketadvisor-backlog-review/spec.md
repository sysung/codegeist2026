# TicketAdvisor backlog story review

> [Spec 004](../004-evidence-review/spec.md) replaces the panel wording and checklist layout for all Stories.


A product owner opens a newly saved Jira backlog Story and sees warnings and checks supported by the saved Story. The owner can keep their original decision. The first release supports a single configured project and its chosen Story type and backlog status.

## User stories and acceptance scenarios

| Story | Acceptance scenario |
| --- | --- |
| **US1 · Decide what to do next (P1)** | Save a backlog Story and get an automatic issue-only checklist. Repeat delivery produces one visible result. |
| **US2 · Inspect evidence (P1)** | Compare related work and linked decisions. Missing access or incomplete search limits the conclusion. The owner can proceed with any findings. |
| **US3 · Revise and compare (P2)** | Edit a criterion and rerun on the saved revision with viewer permissions. Older Stories work without a creation result. Unenrolled types, statuses and projects stay outside the pilot. |

## Functional requirements

- FR-01. Automatically assess eligible stories after creation. Preserve the ordinary Jira create, edit and transition paths.
- FR-02. Review six topics covering need and outcome, prior work and decisions, tradeoffs and risk, acceptance and validation, evidence and counterevidence, and audience or access and uncertainty.
- FR-03. Inspect Jira acceptance criteria wherever the configured project captures them. State which inputs can be read and how to provide an answer. Missing structure cannot establish that the user need is invalid.
- FR-04. Bound Jira discovery to the enrolled project, exclude the current issue and distinguish comparable candidates from proven duplicate work. Trace findings to accessible evidence. Identify limits on discovery and conclusions.
- FR-05. Read linked Confluence evidence as the viewer. Distinguish a possible prior decision from a current obligation. Inaccessible evidence is unverified.
- FR-06. Keep app-owned background results isolated from viewer-only evidence. Never change issue priority, assign work, approve, block or transition on a verdict.
- FR-07. Support existing stories and reruns from the saved issue. Indicate when a background result is unavailable for the saved revision.
- FR-08. Provide project setup, Jira installation, a working example and a walkthrough for a product owner. Make unverified deployment conditions explicit.
- FR-09. Show two groups on Review: Warnings and Checks met. Mark critical findings within Warnings. Put coverage, optional gaps and Graph results on Evidence. Use written labels alongside color, keep the reason and action with each finding, and put source links last.
- FR-10. Use critical warnings for an owner-recorded stop or a verified applicable conflict. Warn for missing intake essentials, unresolved access requirements and evidence of a possible overlap or obligation. Show discovery limits as context. Green indicates sufficient stated information for that check. Severity comes from the review rules. The model selects possible matches. [Informational review](../003-informational-review/spec.md) keeps decisions and Jira actions with the owner.
- FR-11. Screen weak keyword hits before surfacing them or using evidence linked from them. Keep explicit Jira links eligible and use the on-demand Graph review to compare differently worded Stories in the enrolled project. A similarity candidate remains advisory.
- FR-12. Check acceptance criteria at intake. Check the pilot measure and success threshold together when either is supplied. A planned measure without a threshold remains open. The owner confirms that the chosen measure actually tests the intended benefit.
- FR-13. Give every finding a short issue or approval label, one impact bullet and one owner action. Optional checkboxes mark what the viewer has read for this run. Marks reset on rerun. Keep saved details available and source links last.

## Clarifications

“Go” is permission to consider refinement or a small trial. A blank search does not prove novelty. “Anyone” in the sample means every viewer already able to open the student's profile. The story covers an optional URL. It does not grant public access or import a profile photo. The owner approved a sandbox build while retaining real-team validation as a rollout gate.

## Success criteria

1. An eligible Story creation invokes assessment without an owner clicking Run. A duplicate event has the same visible result.
2. Inspect a complete story, a missing input and an explicit concern. Explain which checks appear in each group and which details belong on Evidence.
3. An unauthorized source discloses no identity or excerpt. Ordinary Jira actions stay available with any findings or during an outage.
4. A different user can follow the installation and Jira walkthrough and identify a current result versus an on-demand fallback. Record a hosted sandbox observation before claiming installation success.
5. On RULETRACE-6, review the saved benefit, acceptance and visibility checks, open Evidence, and locate sources at the bottom. A fixture with a verified applicable conflict must show a critical warning. Candidate-only and incomplete-evidence fixtures must never show red.

Retain this spec through the pilot. Revise it with code when eligibility, evidence scope or verdict meaning changes. Keep historical trial results separate. [Product-owner roadmap](../../docs/DECISION.md)
