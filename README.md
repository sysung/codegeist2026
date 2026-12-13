# TicketAdvisor

TicketAdvisor helps a product owner decide whether a backlog Story is worth refining. When Jira saves a Story in the configured backlog, the Forge app automatically prepares six checklist findings and a provisional **Go**, **Clarify** or **No-go**. Open the Story’s TicketAdvisor panel to review related Jira work and linked Confluence evidence with your own permissions. You choose what to do next.

## Install TicketAdvisor into Jira

The Campus Commons development sandbox already runs TicketAdvisor. To see an example, open the [event-bookmark Story](https://one-atlas-rqpr.atlassian.net/secure/ViewIssue.jspa?id=66406) and choose **View app actions → TicketAdvisor**. To try your own Story there, skip to [Run your first Jira review](#run-your-first-jira-review).

You need Node.js 22, npm, an Atlassian developer account and a Jira Cloud development site you administer. Use Confluence on the same site to check linked pages. The repository includes the Forge CLI. [Atlassian Forge setup](https://developer.atlassian.com/platform/forge/getting-started/)

1. Check out the TicketAdvisor branch or its merged revision. From the repository root run:

   ```sh
   npm ci
   npm test
   npm run build
   npx forge login
   npx forge whoami
   ```

2. Choose the app identity. For a new installation under your developer account, run `npx forge register TicketAdvisor` once and select your developer space if prompted. For an existing app, put its registered app ARI in the local `manifest.yml` under `app.id`. The checked-in all-zero placeholder is for redistribution. Keep the registered ID local.

3. Deploy to the development environment and install on your site. Substitute your site hostname below. Follow the CLI prompts to review the permissions. An existing installation uses `--upgrade` on the corresponding install command.

   ```sh
   npx forge lint --environment development
   npx forge deploy --environment development
   npx forge install --environment development --product jira --site YOUR-SITE.atlassian.net
   npx forge install --environment development --product confluence --site YOUR-SITE.atlassian.net
   npx forge install list
   ```

4. Open **Settings → Marketplace apps → TicketAdvisor** in Jira. Enter the Jira project ID, Story type ID and Backlog status ID, then choose **Save enrollment**. Look for **Enrollment saved**. On another site, open a representative backlog Story and visit `/rest/api/3/issue/ISSUE-KEY?fields=project,issuetype,status` on your Jira hostname to find these IDs. If more than one field is named Acceptance Criteria, enter the desired `customfield_…` ID. The Campus Commons sandbox uses these values.

   | Setting | Value |
   | --- | --- |
   | Project | `10266` |
   | Story type | `10022` |
   | Backlog status | `10032` |
   | Acceptance Criteria | `customfield_10594` |

## Run your first Jira review

1. Open the enrolled project. Select **Create**, choose **Story**, leave it in **Backlog**, and give it a summary such as **Let students add a LinkedIn profile URL**.
2. In **Description**, write what students need and why. For example, “As a student, I want to share an optional LinkedIn URL so that classmates can find me outside Campus Commons.” Put observable behavior in **Acceptance Criteria** or under an **Acceptance criteria** heading. A partial story is enough for your first run.
3. Save the Story. Open it and choose **View app actions → TicketAdvisor** beneath the summary. On first use, Jira may ask for consent. Look for **Prepared automatically when this story was saved** beside the issue-only verdict. If you opened the panel before the creation event finished, choose **Rerun saved Story review** after a short wait.
4. Read the verdict and the question behind each incomplete check. Open cited Jira issues and Confluence pages. Compare audience, outcome and scope before treating a candidate as a duplicate. To add decision evidence, add a same-site Confluence page link to the description or the issue’s web links. A page URL with a numeric page ID works; copying the page link from its full page view is safest.
5. Choose your next action. You can refine or schedule the Story, clarify an assumption, reuse other work, defer it or proceed despite a warning. Save any edits and choose **Rerun saved Story review**. TicketAdvisor never changes the workflow or requires acknowledgment.

### Compare with Teamwork Graph

1. Open the panel and read **Start here** for the first suggested action. **Critical warnings** show a verified constraint or an owner-recorded stop. **Warnings** show questions or evidence worth checking. Green **Checks met** confirm that the Story supplies the inputs for that check. Each open finding shows its reason and a next step.
2. Choose **Review with Teamwork Graph and AI** for a second pass. TicketAdvisor checks up to 12 recent Graph work items from the enrolled Jira project, removes candidates already found by the Jira review, and rereads any remaining Jira issues as the current viewer.
3. Compare the two candidate counts. The agent suggests a next action per check and may flag additional work with a reason. Open cited work under **Sources** to verify shared outcomes or dependencies before deciding whether to reuse it. Zero additional candidates describes this bounded search.

The optional review uses an Atlassian-hosted model on demand. An existing installation requires a major-version upgrade to approve the read-only Graph scopes and model access. Model calls are metered. The checklist and its verdict run independently of the model. [Graph scopes](https://developer.atlassian.com/platform/teamwork-graph/scopes/) · [Forge model pricing](https://developer.atlassian.com/platform/forge/runtime-reference/forge-llms-api-pricing/)

### What the checklist reads

```mermaid
flowchart TD
  save["Author saves a backlog Story"] --> event["Jira sends the creation event"]
  event --> auto["TicketAdvisor checks the saved Story"]
  auto --> store["Private checklist and provisional verdict"]
  open["Product owner opens TicketAdvisor"] --> view["Read the current Story and accessible sources"]
  store --> panel["Jira panel shows six findings and a recommendation"]
  view --> panel
```

The PoC recognizes a standard “As a … I want … so that …” story and named lines or rich-text headings. A field named **Acceptance Criteria** also works. Unstructured prose may contain information the rules cannot recognize. Use these labels when you want a reproducible review.

| Question | Inputs the rules recognize |
| --- | --- |
| Who needs this and why? | User need, Audience, Outcome |
| Has it been tried or delivered? | Existing work, Prior decisions, related issues and linked pages |
| Why choose this approach? | Alternatives, Risks |
| What would demonstrate success? | Acceptance criteria, Validation, Success threshold |
| What challenges our assumptions? | Evidence, Counterevidence |
| Who can use it and what is uncertain? | Visibility, Uncertainty |

**Go** means the story supplies the checklist inputs. In the viewer review, bounded discovery must also finish without a candidate requiring comparison. **Clarify** identifies missing or unverified information or related work worth reading. **No-go** applies when the owner explicitly records `Owner recommendation: No-go` or a current, scoped date constraint conflicts with the proposal. All three are advisory. A purportedly novel idea still needs evidence that it helps someone.

### Evidence and troubleshooting

- The creation review reads only the triggering Story and stores its result privately in Forge. The panel reads related sources as the current viewer. The Jira search checks up to four title terms and screens keyword hits for title overlap before reading their linked evidence. Explicit issue links bypass that screen. The optional Graph review can recover differently worded candidates from the enrolled project.
- For a pilot, use **Validation** to name the user outcome you’ll observe and **Success threshold** to say what result would justify continuing. For a LinkedIn profile link, successful URL opening is an acceptance check. A pilot could ask whether classmates found the right person and require at least three of five participants to do so without help.
- For a machine-checkable commitment, put **Status: Accepted**, **Owner**, **Audience**, **Scope**, and **Not before: YYYY-MM-DD** on the same current Confluence page. The Story needs the same declared Audience and Scope and a **Proposed date**. A superseded record requires owner review. Other obligations need human interpretation.
- **No panel or no creation marker.** Check the environment and site in `npx forge install list`, confirm the three enrollment IDs, and create a new Story after saving enrollment. Check developer logs with `npx forge logs -e development`. The on-demand panel alone does not prove event delivery.
- **Forge rejects the token.** Run `npx forge login` locally with your Atlassian developer credentials, confirm `npx forge whoami`, and retry. Jira connector access and Forge developer authentication are separate. [Forge login](https://developer.atlassian.com/platform/forge/cli-reference/login/)

[Product-owner decision roadmap](docs/DECISION.md) · [Campus Commons rehearsal](docs/sandbox.md) · [Feature specification](specs/001-ticketadvisor-backlog-review/spec.md) · [Verification and remaining checks](specs/001-ticketadvisor-backlog-review/verification.md)
