# Set up a Jira pilot

## Install on a development site

Follow the [README commands](../../README.md#install-ticketadvisor-into-jira). Use an Atlassian developer account and Jira and Confluence on the same site. The Forge CLI ships with this repository.

| Situation | What to do |
| --- | --- |
| New app | Register once. Keep the generated app ID local. |
| Existing app | Set `app.id` in your local manifest to its registered ARI. |
| Existing installation | Add `--upgrade` to the install command for that product. |
| Graph and AI | Approve the requested permissions. On-demand model calls are metered. |

Run these from the checkout with the registered app ID:

```sh
npm test
npm run build
npx forge whoami
npx forge lint --environment development
npx forge install list
```

## Enroll the backlog

Open a representative backlog Story. On the Jira hostname, visit this path with its key:

```text
/rest/api/3/issue/ISSUE-KEY?fields=project,issuetype,status
```

In **Settings → Marketplace apps → TicketAdvisor**, enter the IDs and choose **Save enrollment**. Look for **Enrollment saved**.

| ID | Campus Commons sandbox |
| --- | --- |
| Project | `10266` |
| Story type | `10022` |
| Backlog status | `10032` |
| Acceptance Criteria field | `customfield_10594` |

Set the field ID when multiple fields have the same name. You can also use an **Acceptance criteria** heading in the Story.

## Check the first run

- Create a new enrolled Story. Open **View app actions → TicketAdvisor**.
- Under **Evidence → Search details**, look for **Prepared automatically when this story was saved**. The event can take a moment.
- A fresh viewer review alone means the creation result is unconfirmed for that revision.
- If the marker stays absent, check the installation, enrollment and `npx forge logs -e development`.
- If Forge rejects a token, run `npx forge login` and then `npx forge whoami`.

[Owner walkthrough](../../README.md#run-your-first-jira-review) · [Installed-site acceptance cases](verification.md#reproduce-the-installed-site-check)

## Use the repository’s Spec Kit in Codex CLI

From this checkout, run `node scripts/project-codex.mjs`. The launcher disables each matching personal Spec Kit path for that process. Other Codex sessions keep their own settings. In the desktop picker, choose the **Project** entry. Codex 0.175 reads individual skill switches from user or session settings. [Codex skill configuration](https://github.com/openai/codex/blob/rust-v0.175.0/codex-rs/config/src/skills_config.rs#L159)

## Try a date constraint

Link a current Confluence page from the Story description or its web links. Use a full same-site page URL with a numeric ID. A machine-checkable example:

```text
Status: Accepted
Owner: Campus product team
Audience: Students
Scope: Profile links
Not before: 2027-02-01
```

Set the same **Audience** and **Scope** in the Story. Add **Proposed date: 2027-01-15** and rerun. The earlier date should yield a critical warning. With **2027-02-01**, this date conflict clears.
