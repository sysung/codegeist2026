# Concept: A non-blocking review of saved Jira requests

- **Slug**: ticketadvisor
- **Created**: 2026-12-13
- **Recommended option**: B — Facilitated warning on a saved request
- **Inputs**: [Problem definition](problem.md) · [Research](research.md) · [Intake](intake.md)

## Options

| Approach | What the pilot can learn |
| --- | --- |
| A · Existing Jira workflow | What owners already find on their own. |
| B · Facilitated warning | Whether one cited fact changes an intended action. |
| C · Jira panel | Whether owners can repeat the review without a facilitator. |

### Option A — Use the existing Jira workflow

- **Sketch:** The owner reviews a saved request with Jira search, linked Confluence pages, normal team triage, and Jira Triage Agent where available. Record what this already surfaces and the action the owner chooses.
- **Appetite:** Small (days) for observation in one project, with no new build. Access to real cases and owners may take longer.
- **Trade-offs:** This shows what existing tools cover at their actual cost to the owner. It cannot show the effect of presenting a missed fact during review. If owners already find the relevant evidence in time, this option may be sufficient.
- **Rabbit holes:** Turning a small comparison into a cross-team process audit or configuring a new native workflow just for the comparison.

### Option B — Facilitated warning on a saved request

- **Sketch:** The owner creates and reviews the request normally. After they state their intended next action, show one short, manually prepared advisory for a material concern, using a source they could access before scheduling. The advisory points to the existing work, earlier decision, or current commitment and states why it matters. If evidence is missing, mark the check unverified. Include ordinary cases that warrant no warning. The owner can continue the normal Jira workflow throughout.
- **Appetite:** Small (days) for a handful of cases in one project. This is a spending limit for the trial, with participant and case access still uncertain.
- **Trade-offs:** This isolates whether a sourced warning changes a decision at low build cost. Manual preparation can make evidence easier to surface than it would be in ordinary use, so any positive result speaks to the value of the warning, with automated discovery still unverified.
- **Rabbit holes:** Curating only examples where the warning wins, using evidence unavailable at the original decision point, or turning the exercise into a fully automated prototype.

### Option C — On-demand TicketAdvisor review in Jira

- **Sketch:** A product owner opens a review on a saved request before scheduling. The review surfaces advisory findings about related work and accessible Confluence evidence in one project. The owner can inspect the sources and proceed with the original request.
- **Appetite:** Medium (weeks) as a comparison budget. Automation effort and deployment readiness remain uncertain.
- **Trade-offs:** This tests the review in its intended setting, including discovery quality and handling of missing or inaccessible evidence. It requires more investment before we know whether a better-informed decision is common enough to matter.
- **Rabbit holes:** Generic duplicate search across projects, broader Confluence indexing, Teamwork Graph integration, and handling every form of stale or superseded decision.

## Recommendation

Use Option A as the baseline and Option B as the smallest proof of concept. Existing Jira duplicate suggestions and close decision-warning prior art make it important to test whether a warning adds something the owner did not already find. [Research on prior art](research.md#prior-art)

1. Use the export-retirement fixture for a dry run. Its February 1 cutoff conflicts with the mock commitment through March 31. Then use a small set of anonymized real requests from one Jira project, with both cases that may warrant action and ordinary requests. Check that any evidence shown was readable by the owner at the original decision point. [Sandbox guide](../../../docs/sandbox.md)
2. Let the owner use their usual Jira and Confluence review, including native Triage Agent if available. Record the evidence they found, their intended action, and the review time before showing the prepared advisory.
3. Record the action after the advisory, the owner's reason, any irrelevant warning, the added review time, and whether relevant evidence was inaccessible or stale. Count a decision change only when the owner can explain how a newly surfaced, verifiable fact supports it. Include wrong or harmful changes in the assessment.
4. Look for a recurring or consequential miss and a credible change in the owner's action that justifies the extra review. If the same evidence or action already emerges through ordinary triage, the trial has yet to show added value. The mock run alone establishes neither real-world demand nor avoided rework. [Problem definition and success metrics](problem.md#success-metrics)

## Out of Scope (for the recommended option)

- Warnings before a ticket is saved, Jira writes, workflow gates, mandatory acknowledgement, or automatic scheduling and deduplication.
- Automated discovery, live Teamwork Graph integration, and organization-wide coverage.
- Claims about production precision, adoption, or avoided rework based on the facilitated comparison.

## Assumptions to Validate

- A product owner can review a small, mixed set of real requests from a single project and can reconstruct what was available before scheduling.
- Some relevant evidence is both missed by the normal workflow and accessible to the owner at review time.
- A concise, verifiable warning changes a meaningful next action often enough to justify the extra review, with tolerable false alarms on ordinary requests.
- If the native Triage Agent is unavailable in the selected project, the trial can establish a manual-workflow baseline. The incremental comparison with the native agent remains open.
