# Decision Relay PoC

## Why

Engineers can start Jira work without seeing the accepted architecture decision that governs it in Confluence. Decision Relay brings that evidence into the issue before implementation, where a misunderstanding is easier to correct.

## What Changes

- PR 1 shows the explicitly accepted decision for one enrolled Jira component in a Forge issue panel.
- PR 2 adds automatic pull-request tests and builds, plus manual deployment from `main` to Forge development using the `forge-development` GitHub environment.
- PR 3 adds evidence-backed conflict, clarification and aligned results, a review handoff, and a recheck after source edits. This is the core PoC milestone.
- PR 4 adds a read-only Rovo lookup of the same result and a reproducible judge installation. Release of the agent action depends on verified viewer-scoped access.
- Demonstrate one real Jira–Confluence case and compare the normal workflow with the app in a small engineer pilot.

## Capabilities

### New Capabilities

- `issue-decision-check` — Show an applicable accepted decision in Jira, assess the issue against it, and share the cited result with a read-only agent.

### Modified Capabilities

## Impact

New standalone Forge app with Jira and same-site Confluence reads, installation-scoped enrollment, and a planned Rovo action. Jira and Confluence retain ownership of their content. The first release covers one component and one enrolled decision. Broader decision discovery, persistent review history, graph storage, and caching are outside this change.

See [the product decisions](../../../docs/DECISION.md) for enduring constraints, [the design](design.md) for architecture, and [the tasks](tasks.md) for the PR stack and verification.
