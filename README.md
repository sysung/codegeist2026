# TicketAdvisor

TicketAdvisor compares a saved Jira Story with related tickets and Confluence decisions. It asks about differences the product owner may want to verify. The Story stays in Backlog.

[Developer handoff](docs/handoff.md) · [Judge walkthrough](docs/judge-guide.md) · [Submission package](docs/submission.md) · [Scoring and evidence](docs/rehearsal/codegeist.md)

## Run your first Jira review

1. Create a **Story** in the enrolled **Backlog**. Say who needs it and what it helps them do.
2. In **Acceptance Criteria**, write one result you can check. Save the Story.
3. Open **View app actions → TicketAdvisor**. Read the question and why it matters.
4. Select the arrow beside a source to read its evidence in place. Select the title to open the original Jira Story or Confluence page in a new tab.
5. Return to the original tab. Choose **Dismiss** to hide the question for yourself. **Undo** brings it back. Choose **Refresh** after saving edits.

**Is the January 15, 2027 launch for “Offline lab schedules” intentional?** That’s 17 days before the earliest date in the linked decision. The registrar still needs to confirm room changes. [Follow the source trail](docs/rehearsal/informational-review.md)

Opening or refreshing the panel requests Teamwork Graph and AI. Green **All good** means the review completed without questions. A limited review explains what could not be checked.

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
