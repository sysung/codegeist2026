# TicketAdvisor manual trial for the LinkedIn story

- **Date**: 2026-12-13
- **Case**: [LinkedIn story — Let students add a LinkedIn link to their profile](https://one-atlas-rqpr.atlassian.net/secure/ViewIssue.jspa?id=66405)
- **Setting**: Synthetic Campus Commons sandbox

```mermaid
flowchart LR
  A[Owner chose Go] --> B[Warning about link visibility]
  B --> C[Owner kept Go and specified profile viewers]
```

## Baseline before the warning

The reviewer gave the request a go because a LinkedIn link could help classmates connect outside Campus Commons. They saw the idea as novel and did not cite a prior decision. Their response mentioned a LinkedIn profile picture or URL. Review time and native Jira Triage Agent use were not reported.

## Manual review

The Jira search covered sandbox issues other than the LinkedIn story containing LinkedIn, profile, or external link. It returned no other matches. A Confluence search for the same terms in the sandbox space surfaced only the [Campus Commons overview, revision 8](https://one-atlas-rqpr.atlassian.net/wiki/pages/viewpage.action?pageId=9404661). This limited search establishes no duplicate or conflicting decision within the material checked.

**Advisory shown:** Clarify who can see the LinkedIn link before scheduling. The ticket says to inherit the profile’s visibility rules, and the overview describes campus and group access without defining the audience for individual profiles. A confirmed rule would make the visibility criterion testable. The saved request covers an optional URL. LinkedIn photo imports are outside its scope. [Ticket and acceptance criteria](https://one-atlas-rqpr.atlassian.net/secure/ViewIssue.jspa?id=66405) · [Architecture overview](https://one-atlas-rqpr.atlassian.net/wiki/pages/viewpage.action?pageId=9404661)

## Decision after the warning

The owner kept the Go and clarified that anyone viewing the profile should see the voluntary link. The advisory refined a criterion without reversing the decision to pursue the story. The owner said that an advisory helps product owners double-check their biases. No actual change in scheduling, review time, or downstream impact was measured. The story already records this audience. Public profile access and importing a LinkedIn photo remain outside the story.
