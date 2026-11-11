# Decision Relay

Decision Relay is an Atlassian Forge project for Codegeist 2026’s **Apps for Software Teams** category. Before an engineer starts a Jira issue, it shows the accepted architecture decisions that apply and flags acceptance criteria that could lead them to violate one.

## First workflow

1. Open a Jira issue for a component with an accepted architecture decision in Confluence.
2. Inspect the applicable decision and the relevant excerpts in the Jira issue panel. The panel distinguishes an explicit conflict, a requirement that needs clarification, and aligned work.
3. Clarify the issue or request a decision review. After the change, check the updated result in Jira. The planned demo also includes a read-only agent lookup backed by the same evidence.

For example, if the Payments API requires an idempotency key for retries, a ticket that explicitly asks for retries without a key raises a conflict. A ticket that leaves the key unspecified raises a clarification. A ticket that requires reuse of the original key shows the decision without raising an alert.

## Development setup

Follow the [PR 1 setup and verification guide](docs/PR1_VERIFICATION.md) to install the source-backed decision panel on a development site.

See the [delivery guide](docs/PR2_DELIVERY.md) for pull-request checks and Forge development deployment.

## First milestone

Demonstrate the workflow for one component using a real Jira–Confluence case. Run a small comparison with engineers to see whether they find the applicable decision, choose the right next step, and do so faster with the app. Include aligned work to check whether the app creates unnecessary review.

See the [Decision Relay PoC change](openspec/changes/decision-relay-poc/proposal.md) for scope, design, and delivery. See [product decisions](docs/DECISION.md) for the principles that guide future changes.
