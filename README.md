# TicketAdvisor

TicketAdvisor compares a saved Jira Story with related tickets and Confluence decisions. It asks about differences the product owner may want to verify. The Story stays in Backlog.

[Developer handoff](docs/handoff.md) · [Judge walkthrough](docs/judge-guide.md) · [Submission package](docs/submission.md) · [Scoring and evidence](docs/rehearsal/codegeist.md)

## Run your first Jira review

1. Create a **Story** in the enrolled **Backlog**. Say who needs it and what it helps them do.
2. In **Acceptance Criteria**, write one result you can check. Save the Story.
3. Open **View app actions → TicketAdvisor**. Read the question and why it matters.
4. Select the arrows beside source titles to compare excerpts and revisions in the panel. Select the title to open the original Jira Story or Confluence page in a new tab.
5. Choose **Dismiss for me** to hide one question. **Undo** brings it back. After saving edits in Jira, choose **Refresh**.

**Is the January 15, 2027 launch for “Offline lab schedules” intentional?** That’s 17 days before the earliest date in the linked decision. The registrar still needs to confirm room changes. [Follow the source trail](docs/rehearsal/informational-review.md)

Opening or refreshing the panel requests Teamwork Graph and AI. Green **All good** means the review completed without questions. A limited review explains what could not be checked.

## How it works

TicketAdvisor runs entirely on Atlassian Forge. It has no server of its own.

![TicketAdvisor architecture. The Jira panel, admin page and new-ticket trigger call Forge functions, which use Forge storage and Forge LLM and read from Jira, Teamwork Graph and Confluence.](docs/architecture.png)

When someone opens or refreshes the panel:

1. **Read the ticket.** The app reads the open Jira ticket and searches for tickets with similar titles. It also checks Confluence pages the ticket links to.
2. **Find unlinked work.** Teamwork Graph lists up to 12 work items in the project. Code looks for the same audience, scope and outcome. Claude looks for the same goal in different words.
3. **Follow the decision.** If the audience, scope and outcome match, the app follows that ticket's link to a Confluence decision. Code compares the dates, not AI.
4. **Check again.** The app rereads the Jira and Confluence sources before it shows a question.
5. **Ask the owner.** The panel shows each question with links to its sources. If some work could not be checked, it says so and does not show **All good**.

| Forge feature | What it does here |
| --- | --- |
| `jira:issuePanel` | Shows questions and sources on the ticket |
| `jira:adminPage` | Lets a Jira admin choose the project, ticket type and status |
| `trigger` | Prepares a first review when a ticket is created |
| `llm` | Runs the Claude model hosted by Forge |
| Forge storage | Keeps settings. First reviews and private dismissals expire after 12 hours. |

Panel reviews use the signed-in person's own access. The new-ticket trigger runs as the app and reads only that ticket. TicketAdvisor's Jira, Confluence and Teamwork Graph permissions are read-only, so it cannot edit a ticket or change its status.

## Install TicketAdvisor into Jira

### Install with a production link if supplied

1. Open the installation link supplied with the submission as an **Atlassian organization admin**. A site admin alone cannot approve the [Teamwork Graph scopes](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/#teamwork-graph-api).
2. A Jira admin with the global **Administer Jira** permission enrolls the backlog in **Jira settings → Marketplace apps → TicketAdvisor**. Then open an enrolled Story and choose **View app actions → TicketAdvisor**.
3. If the panel is missing, verify TicketAdvisor is installed on the selected Jira site and that the Story matches the enrolled project, issue type, and status. A distribution link installs **production**. For the development build, use the source instructions below.

Before submitting, test the exact production link on a fresh Jira site, then open the public YouTube demo while signed out. Use a site with Confluence connected for the linked-page example.

### Install from source for development

Use Node.js 22 and a Jira Cloud test site where you are an **Atlassian organization admin**. For a **new app**, run these commands from the repo root. Replace `YOUR-SITE` with your site name.

```sh
npm ci
npx forge login
npx forge register TicketAdvisor
npx forge deploy --environment development
npx forge install --environment development --product jira --site YOUR-SITE.atlassian.net
# Optional for linked decisions
npx forge install --environment development --product confluence --site YOUR-SITE.atlassian.net
```

In **Jira settings → Marketplace apps → TicketAdvisor**, look up a backlog Story by key. Confirm the project, type and status, then select **Save enrollment**. For an existing app, reuse its registered ID. [Setup, sandbox IDs and troubleshooting](specs/001-ticketadvisor-backlog-review/quickstart.md)

## Explore

[MVP scenarios](docs/rehearsal/mvp-cases.md) · [Decision guide](docs/DECISION.md) · [Sandbox walkthrough](docs/sandbox.md) · [Architecture](specs/001-ticketadvisor-backlog-review/plan.md) · [Pilot results](specs/001-ticketadvisor-backlog-review/verification.md)
