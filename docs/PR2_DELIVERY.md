# Decision Relay delivery

## Pull requests

GitHub Actions installs the committed lockfile with Node.js 22, runs `npm test`, and runs `npm run build`. This applies to every target branch, including PR #1's branch. The verify job records the tested merge commit. The deploy job is skipped on pull requests.

The npm build checks compilation. Forge packages the source referenced in `manifest.yml`.

## Configure Forge development

Private repositories need GitHub Pro, Team, or Enterprise to use deployment environments and environment secrets. [GitHub environment requirements](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

1. Register or identify the Decision Relay Forge app. Use an Atlassian account authorized to deploy that app and create its scoped API token. [Forge authentication](https://developer.atlassian.com/platform/forge/set-up-cicd/)
2. In GitHub repository settings, create the `forge-development` environment. Under deployment branches and tags, allow the branch `main` only.
3. Set environment variable `FORGE_APP_ID` to the full registered app ARI, for example `ari:cloud:ecosystem::app/12345678-abcd-4321-8123-123456789abc`. Set environment secrets `FORGE_EMAIL` and `FORGE_API_TOKEN`. The example shows the format. Use the ARI from your app registration.

The workflow substitutes the registered ID in the deployment runner's manifest. The committed manifest retains the placeholder. For a pre-merge live check, use the local registration, deployment, and installation procedure from the PR branch. [PR 1 verification guide](PR1_VERIFICATION.md)

## Deploy from main

Once the workflow is on `main`, go to **Actions → Decision Relay delivery → Run workflow**, choose `main`, and dispatch. Both jobs check out the commit selected at dispatch. After tests and build pass, the deploy job prepares the manifest and runs these commands with the locked Forge CLI.

```sh
./node_modules/.bin/forge settings set usage-analytics false
npm run lint:forge -- --environment development
./node_modules/.bin/forge deploy --environment development --non-interactive
```

Install the app into Jira and Confluence manually when needed. A site admin handles permission-changing upgrades. Record live authorized and restricted viewer observations using the [PR 1 verification guide](PR1_VERIFICATION.md).

## Read results and recover

Record the run URL, attempt, checked commit, environment, and Forge deployment version when available. Use the configure-and-publish summary to identify the stage reached and whether the Forge CLI confirmed publication. Resolve missing settings, authentication, lint, or approval errors before retrying. Handle any CLI approval explicitly for the reported requirement.

If Forge may have accepted publication before a failure, inspect development deployment history before retrying. Record any uncertainty and confirm which commit the retry will use. A rerun uses the original commit and can publish another version. Dispatch a fresh run to select the current `main` commit.

GitHub serializes hosted deployment jobs. A newer request can replace a pending job, and an active job can finish. Coordinate local deployments with hosted runs because local Forge commands operate outside GitHub's concurrency group.
