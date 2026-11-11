# PR 2 delivery design

## Context

See the [proposal](proposal.md) for motivation and the [delivery spec](specs/development-delivery/spec.md) for behavior. The repository has Node.js 22 npm commands, a committed lockfile resolving Forge CLI 14.2.0, and no tracked Actions workflows. `npm test` runs Node's test runner. `npm run build` uses esbuild and writes ignored `dist` bundles. The Forge manifest references `src/panel.jsx`, `src/enrollment.jsx`, and `index.handler`, so Forge deploy packages source from the checkout.

The runtime flow is panel invocation, resolver binding to trusted Forge context, `relay.check`, viewer-scoped Jira/Confluence reads, and result rendering. Delivery wraps those entry points. Existing product permission and installation checks remain evidence in the broader PoC plan.

GitHub repository metadata confirms the default branch is `main`. PR 2 will target `codex/decision-relay-pr1`. The parent [stack plan](../1-decision-relay-poc/tasks.md) puts comparison in PR 3 and Rovo/demo in PR 4.

## Goals / Non-Goals

The design makes the validated commit, privileged deployment boundary, and publication outcome visible in one workflow. It reuses the existing npm commands and confines manifest configuration to a disposable runner checkout. Product scope and live acceptance remain defined by the parent PoC.

## Usage

A contributor opens or updates a PR against any repository branch, including PR 1's branch. The `verify` job installs locked dependencies, runs tests, and compiles the app without deployment settings.

After the workflow reaches `main`, a maintainer configures GitHub environment `forge-development` with deployments restricted to branch `main`. Set variable `FORGE_APP_ID` to the full registered app ARI, such as `ari:cloud:ecosystem::app/12345678-abcd-4321-8123-123456789abc`. Set secrets `FORGE_EMAIL` and `FORGE_API_TOKEN` for the authorized deploying account. The sample ARI illustrates format only.

The maintainer selects **Decision Relay delivery**, chooses `main`, and runs the workflow. It verifies the dispatch commit, then publishes that source revision with the configured app ID. The Actions summary and Forge output supply the deployment evidence.

For a live check before merge, follow the local Forge procedure in `openspec/changes/1-decision-relay-poc/PR1_VERIFICATION.md` from the PR branch. Initial Jira and Confluence installations and permission-changing upgrades are manual administrator actions. Manual hosted dispatch becomes available once the workflow exists on the default branch. [GitHub event reference](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch)

## Shape

| Planned file | Responsibility |
| --- | --- |
| `.github/workflows/delivery.yml` | PR/manual events, exact checkout, validation sequence, deploy dependency, environment, concurrency, and outcome summary |
| `.github/scripts/prepare-forge-deploy.mjs` | Validate deployment inputs and replace the known manifest app ID in the runner workspace |
| `test/prepare-forge-deploy.test.js` | Exercise that CLI with dummy inputs and temporary manifests through the existing Node test runner |
| `openspec/changes/2-pr2-ci-cd/PR2_DELIVERY.md` | Environment setup, trigger, bootstrap, manual installation, evidence, and recovery |
| `README.md` | Link contributors to the delivery guide |

Actions' event, ref, SHA, job result, and environment bindings are the core data structures. There is one hosted verification sequence and one publication path. The helper has one CLI entry point and private internals. No new product classes or deployment state service are needed.

### Workflow sketch

This is pseudocode for implementation. Resolve real compatible action releases and digests when applying the change.

```yaml
name: Decision Relay delivery
on:
  pull_request: {}  # all base branches
  workflow_dispatch: {}
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - name: Check manual eligibility
        run: <reject workflow_dispatch unless ref equals refs/heads/main>
      - uses: actions/checkout@<verified-release-digest>
        with:
          ref: ${{ github.sha }}
          persist-credentials: false
      - run: <assert HEAD equals github.sha>
      - uses: actions/setup-node@<verified-release-digest>
        with:
          node-version: '22'
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - run: <record checked SHA and check outcome>
  deploy:
    needs: verify
    if: >-
      github.event_name == 'workflow_dispatch' &&
      github.ref == 'refs/heads/main' &&
      needs.verify.result == 'success'
    runs-on: ubuntu-latest
    environment: forge-development
    concurrency:
      group: decision-relay-forge-development
      cancel-in-progress: false
    steps:
      - uses: actions/checkout@<same-verified-release-digest>
        with:
          ref: ${{ github.sha }}
          persist-credentials: false
      - run: <assert HEAD equals github.sha>
      - uses: actions/setup-node@<same-verified-release-digest>
        with:
          node-version: '22'
          cache: npm
      - run: npm ci
      - name: Configure and publish
        env:
          FORGE_APP_ID: ${{ vars.FORGE_APP_ID }}
          FORGE_EMAIL: ${{ secrets.FORGE_EMAIL }}
          FORGE_API_TOKEN: ${{ secrets.FORGE_API_TOKEN }}
        run: |
          <fail-fast shell and failure-stage summary handling>
          node .github/scripts/prepare-forge-deploy.mjs
          ./node_modules/.bin/forge settings set usage-analytics false
          npm run lint:forge -- --environment development
          ./node_modules/.bin/forge deploy --environment development --non-interactive
          <record confirmed publication only after command success>
```

