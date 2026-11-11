# Decision Relay

Decision Relay is an Atlassian Forge app for Codegeist 2026's **Apps for Software Teams** category. It shows engineers the accepted Confluence decision for a Jira issue before they start coding.

## What is it for?

A Jira ticket asks for payment retries without a key, but the accepted Confluence decision requires the original idempotency key. Missing that rule could lead to duplicate payments.

The Jira panel puts the rule next to the ticket. The planned check will flag conflicts and ask for missing details before you start coding. [Decision Relay PoC plan](openspec/changes/1-decision-relay-poc/proposal.md)

```mermaid
sequenceDiagram
    actor Dev as Developer
    participant Relay as Decision Relay in Jira
    participant Conf as Confluence

    Dev->>Relay: Open the payment retry issue panel
    Relay->>Conf: Read the accepted decision
    Conf-->>Relay: Reuse the original idempotency key
    Relay-->>Dev: Show the rule and source link
    Note over Dev,Relay: Planned: flag tickets that contradict the rule
```

## Getting Started

### Prerequisites

- [Install Git](https://git-scm.com/install/).
- For local development, [install Node.js 22 and npm](https://nodejs.org/en/download).
- For container development, install [Docker Desktop](https://docs.docker.com/desktop/), [VS Code](https://code.visualstudio.com/download), and the [Dev Containers extension](https://code.visualstudio.com/docs/devcontainers/containers).

### Set up the repo

1. Clone the repo and open it.

   ```sh
   git clone https://github.com/sysung/codegeist2026.git
   cd codegeist2026
   ```

2. Choose how to install the dependencies.

   1. **With Node.js on your machine**, run `npm ci`.
   2. **With a dev container**, start Docker, open the repo in VS Code, and run **Dev Containers: Reopen in Container**. The container runs `npm ci` and keeps its dependencies separate from the host.
3. Run the checks in the same environment.

   ```sh
   npm test
   npm run build
   ```

If you've registered the app locally, run the full suite from a clean checkout. [Why the deployment test needs the placeholder app ID](openspec/changes/2-pr2-ci-cd/PR2_DELIVERY.md#before-merge)

## Running Decision Relay

### Prerequisites

- Complete [Getting Started](#getting-started).
- An [Atlassian development site](https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/) with admin access to create [company-managed Jira projects](https://support.atlassian.com/jira-cloud-administration/docs/create-and-edit-a-project/) and permission to publish [Confluence pages](https://support.atlassian.com/confluence-cloud/docs/create-edit-and-publish-a-page/).

### Install the app

Run these commands from the repo root on your host. If you set up the repo in a container, run `npm ci` on the host first.

1. Install the global Forge CLI under a supported Node.js version and sign in. [Forge CLI setup](https://developer.atlassian.com/platform/forge/cli-reference/) · [Supported Node.js versions](https://developer.atlassian.com/platform/forge/changelog/)

   ```sh
   npm install -g @forge/cli@latest
   forge --version
   forge login
   ```

2. If you need a development site, run `forge site provision` and note its hostname. [Demo development sites](https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/)

   - **New app.** Run `forge register "Decision Relay"` once. [Forge registration](https://developer.atlassian.com/platform/forge/cli-reference/register/)
   - **Existing app.** Use its app ID in your local `manifest.yml`.

3. Deploy and install into Jira. Run the install command again for Confluence on the same site. Check both with `forge install list`. [Same-site installation](https://developer.atlassian.com/platform/forge/migrating-a-forge-app-to-support-multiple-atlassian-apps/)

   ```sh
   forge lint
   forge deploy -e development
   forge install -e development
   ```

### Show a decision on a Jira issue

1. Create a Jira component, assign it to a test issue, and open the issue.

   - **Site.** Copy the hostname from the address bar. For `https://example.atlassian.net/browse/PAY-123`, use `example.atlassian.net`.
   - **Issue key.** Copy the key shown on the issue, such as `PAY-123`.
   - **IDs.** While signed in, open `https://<site>/rest/api/3/issue/<issue-key>?fields=project,components`. Copy `fields.project.id` and the matching component's `id` from `fields.components`.

2. In Confluence, create a page using the [decision template](openspec/changes/1-decision-relay-poc/PR1_VERIFICATION.md#2-create-and-enroll-a-decision). Add the Jira IDs, publish, and copy the numeric page ID from the URL.
3. In **Jira settings → Apps → Decision Relay**, enter the project, component, and page IDs and select **Save enrollment**.
4. Open the test issue and select **Decision Relay** to see the accepted decision and its source.

## Product Design Philosophy

### Keep authority in the source of truth

Jira records what the team agreed to build. Confluence records the accepted architecture decisions that govern the work. Engineers clarify the ticket in Jira. Authorized reviewers reaffirm or revise the decision in Confluence.

### Make findings traceable and respect access

Show the exact Jira and Confluence passages, links, and revisions so engineers can verify or challenge a finding. Distinguish a contradiction from missing details and unavailable evidence. The Jira panel and planned agent lookup show only what the viewer can access.
