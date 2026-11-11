# Decision log

## Agreed product decisions

### Build a standalone Forge app

Build Decision Relay from scratch for the Codegeist 2026 Apps for Software Teams category. Carry forward Piarre’s approach to traceable evidence and human review. Jira is where engineers see the result. Confluence is the source for accepted architecture decisions.

### Check at the start of implementation

The first user is an engineer opening a Jira issue before writing code. The app compares issue acceptance criteria with current, explicitly accepted architecture decisions that apply to one component. An accepted decision records what should govern the work. The ticket and its source excerpts supply the evidence for any finding.

### Keep the first submission narrow and measure its impact

Use one component, one real Jira–Confluence case, and a small engineer comparison. Compare the normal workflow with the app using comparable tickets. Observe whether engineers find the applicable decision, choose the right next step, and how long they take. Include aligned work to observe unnecessary alerts. Treat reduced rework and avoided incidents as potential benefits until there is evidence to measure them.

## Proposed interaction

Show the relevant Jira and Confluence excerpts side by side, with links to their sources. Flag an explicit conflict and offer a review path. Ask a focused question when the acceptance criteria omit information needed to tell. Show applicable decisions on aligned work without an alert. An engineer can clarify the ticket, and an authorized reviewer can reaffirm or revise the accepted decision. Recheck the result after either change. A compact relationship diagram and a read-only agent lookup can present the same evidence.

## Open implementation choices

- How the app identifies accepted Confluence decisions, their revisions, and the Jira components they govern.
- How it detects conflicts, routes material findings to the decision owner, and handles inaccessible evidence.
- How Forge stores or indexes versioned records and links. Start with scoped lookup. Add caching if measured latency warrants it. The graph is a candidate for navigation and impact analysis.
- Which real case and comparable tickets to use in the engineer comparison.
