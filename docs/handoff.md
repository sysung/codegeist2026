# TicketAdvisor developer handoff

TicketAdvisor reviews Stories in one enrolled Jira backlog. **Review** shows questions about the saved Story and related work. Each numbered **View evidence** link brings that question’s supporting facts and title links to the top of **Evidence**, with the other items still available. The numbered **Back to question** link brings the question to the top of **Review**. The product owner decides whether to proceed and makes any changes in Jira.

## Get access

| What you need | Minimum access |
| --- | --- |
| Source | Read access to `sysung/codegeist2026` to clone. Get write access if you will push changes. |
| Existing Forge app | Ask the owner for the registered app ARI, target environment and test-site hostname. The **Developer** contributor role can deploy to development and staging. App administration and ownership transfer require separate access. [Forge contributor roles](https://developer.atlassian.com/platform/forge/contributors/) |
| Test site | An [Atlassian organization admin](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/#teamwork-graph-api) installs the app because it requests Teamwork Graph access. A user with global **Administer Jira** saves enrollment. Review requires **Browse Projects** and access to the relevant issues and Confluence pages. The walkthrough also uses **Create Issues**, **Edit Issues**, and **Link Issues**. [Jira scopes and user permissions](https://developer.atlassian.com/platform/forge/manifest-reference/scopes-product-jira/) |

Use an up-to-date Node.js 22 release, npm, and your own Atlassian account. Create a scoped Forge API token and enter it at the `forge login` prompt. The repo lockfile pins the Forge CLI. [Forge login setup](https://developer.atlassian.com/platform/forge/getting-started/#log-in-with-an-atlassian-api-scoped-token)

## Check out the source

From the directory where you keep projects, clone the repo and switch to the TicketAdvisor delivery branch. Record the commit you build and deploy.

```sh
git clone https://github.com/sysung/codegeist2026.git
cd codegeist2026
git switch codex/001-ticketadvisor-backlog-review
git rev-parse HEAD
npm ci
npm test
npm run build
```

The test and build commands should exit successfully. The local build writes `dist/`. Forge deploys from the resource and handler paths declared in `manifest.yml`. For the original review baseline, check out `d450a4458a0c270e20b2c41ed78e46f6f7db1f6e` in a clean checkout and use the manual enrollment instructions.

## Deploy to development

1. From the root of that checkout, run `npx forge login` and `npx forge whoami`. Confirm the account with access to the intended app and test site.
2. For the **existing app**, replace only the placeholder `app.id` in your local `manifest.yml` with the registered ARI from the owner. For an **independent app**, run `npx forge register TicketAdvisor` once. Registration writes a new ARI and starts with separate installation data. Keep the generated or supplied ARI local and preserve the placeholder in committed source. [Forge register](https://developer.atlassian.com/platform/forge/cli-reference/register/)
3. Confirm the app and environment in the developer console before deploying. Use `development` below for that target. If the owner assigned you a different development environment, substitute its name in all Forge commands.

   ```sh
   npx forge lint --environment development
   npx forge deploy --environment development
   npx forge install list
   ```

4. If the target site and environment are missing from the install list, use the [judge guide’s install commands](judge-guide.md#install-from-the-source-archive). If Forge requests approval for changes on an existing installation, add `--upgrade`. [Check or save enrollment](judge-guide.md#enroll-one-backlog), then run the walkthrough. [Forge environments](https://developer.atlassian.com/platform/forge/environments-and-versions/) · [Forge install](https://developer.atlassian.com/platform/forge/cli-reference/install/)

For an authorized CI deployment, [delivery.yml](../.github/workflows/delivery.yml) verifies PRs and accepts manual `workflow_dispatch` on `main` for the `forge-development` environment. Configure `FORGE_APP_ID` as a GitHub Actions variable and `FORGE_EMAIL` and `FORGE_API_TOKEN` as secrets for the deploying identity. [prepare-forge-deploy.mjs](../.github/scripts/prepare-forge-deploy.mjs) supplies the ARI to the workflow’s checkout. Check the run summary for the tested SHA and Forge confirmation, then check the installation and Jira panel separately.

## Where to work

| File | What it controls |
| --- | --- |
| [manifest.yml](../manifest.yml) | Jira panel, admin page, issue-created trigger, Forge LLM module and installed scopes. Jira is required. Confluence is optional for linked-page evidence. |
| [src/index.js](../src/index.js) and [src/enrollment.jsx](../src/enrollment.jsx) | Resolver, Jira admin authorization, and per-installation enrollment. The creation trigger produces an issue-only review in Forge KVS. |
| [src/advisor.js](../src/advisor.js) and [src/finding-copy.js](../src/finding-copy.js) | Enrollment, checks, [Jira link direction](rehearsal/jira-links.md), severity and owner questions. |
| [src/advisor-sources.js](../src/advisor-sources.js) and [src/atlassian.js](../src/atlassian.js) | Jira access, related-issue search, linked Confluence pages, and source rechecks with viewer permissions. |
| [src/comparison-fields.js](../src/comparison-fields.js) | Decides when Jira search and Graph should exclude [an unrelated request](rehearsal/graph-reliability.md#can-a-title-change-bring-in-the-wrong-decision). |
| [src/graph-review.js](../src/graph-review.js) | Teamwork Graph, exact field matches and AI comparison. The app [rechecks the source and link](rehearsal/graph-reliability.md) before displaying a decision. |
| [src/failure-counts.js](../src/failure-counts.js) | [Failure rates by setting](rehearsal/failure-rates.md), including invalid counts and different units. |
| [src/planning.js](../src/planning.js) | Demand questions, earlier work and saved alternatives using the saved Story and readable sources. |
| [src/ComparisonNote.jsx](../src/ComparisonNote.jsx) and [src/comparison-notes.js](../src/comparison-notes.js) | Private notes on Jira pairs, changes to either ticket and stale-save checks. |
| [src/review-questions.js](../src/review-questions.js) | Converts review results and verified sources into questions, evidence and coverage status. |
| [src/panel.jsx](../src/panel.jsx) | Review and Evidence, numbered links, Refresh and the **All good** state for a complete review with no questions. |

### What stays in Forge

- **Enrollment** persists as project, type, status and optional field IDs.
- **Dismissals** are private to one reviewer on one Story. Forge stores a hashed key and expiry for up to 12 hours. The key depends on the question, evidence and comparison note. Dismiss and Restore recheck access and rebuild the review. An outdated click cannot hide a changed question. A storage failure leaves the question visible.
- **Personal notes** keep the viewer’s choice, their reason (up to 160 characters), fingerprints of Jira inputs and an expiry in Forge storage for 12 hours. A hash of the authenticated viewer and ordered issue IDs selects the entry. Use fictional, non-sensitive text in the pilot. Notes stay out of Jira, Confluence and model prompts. Save and removal refresh the panel. A changed pair or note version can reject the edit. Simultaneous saves can still race.
- **New automatic reviews** store a revision, finding IDs and severities under the issue ID with a 12-hour expiry. No Story text is written by this path. Expiry does not retroactively remove records from earlier development builds.
- **Refresh** rereads the saved sources and keeps the selected view. The mounted panel remembers which launch sources were available on earlier reviews of the same viewer and Story. If one disappears, it marks the current review as limited. Closing the panel clears this memory. The panel does not store a refresh history.
- **Viewer review** reads live data. The model receives each Jira key, user need and outcome. A short title substitutes for a missing need. The app omits visibility rules, acceptance criteria and decision fields from the prompt. It does not persist AI output or copy it to Jira comments.

A viewer review can read the Jira resolution and short decision notes on a related Story. In Teamwork Graph, only matching audience, scope and outcome can bring in a linked page or decision history. Each surfaced pair lets the owner check for overlap. The owner records their own recommendation in Jira. [Try the related decision cases](rehearsal/comparison.md#replay-on-development-334)

The release requests `read:jira-work`, `read:graph:issue:jira`, `read:graph:project:jira`, `read:page:confluence`, and `storage:app`. Jira issue changes stay with the user. The first panel open and each refresh run a fresh viewer review. A failed Graph or model call can leave the deterministic findings available. [Forge LLM models](https://developer.atlassian.com/platform/forge/runtime-reference/forge-llms-models/) · [Teamwork Graph API](https://developer.atlassian.com/platform/teamwork-graph/api-reference/overview/)

## Troubleshoot

- **Wrong app, site, or version.** Check `app.id`, `npx forge whoami`, `npx forge install list`, and the deployment history for the target environment. Reopen Jira after deploying.
- **Enrollment or scope error.** Verify global **Administer Jira** for enrollment and compare the issue’s project, type, and status IDs with the saved values. The Scrum backlog view can contain multiple statuses.
- **Review or optional comparison unavailable.** Open the cited issue or page directly as the affected viewer. The panel shows a message when some related work could not be checked, even if there are no questions. If the problem persists, inspect `npx forge logs --environment development` for resolver, Graph or agent failures. [Forge logs](https://developer.atlassian.com/platform/forge/cli-reference/logs/)
