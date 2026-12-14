# Implementation plan

## From Jira to the panel

```mermaid
flowchart TD
  Save[Story created] --> Event[Forge trigger]
  Event -->|App reads Story| KVS[Private issue-only review]
  Open[Owner opens panel] --> Viewer[Read Story as viewer]
  Viewer --> Evidence[Jira candidates and linked Confluence pages]
  Evidence --> Rules[Six checks and advisory verdict]
  KVS -->|Revision marker| Panel[Jira panel]
  Rules --> Panel
  Panel -->|Optional click| Graph[Teamwork Graph and hosted model]
  Graph -->|Readable matches and suggested actions| Panel
```

| Boundary | Implementation |
| --- | --- |
| Enrollment | One project, Story type and Backlog status by ID. Optional acceptance field. |
| Background | App reads the created Story and saves its revision in Forge KVS. |
| Viewer | Resolver rereads current sources under the signed-in user's permissions. |
| Presentation | Each finding has a stable ID, severity, short label, impact, action and citations. |
| Review marks | React owns checkboxes for the current run. A rerun mounts a fresh checklist. |
| Verification | Exercise the build, reviewer, installed panel and product trial separately. |

## Alternatives and limits

A shared issue property would be easy to query, but requires a Jira write scope and publishes a durable result to the issue audience. Private Forge storage and a viewer-only panel keep external context out of shared Jira content. Structured issue inputs and bounded source matching make the PoC reproducible. Stronger retrieval and language-model assessment need a mixed-case evaluation first. [Roadmap](../../docs/DECISION.md)

## Artifact lifecycle

Keep the constitution, specification, plan, task coverage and verification with the feature. Update the contract and walkthrough when verdicts or eligibility change. Preserve the trial and research as dated evidence. Reassess retention at the real-team pilot decision. [Spec Kit existing-project workflow](https://github.github.com/spec-kit/how-to/existing-projects.html)

## Advisory readability pass

Use the checklist states to derive severity, keep item ordering stable within each severity, and show one prioritized action beside the verdict. Render the groups in Jira UI Kit with visible text alongside color. Keep the primary action, validation plan guidance, and critical warnings rule-based. The agent can tailor secondary warnings. Keep the automatic review, source checks and advisory verdict independent of generated suggestions. Read back RULETRACE-6 and check an applicable conflict through the existing review entry point.

## Constitution check

Private preparation after save meets the human-authority constraint. Source citations require a fresh viewer read, and incomplete discovery limits the verdict. The interface has no status-transition or Jira-write permission. The remaining permission check needs a second viewer with restricted page access. [Data model](data-model.md) · [Jira contract](contracts/jira.md) · [Quickstart](quickstart.md)
