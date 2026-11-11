# Tasks

Verify each PR at its own commit and record the build, setup, viewer role, source revisions, and observed results. Stack PR 2 on PR 1, PR 3 on PR 2, and PR 4 on PR 3 while they are in review. Land in order and retarget each child after its parent lands. If a parent was squash-merged, rebase the child to keep only its own changes.

## 1. PR 1 · Put the governing decision in Jira

**Business value.** An engineer can find the applicable accepted decision from the Jira issue.

### Implementation

- [ ] 1.1 Scaffold the Forge issue panel and resolver, declare same-site product compatibility and read scopes, and verify the build and Forge lint pass.
- [x] 1.2 Add admin-only project/component and page enrollment. Document the Confluence decision template and verify that a non-admin attempt leaves the mapping unchanged.
- [ ] 1.3 Bind Jira and Confluence reads to the authenticated viewer. Verify the panel shows the accepted passage, owner, observed revision, and source link for the enrolled issue.

### Verification

- [ ] 1.4 Install on a development site and connect Confluence. Compare the displayed passage and revision with the live page. Test an unrelated component, an inactive decision, disconnected Confluence, and a second issue editor with no page access after an authorized check. Verify restricted evidence stays hidden.
- [ ] 1.5 Probe viewer-scoped Jira and Confluence reads from an actual Rovo invocation on the development site, including denied access. Record whether PR 4 can safely enable the action.

**Exit criteria.** The live Jira panel shows the expected source-backed decision to the authorized editor and withholds it from the restricted editor. The Jira–Confluence read path is verified before comparison work starts. The agent probe outcome is recorded separately.

## 2. PR 2 · Test, build, and deploy

**Business value.** Contributors get automatic validation, and a maintainer can publish a checked commit to the development installation.

Use the focused [PR 2 implementation and verification plan](../2-pr2-ci-cd/tasks.md) for execution details and evidence. The items below track that PR's place in the full product stack.

### Implementation

- [x] 2.1 Add GitHub Actions pull-request checks using Node.js 22, a committed dependency lockfile, `npm ci`, `npm test`, and `npm run build`. Verify the checks run for PR 2 targeting PR 1 and that a failed check fails the workflow.
- [x] 2.2 Add manual deployment restricted to `main`, dependent on successful checks for the same commit. Use `forge-development` with the `FORGE_APP_ID` variable and `FORGE_EMAIL` and `FORGE_API_TOKEN` secrets. Validate and inject the registered app ID into the run's manifest, run Forge lint, and deploy non-interactively to Forge development. Verify workflow syntax and that automatic PR runs cannot start the deploy job.
- [x] 2.3 Document environment setup, app registration, the manual trigger, deployment evidence, and failure recovery. Preserve manual initial installs and permission-changing upgrades for Jira and Confluence. Verify the guide explains the default-branch prerequisite and the existing local Forge deployment procedure for a pre-merge live check.

### Verification

- [ ] 2.4 On the stacked PR, record passing tests and builds and verify that deployment is skipped. After the workflow reaches `main` and the environment is configured, manually deploy and record the checked commit and Forge development deployment outcome. Verify a failed prerequisite check prevents publishing.

**Exit criteria.** PR checks pass on the stacked branch. After merge, the manual workflow publishes the checked `main` commit to Forge development using the configured app identity. Record pre-merge checks and the post-merge deployment separately.

## 3. PR 3 · Flag and resolve disagreements · Core PoC

**Business value.** An engineer can distinguish an explicit conflict from a missing detail and confirm their correction before coding.

### Implementation

- [ ] 3.1 Select a shareable real Jira–Confluence case, confirm its expected outcome with someone who knows the component, and document the decision and Jira criteria format. Keep the payments rehearsal separate from real evidence.
- [ ] 3.2 Implement the bounded comparator and exact excerpt mapping. Verify conflict, omission, alignment, unrelated criteria, mixed clauses, and unsupported evidence against a decision table and separately labeled real-case wording.
- [ ] 3.3 Show cited evidence, accessible source relationships, next steps, and a copyable review handoff. Verify the panel displays the exact passages and the relationship is understandable with keyboard navigation and a screen reader.
- [ ] 3.4 Add Recheck with newest-request precedence. Verify that a late response cannot restore an older result and that a failed check clears prior evidence.

### Verification

- [ ] 3.5 On Forge, record the issue’s conflict, edit its criteria to resolve it, and recheck to see the finding clear. Change or withdraw the Confluence decision and recheck again. Verify the observed revisions, clarification and alignment states, and behavior after timeout or permission revocation.

**Exit criteria.** The Jira correction and recheck work end to end on a live install with cited before-and-after evidence. The core PoC is usable without an agent. The verified workflow is ready for the engineer comparison.

## 4. PR 4 · Share the result with agents and prepare the judge demo

**Business value.** Engineers can retrieve the same cited decision through an agent, and judges can reproduce the workflow on a fresh install.

### Implementation

- [ ] 4.1 Use the PR 1 probe to gate the read-only Rovo action. If viewer-scoped access is verified, accept an explicit issue reference and expose the shared result with citations. Verify actual invocation for invalid references, restricted issues and restricted decisions. If unsafe, omit the action and document the unmet milestone.
- [ ] 4.2 Write the judge setup and rehearsal instructions. Verify that an admin can use the sharing link on a separate site with Jira and Confluence and reproduce the PR 3 journey.

### Verification

- [ ] 4.3 In a real Rovo session, compare the tool result and answer with the Jira panel for the same revisions, then edit the issue and verify both reflect the change. Record the authorization blocker instead if the action cannot be released.
- [ ] 4.4 Run the real case and small engineer comparison. Aim for 4–6 engineers and alternate comparable tasks with and without the app. Record decision and next-step correctness, time, missed conflicts, unnecessary alerts, incomplete attempts, and the actual sample size. Keep evaluation examples separate from detector tuning. Use a shareable or sanitized copy for the public demo and record any sanitization.
- [ ] 4.5 Capture the build and revisions, judge install link, setup instructions, pilot limitations, and a public demo under five minutes. Verify that the links and demo match the installed candidate and submission requirements.

**Exit criteria.** The judge installation reproduces the core PoC, and the real case and comparison evidence are recorded. Agent parity and denied-access behavior pass for an enabled action. If the action is withheld, the submission identifies the unmet agent milestone.
