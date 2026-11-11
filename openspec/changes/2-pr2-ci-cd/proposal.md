# PR 2 CI/CD

## Why

Decision Relay currently relies on local commands for validation and deployment. Before comparison and agent features land, contributors need repeatable pull-request checks and a maintainer needs a manual way to publish a checked commit to Forge development.

## What Changes

- Add automatic tests and builds for pull requests, including pull requests targeting another branch in the review stack.
- Add manual deployment from `main` to Forge development after checks pass for the same commit.
- Configure the registered app identity and Atlassian credentials through the `forge-development` GitHub environment, with app ID injection confined to the deployment workspace.
- Document setup, failure recovery, deployment evidence, manual installation and permission upgrades, and local pre-merge live checks.
- Deliver this as PR 2 based on `codex/decision-relay-pr1`. The broader [delivery plan](../1-decision-relay-poc/tasks.md) assigns comparison work to PR 3 and Rovo/demo work to PR 4.

## Capabilities

### New Capabilities

- `development-delivery` — Validate proposed app revisions and let a maintainer publish a checked `main` revision to the registered Forge development app with traceable outcomes.

### Modified Capabilities

## Impact

The implementation will add GitHub Actions workflow configuration and a deployment setup guide, reuse Node.js 22 and the existing npm commands and committed lockfile, and add focused configuration validation only where needed. Existing Forge source entry points remain the inputs to deployment. The repository's placeholder app ID is replaced only in the deployment workspace. This change requires a registered app and GitHub environment configuration before live deployment can succeed.

The first hosted deployment is verified after the workflow reaches `main`. PR checks and optional local Forge deployment provide pre-merge evidence. This proposal creates the implementation and verification plan. Hosted workflow results and successful Forge publication remain evidence to collect during apply and after merge.
