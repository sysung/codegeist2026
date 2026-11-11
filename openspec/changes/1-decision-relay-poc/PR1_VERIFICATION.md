# PR 1 setup and verification

Use a development site with Jira and Confluence on the same Atlassian site. Use a Jira administrator and two issue editors. Give one editor access to the Confluence decision and restrict the page or space so the other editor cannot open it directly. Use test content.

## 1. Build and install

Install the Forge CLI globally under a [supported Node.js version](https://developer.atlassian.com/platform/forge/changelog/). From the repository root, run:

```sh
npm ci
npm test
npm run build
forge --version
forge login
forge register "Decision Relay"
forge lint
forge deploy -e development
forge install -e development
```

Run registration once for a new development app. It replaces the placeholder ID in `manifest.yml`. If you already have a registered Decision Relay app, use its app ID. Choose the development site and install into Jira first. Run `forge install -e development` again, select the same site, and select Confluence. Complete any user consent prompts when opening the app. [Forge registration](https://developer.atlassian.com/platform/forge/cli-reference/register/) · [Same-site installation](https://developer.atlassian.com/platform/forge/migrating-a-forge-app-to-support-multiple-atlassian-apps/)

### Check what Forge deployed and what the site installed

From the repository root, with the registered app ID in your local manifest:

```sh
forge version list -e development
forge install list
```

The first command lists the app's development major versions. The second lists the sites and products where the app is installed and their installed major version. If it reports no installations, install the app before testing the panel. For the installed major and minor version, open **Developer Console → Decision Relay → Monitor → Installations**. For publication history, use **Build → Deployments**. The npm version in `package.json` describes the local package. Forge assigns its own versions. [Forge app versions](https://developer.atlassian.com/platform/forge/versions/)

## 2. Create and enroll a decision

1. In a company-managed Jira project, create a component and assign it to a test issue. While signed in, open `https://<site>.atlassian.net/rest/api/3/issue/<issue-key>?fields=project,components`. Copy `fields.project.id` and the desired entry’s `id` under `fields.components`.
2. In Confluence, create a page and enter these six lines as separate top-level text paragraphs. Press Enter after each line. Replace the example Jira IDs. Keep the status exactly `Accepted` for the first check.

   ```text
   Decision ID: PAY-ADR-01
   Status: Accepted
   Owner: Payments Architecture
   Jira project ID: 10001
   Jira component ID: 10002
   Decision: Payment retries must reuse the original idempotency key.
   ```

3. Publish the page and copy its numeric page ID from the URL. Restrict its view access for the test.
4. As a Jira administrator, open **Jira settings → Apps → Decision Relay**. Enter the Jira project ID, Jira component ID, and Confluence page ID. Select **Save enrollment** and reload the page to confirm the saved values.

## 3. Verify the issue panel and enrollment

Run these checks against the deployed build and record the outcome, the issue key, the source revision where visible, and the account role. Keep restricted content out of shared evidence.

| Check | What to do | Expected |
| --- | --- | --- |
| Authorized editor | Open the enrolled issue and add or open **Decision Relay** in the issue view. Follow the Confluence link and inspect page history. | The panel shows the decision ID, exact passage, owner, and current page revision. The link opens the mapped page. |
| Restricted editor | After the successful check, sign in as the other Jira editor in a separate browser profile. Confirm the decision page is restricted, then open the same panel. | Evidence is unavailable. The restricted title, passage, decision ID, and link are absent. |
| Other component | Open a Jira issue without the enrolled component. | The panel reports it is outside the enrolled component. |
| Inactive decision | Change the page status line to `Status: Proposed`, publish, and reload the issue panel. Restore `Status: Accepted` afterward. | The panel indicates there is no current accepted decision. |
| Disconnected Confluence | On the development site, disconnect the optional Confluence app and open the enrolled issue. Reconnect Confluence afterward. | The panel reports evidence unavailable and prompts the viewer to check access and the connection. |
| Non-admin enrollment | With a non-admin Jira editor, check that the admin page is unavailable. Run `npm test` to exercise the resolver service's denied-write behavior. Then reload enrollment as an admin. | The non-admin has no setup access and the stored mapping is unchanged. |

PR 1 passes its live panel exit when the authorized and restricted viewer outcomes are observed on the same installation. The payment criteria in the test issue have no effect on the result at this stage.

## 4. Probe Rovo separately

Use a disposable development copy or environment with Rovo enabled. Add a temporary read-only [Forge Rovo action](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/) with an explicit numeric Jira issue ID input. Bind the action to the same viewer-scoped sources and enrollment store used by the Jira resolver. Have it return only the result kind from the issue check so that the probe discloses no excerpts. Keep the probe out of the app manifest after testing.

Invoke the action in Rovo as the authorized editor, then as the restricted editor. Confirm it really invoked the Forge function and record whether the authorized result was `decision` and the restricted result was `unavailable`. Also try an issue the viewer cannot read. Record the probe as blocked if the real action context cannot obtain viewer-scoped reads. Keep that result separate from the Jira panel exit.
