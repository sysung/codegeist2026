# Design

## Context

This is a greenfield Forge app. See [the proposal](proposal.md) for motivation and [the capability delta](specs/issue-decision-check/spec.md) for observable behavior. Same-site Jira and Confluence app compatibility is a Preview feature. A development install must prove the actual authorization path early. [Forge app compatibility](https://developer.atlassian.com/platform/forge/app-compatibility/)

## Goals / Non-Goals

**Goals**

- Use fresh Jira and Confluence reads under the invoking viewer’s identity.
- Return one revision-bound assessment for the issue panel and the read-only agent.

**Non-Goals**

- Persistent finding history, broad discovery, caches, and automated approval or source edits.

## Decisions

1. **Enroll by project and component.** Store one installation-scoped mapping from Jira project/component IDs to a Confluence page ID. Restrict setup to admins. The page supplies explicit decision status, stable ID, owner, scope, and designated passage. Search would add discovery and disambiguation work when one mapping covers the pilot.
2. **Read live and keep authority in the source products.** The resolver takes issue identity from trusted Forge context. Jira owns the criteria. Confluence owns the decision and its acceptance. Read as the viewer, validate both inputs, and attach source links, a fingerprint of Jira criteria and scope, and the Confluence page version. Label the observed revisions independently of links to current documents. Stored review records add retention and invalidation work, so the pilot captures sanitized before/after evidence instead.
3. **Use one check service.** `relay.check(viewer, issue)` hides scope lookup and classification. `atlassian.ts` binds viewer capabilities and parses source responses. `relay.ts` applies a pure, bounded rule for the real case and returns checked, out-of-scope, or typed unavailable results. The panel and agent format that result without reclassifying it. A verified explicit contradiction takes precedence over alignment. Omission yields clarification when it concerns an applicable rule, and unsupported evidence yields unavailable. Prefer deterministic comparison for the pilot. Revisit extraction only if the real case exposes a gap, using exact source spans and separate labeled examples.
4. **Resolve in Jira or Confluence.** The panel shows the exact passages and text equivalents for the focused relationship view. It offers source links and a copyable handoff to the decision owner. Recheck reads both sources again and only the newest request may update the panel. App-driven approval and notification would duplicate the team's review workflow.
5. **Verify the actual Rovo identity before enabling the action.** Validate an explicit issue reference within the trusted installation and use the same viewer-scoped check. A caller-supplied identity or elevated app identity would bypass the evidence access boundary. [Forge Rovo action](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/)

## CI/CD delivery

Insert CI/CD as PR 2, stacked on the Jira decision panel in PR 1. Comparison and resolution move to PR 3, followed by Rovo and the judge demo in PR 4. Keep each child based on its preceding PR while review is in progress, then land and retarget in order.

Use GitHub Actions with Node.js 22 to run `npm ci`, `npm test`, and `npm run build` automatically on pull requests, including pull requests targeting a parent branch in the stack. Commit the dependency lockfile so CI can install reproducibly. A manual deployment run on `main` must pass the checks for the same commit before publishing to Forge development.

Use the GitHub environment `forge-development` for the registered app ID variable `FORGE_APP_ID` and the secrets `FORGE_EMAIL` and `FORGE_API_TOKEN`. Validate the app ID and inject it into the run's manifest before Forge lint and deployment. This lets deployment use the registered app while the repository retains its placeholder. Scope the credentials to the deployment job. Use Forge CLI environment authentication and non-interactive deployment to the explicit `development` target. Record the commit and deployment outcome in the run evidence. [Forge CI/CD guide](https://developer.atlassian.com/platform/forge/set-up-cicd/)

GitHub requires the manual workflow to exist on the default branch before `workflow_dispatch` can run. Verify automatic checks on the stacked PR, then perform the first GitHub Actions deployment after the workflow reaches `main`. For a live check before merge, follow the existing local Forge deployment procedure from the PR branch. Initial Jira and Confluence installs and permission-changing upgrades remain manual site-admin steps. [GitHub workflow dispatch](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch)

## Caller usage
- **Jira panel.** On open, call `relay.check(viewer, issue)` using the issue identity from the resolver context. Render the outcome and cited evidence, or an unavailable message. PR 1 renders just the source-backed decision before the comparator is added.
- **Recheck.** After a source edit, call the same operation again. Clear the old verdict while checking and let only the newest request update the panel.
- **Agent.** Parse the requested Jira issue in the trusted site context, establish a viewer capability, and call the same operation. Format the resulting status and citations for the agent.

## Architecture sketch

```ts
// Only the Forge adapters can construct Viewer and bind it to an installation.
declare const viewerScope: unique symbol
type Viewer = { readonly [viewerScope]: true }
type IssueRef = { idOrKey: string }
type SourceRef = { id: string; revision: string; url: string }
type Passage = { source: SourceRef; text: string }

type Assessment =
  | { kind: 'conflict'; criterion: Passage; decision: Passage; reason: string }
  | { kind: 'clarification'; criterion?: Passage; decision: Passage; question: string }
  | { kind: 'aligned'; criterion: Passage; decision: Passage }

type CheckResult =
  | {
      kind: 'checked'
      issue: SourceRef
      decision: SourceRef
      decisionOwner: string
      checkedAt: string
      evaluatorVersion: string
      assessment: Assessment
    }
  | { kind: 'out-of-scope' }
  | { kind: 'unavailable'; reason: 'setup' | 'source' | 'no-accepted-decision' | 'unsupported' }

interface DecisionRelay {
  check(viewer: Viewer, issue: IssueRef): Promise<CheckResult>
}
```

The adapter constructs the opaque `Viewer` capability from the authenticated invocation. The browser and agent request cannot supply an account or site as authority. Internally, the app parses the current issue into criteria and the Confluence page into a scoped accepted decision before comparison. The evaluator is pure and receives only those typed values. The Jira revision is a fingerprint of the relevant criteria and scope, with the Jira update marker available for display. The Confluence revision is the page version. Source links may open the current document, so label the observed revision separately.

| Module | Responsibility |
| --- | --- |
| `relay.ts` | Own the issue check, scope lookup, accepted-decision policy, and comparison. Return one evidence-backed result. |
| `atlassian.ts` | Bind the viewer, call Jira and Confluence, parse transport formats, and capture source references and exact passages. |
| `panel/` | Render results, relationships and source actions. Manage overlapping rechecks. |
| `agent.ts` | Validate the agent input in the trusted Forge context and format the shared result. |

## Arena rationale

The cross-judge scored live reads **9/10** and stored review records **8/10**. Both candidates exposed one check operation. The selected design checks current viewer access and reads the mapped page on each request. Stored records would add retention and recovery work. A webhook-fed projection would add missed-event recovery and invalidation to a one-page lookup.

The design carries forward revision-bound results and the second candidate’s counterbalanced pilot, real-case wording check, and accessible relationship view. Record check time and evaluator version with the observed source revisions. Measure lookup latency before considering a cache, and revisit stored history if engineers need to retrieve past findings.

## Risks / Trade-offs

- Preview compatibility or consent blocks live reads → test both products on a same-site development install in PR 1, including a restricted viewer.
- Agent invocation cannot read safely as the viewer → probe early and leave the action out of release if the actual invocation fails the authorization check. Record the unmet agent milestone.
- Sources change independently → return the revisions actually assessed and reread on demand. A check represents observed revisions.
- Pilot language exceeds the bounded rule → preserve the real case’s meaning, report the gap, and evaluate extraction against separate labeled evidence before broadening. A bounded extractor using Forge LLMs is a candidate once admin consent, latency, and safe abstention are verified. [Forge LLMs API](https://developer.atlassian.com/platform/forge/runtime-reference/forge-llms-api/)
- A narrow pilot can show task-level usefulness → report paired observations and alert burden without estimating avoided incidents.

## Migration Plan

No existing data migration is needed. Install Jira first, connect Confluence on the same site, and configure the component and decision page. Verify each stacked PR at its own tip. Verify the judge sharing path on a separate site before release. If the install or authorization checks fail, keep the affected integration out of the release and preserve source records in Jira and Confluence.