Pass event/ref/SHA values through environment variables when shell commands need them. The eligibility check has a clear error for a non-main manual attempt. Default `needs` behavior blocks deploy when verification fails, is skipped, or is cancelled. Dependency installation precedes the credential-bearing step. Configure errors fail before any Forge invocation.

For PR events, `github.sha` is the tested merge revision. For manual dispatch, both jobs check out the immutable selected main commit. An advancing branch cannot change the deployed source underneath the run. The intentional `app.id` substitution is recorded separately from the checked SHA. A green PR check is independent from the fresh same-run checks used for manual publication. [GitHub event semantics](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)

### Manifest preparation sketch

```js
// CLI usage: node .github/scripts/prepare-forge-deploy.mjs
// Private signature, with process.env and filesystem as boundary inputs.
async function prepareDeploymentManifest() {
  throw new Error('not implemented');
}
// Validate all inputs before writing. Change one known app.id scalar.
// Fail nonzero with configuration names, preserving every other byte.
```

Accept a full `ari:cloud:ecosystem::app/<UUID>` ARI with an 8-4-4-4-12 hexadecimal UUID. Reject missing/blank inputs, padded or malformed IDs, bare UUIDs, the literal all-zero UUID, and the tracked placeholder `00000000-0000-4000-8000-000000000000`. Compare placeholder UUIDs case-insensitively. Require nonblank email and token without displaying their values. Syntax validation establishes format. Actual app registration and account authorization are verified by Forge.

Use a narrowly guarded replacement for the current manifest layout. Require exactly one top-level `app` block and one expected placeholder `id` scalar within it. Reject absent, unexpected, duplicate, or ambiguous layouts unchanged. Replace only the known scalar, preserving every unrelated byte. Keep validation and substitution together in the helper. Test through its CLI in temporary working directories with dummy credentials. This bounded format avoids a new YAML dependency. A future manifest-layout change must update this boundary and its tests together.

## Decisions

