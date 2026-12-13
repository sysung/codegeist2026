# Implementation plan

## Repository baseline

The default branch contains a README and a decision log. The previous, unmerged Forge changes already provide a Node 22 app, Jira UI Kit issue and admin surfaces, a resolver, KVS, a locked npm dependency tree, a build and a PR verification job. Bring the relevant foundation into the feature PR against main. The project already contains the Spec Kit Codex integration and Assess extension. Running init again would overwrite local planning work.

## Architecture and data

- An administrator records the numeric project, Story type and Backlog status IDs, plus an optional Acceptance Criteria field ID. IDs support renamed projects and custom status names.
- A created-issue trigger reads the triggering story under app identity. A pure function assesses the description and available criteria. Private Forge storage holds a revision-stamped checklist and provisional verdict. The trigger does not read related pages, write comments, or move the issue.
- The issue panel resolves the issue from Jira context, reads the saved issue as the viewer, runs a bounded Jira search and follows same-site Confluence references. The current viewer's source access gates every external citation. Separate “not checked at creation” from an unavailable source and an incomplete input.
- A review contains a verdict, reason, actionable findings, source links and coverage. Source revisions make the report inspectable. Rerunning recomputes from current records. Old creation reports cannot overwrite the viewer's current decision.
- Use the existing npm test/build and direct executions of the new entry points. Keep hosted event delivery, installed UI behavior and real-owner usefulness as separate acceptance observations.

## Alternatives and limits

A shared issue property would be easy to query, but requires a Jira write scope and publishes a durable result to the issue audience. Private Forge storage and a viewer-only panel keep external context out of shared Jira content. Structured issue inputs and bounded source matching make the PoC reproducible. Stronger retrieval and language-model assessment need a mixed-case evaluation first. [Roadmap](../../docs/DECISION.md)

## Artifact lifecycle

Keep the constitution, specification, plan, task coverage and verification with the feature. Update the contract and walkthrough when verdicts or eligibility change. Preserve the trial and research as dated evidence. Reassess retention at the real-team pilot decision. [Spec Kit existing-project workflow](https://github.github.com/spec-kit/how-to/existing-projects.html)

## Advisory readability pass

Use the checklist states to derive severity, keep item ordering stable within each severity, and show one prioritized action beside the verdict. Render the groups in Jira UI Kit with visible text alongside color. Keep the primary action, validation plan guidance, and critical warnings rule-based. The agent can tailor secondary warnings. Keep the automatic review, source checks and advisory verdict independent of generated suggestions. Read back RULETRACE-6 and check an applicable conflict through the existing review entry point.

## Constitution check

Private preparation after save meets the human-authority constraint. Source citations require a fresh viewer read, and incomplete discovery limits the verdict. The interface has no status-transition or Jira-write permission. The remaining release constraint is installed-site observation. [Data model](data-model.md) · [Jira contract](contracts/jira.md) · [Quickstart](quickstart.md)
