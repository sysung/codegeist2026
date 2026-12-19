# TicketAdvisor

TicketAdvisor checks new Jira backlog Stories for missing essentials, related work, and decision conflicts. The product owner decides what happens next.

[Developer handoff](docs/handoff.md) · [Judge walkthrough](docs/judge-guide.md) · [Submission package](docs/submission.md) · [Scoring and evidence](docs/judging.md)

## Run your first Jira review

1. Create a **Story** in the enrolled **Backlog**. Say who needs it and what it helps them do.
2. In **Acceptance Criteria**, write one result you can check. Save the Story.
3. Open **View app actions → TicketAdvisor**. Open **Review** for warnings and checks met.
4. Tick findings as you read them. Open **Evidence** for the reasons and source links beside each observation.
5. After saving an edit, choose **Refresh** at the top right. Both tabs update together.

**Example advisory**

- [ ] Demand unverified
  - **Impact** · The Story gives no failure rate when Wi-Fi is down.
  - **Question** · What share of check-ins failed because of Wi-Fi?

Opening the panel or refreshing requests Teamwork Graph and AI. A warning icon beside Evidence means some comparisons are missing. [Try a sandbox Story](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-12)

## Install TicketAdvisor into Jira

Use Node.js 22 and a Jira Cloud site where you are an admin. For a **new app**, run these commands from the repo root. Replace `YOUR-SITE` with your site name.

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