1. Use one workflow with a native `needs` edge. Both events share the same verification recipe and publication is bound to that run's result. A separate CI caller, manual caller, and reusable verifier add three-file wiring for the same capability.
2. Use isolated checkouts of one SHA. Reinstall from the committed lockfile in the deploy job. The only shared mutable target is Forge development, which is serialized. Source workspaces remain independent, following Separate Before Serializing Shared State.
3. Expose credentials only to deployment preparation/lint/publication. The job binds to `forge-development`, whose branch policy also permits only `main`. Authenticate through the two Forge environment variables. [Forge CI/CD guide](https://developer.atlassian.com/platform/forge/set-up-cicd/)
4. Run Forge lint with the explicit development environment after identity injection. Preserve deployment checks and report any required approval for manual handling. Configure runner-local analytics to `false` to avoid a first-run prompt. Verify these commands against the locked CLI during apply. [Forge deploy reference](https://developer.atlassian.com/platform/forge/cli-reference/deploy/)
5. Keep publication outcomes distinct. Record checked SHA, run URL/attempt, requested environment, failure stage, whether publication began, and confirmed or uncertain result. Preserve the original command exit status when writing failure summaries. Secret values and environment dumps stay out of evidence.

## Synthesis decision

Arena compared two completed candidates using the configured Sol and Astra architect runners. Candidate A used one workflow, two jobs, and a bounded manifest helper. Candidate B used separate CI and deployment callers with a zero-input reusable verifier and a YAML parser helper. Neither candidate dropped out.

| Criterion, maximum 5 | A, parent | B, parent | A, cross-judge | B, cross-judge |
| --- | --- | --- | --- | --- |
| Commit binding and dispatch eligibility | 5 | 5 | 5 | 5 |
| Credential and app identity boundary | 5 | 5 | 5 | 5 |
| Failure and concurrency behavior | 4 | 5 | 5 | 5 |
| Repository compatibility and stack | 5 | 5 | 5 | 5 |
| Verification quality | 4 | 4 | 4 | 5 |
| Interface depth and maintenance | 5 | 3 | 5 | 3 |
| Total, maximum 30 | 28 | 27 | 29 | 28 |

These are qualitative design scores. The parent and independent Astra cross-judge selected A. Its full check-to-deploy dependency is visible in one file. Graft B's environment restriction to `main` and its operational verification details, including first-run CLI configuration, controlled negative tests, failure-stage summaries, and uncertainty handling.

Reject B's extra workflow wiring and parser dependency for the current fixed manifest. Both candidates converged on exact SHA checkout, environment isolation, manual-only publication, source packaging, and honest retry semantics. The red-flags screen found no split workspace ownership or duplicated verification recipe in A. Its bounded helper owns configuration validation and mutation together. B's reuse interface has zero inputs and outputs, but still requires a longer file trace.

The review also clarified that the checked commit supplies the sources while the configured app identity is an intentional workspace mutation. A same-run retry retains its original SHA. Repeating all checks can be useful operationally, but is not required to maintain that SHA binding.

Planning verification passed `openspec validate --all --strict` for both active changes and the synced product spec. Artifact readback confirmed all four focused artifacts, 14 pending tasks, seven delivery requirements, 17 delivery scenarios, and resolving local Markdown links. The synced product requirements and scenarios match their delta. Workflow execution and live publication remain verification tasks for apply and post-merge.

## Tradeoffs accepted

- Two `npm ci` executions in a manual run give each job a fresh isolated workspace from the same lockfile.
- Deploy-only Forge lint lets contributors run tests and builds without a Forge account or registered app ID.
- Strict manifest-layout validation keeps the helper small and dependency-free, at the cost of an explicit update when that layout changes.
- Job-level serialization protects active publication. Default GitHub pending-job replacement can supersede an older queued request, and dispatch order does not guarantee deployment order. [GitHub concurrency reference](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)

## Risks / Trade-offs

- A timeout can happen after Forge accepted a deployment. Inspect sanitized logs and Forge deployment history before deciding to retry. Record uncertainty when platform evidence cannot identify the source revision. A repeat deploy can create another version.
- GitHub concurrency governs hosted jobs in this repository. Coordinate local pre-merge deployment with hosted activity because the local CLI bypasses that group.
- A valid ARI can identify an app the configured account cannot access. The first hosted lint/deploy verifies that external permission after environment setup.
- Approval rules can block a new version. Preserve the CLI error and use a reviewed manual procedure for the specific requirement.
- Passing npm checks proves test and compilation results. Runtime authorization, product consent, and the actual published app require live observations from the existing guide.

## Migration Plan

1. During apply, create a PR 2 branch from `codex/decision-relay-pr1`, carrying the approved planning edits. Keep the committed lockfile. Implement the listed workflow, helper, tests, and guide. Open PR 2 against PR 1's branch and record its hosted checks.
2. Land the stack in order. Retarget PR 2 after PR 1 lands and rebase if the parent was squash-merged, as described in the parent plan.
3. Configure the registered app and `forge-development` environment. Confirm the default branch remains `main` and inspect existing required-check names before changing any check labels or protection settings. Resolve compatible action digests during implementation.
4. Once the workflow reaches `main`, dispatch its first hosted deployment, record the checked SHA and actual Forge outcome, and run the installed-app smoke checks after any required manual installation/upgrade.
5. If a publication is uncertain, inspect Forge history before retry. For a deliberate source rollback, restore a known-good revision through the normal PR-to-main path and dispatch after its checks pass. Preserve site data and record the new deployment version.

## Verification plan

Use the task checklist for execution. Keep each result labeled as local, hosted PR, or hosted deployment/live. Prove It Works requires readback from the actual artifact or system at each tier.

| Evidence tier | Cases | Required result |
| --- | --- | --- |
| Local | Node 22 installation, existing tests/build, workflow lint | Commands pass, workflow syntax is valid, lockfile and tracked placeholder are preserved |
| Local | Missing/blank/malformed/bare/zero/placeholder app IDs, missing credentials, ambiguous manifest | Preparation fails unchanged with value-free errors and no Forge invocation |
| Local | Valid full ARI | Exactly the app ID scalar changes in a temporary manifest, with byte-for-byte preservation elsewhere |
| Local | Test/build failure, lint failure, deploy failure, summary failure path | Controlled fixtures/stubs fail the intended stage, later publication is blocked as applicable, original error status survives, dummy secrets stay absent from logs |
| Local | Event/ref and dependency graph review | Any PR base can validate, only manual main can enter deploy, both jobs use event SHA, checks have no environment secrets |
| Hosted PR | Actual PR 2 targeting PR 1 | `verify` runs on the tested merge SHA and `deploy` is skipped, final proposed revision is green |
| Hosted PR | Controlled failing revision, then restored revision | A failing test or build produces a failed check, followed by a green final revision |
| Postmerge | First manual main dispatch | Same-run tests/build and Forge lint pass, deploy succeeds, summary identifies checked SHA, target and actual CLI result |
| Postmerge | Non-main dispatch with the reviewed workflow | Clear eligibility failure, deployment skipped, no development environment access |
| Postmerge | Main advances after dispatch | Both checkouts remain on the captured event SHA, verified by assertions and run metadata |
| Hosted concurrency | Two eligible requests in a controlled window | Deploy intervals do not overlap, a new request preserves the active job, pending replacement is reported honestly |
| Recovery | Failure after potential publication | Follow the history-inspection procedure, label uncertain observations and document the deliberate retry decision |
| Installed app | Manual Jira/Confluence install or upgrade, then live panel | Observe the authorized decision result and restricted-viewer behavior through the existing PR 1 checklist |

Use local fixtures and static assertions for exhaustive negative cases. Capture hosted failures when they occur or through a controlled disposable revision. Avoid changing operational secrets or publishing extra app versions solely to manufacture every failure case. A simulated failure remains labeled simulation. Evidence collection for hosted deployment starts after merge, while the focused change stays active until its required verification is complete.

## Next implementation step

Apply `2-pr2-ci-cd` to build the bounded manifest-preparation helper and its CLI regression checks, then add the workflow and guide against this sketch.
