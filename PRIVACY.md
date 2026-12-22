# TicketAdvisor Privacy Policy

Last updated: December 22, 2026

TicketAdvisor is an Atlassian Forge app provided by Steven co. This policy describes how the app processes information when an organization installs and uses it.

## Information the app processes

TicketAdvisor reads an enrolled Jira Story and related Jira issues, linked Confluence pages, and related work from the Teamwork Graph to help a user review possible overlaps or differences. This can include issue keys, titles, user needs, outcomes, links, dates, and decision content. These records may contain personal information entered by your organization.

A Jira administrator configures the enrolled project, issue type, status, and optional field IDs. Panel reviews use the signed-in person's access; the new-issue trigger runs as the app and reads the new issue.

## How information is used

The app compares records and presents questions with links to their sources. For a viewer review, it uses Claude through Atlassian's Forge LLM service to identify similar goals. The model receives Jira keys and user needs and outcomes, with a short title used when a need is missing. Visibility rules, acceptance criteria, and decision fields are omitted from that prompt. TicketAdvisor does not persist the AI output or copy it into Jira comments.

## Storage and retention

TicketAdvisor runs on Atlassian Forge and has no separate server of its own. Enrollment settings persist in Forge as project, type, status, and optional field IDs. Private dismissals are stored as hashed keys with an expiry of up to 12 hours. New automatic reviews store an issue ID, revision, finding IDs, and severities with a 12-hour expiry; that path does not write Story text. This expiry does not retroactively remove records from earlier development builds.

The open panel keeps comparisons in memory for that viewer and clears them when the panel closes; it does not store a refresh history. Jira and Confluence source records remain subject to your organization's settings and Atlassian's policies.

## Service providers and security

Atlassian provides Forge hosting, storage, and the Forge LLM service used by the app. TicketAdvisor uses Atlassian permissions and checks access to sources during reviews. See Atlassian's privacy policy at https://www.atlassian.com/legal/privacy-policy for information about its services.

## Your choices and contact

Contact your Atlassian site administrator about access to or correction and deletion of source records. For questions or requests concerning TicketAdvisor, contact Steven co. at https://github.com/sysung/codegeist2026/issues. The issue tracker is public; do not include sensitive personal information in an issue.

We may update this policy as the app changes. The date above identifies the latest revision.
