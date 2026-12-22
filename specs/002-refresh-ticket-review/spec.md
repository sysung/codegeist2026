# Refresh the TicketAdvisor review and evidence

> [Spec 004](../004-evidence-review/spec.md) replaces the panel wording and checklist layout for all Stories.


**Feature** `002-refresh-ticket-review` · **Created** 2026-12-13 · **Status** Draft

Opening TicketAdvisor runs the checklist, searches Jira and linked Confluence pages, and compares related work using Teamwork Graph and AI. Refresh repeats the same review.

## User Scenarios & Testing

### User Story 1 — Refresh from either tab (P1)

A product owner saves a change to a Story and wants both tabs to reflect it. A small **Refresh** button sits at the top right of the panel, beside the tabs. Its accessible name and tooltip are “Refresh review and evidence.”

1. From either tab, activate Refresh once. Stay on that tab while TicketAdvisor runs the standard review and requests the Teamwork Graph and AI comparison.
2. Open the other tab. Both show the same saved Story revision. For example, a newly saved pilot threshold clears the missing-threshold warning and Evidence shows the new threshold.
3. If the comparison is unavailable, keep the standard findings and flag the limited comparison beside Evidence. A successful run needs no search-status footer.

### User Story 2 — Trace a finding to its evidence (P1)

A product owner deciding whether two Stories overlap can see *why* they might overlap and open the source on the same line. Example using the shortlist Stories from the pilot:

> Both Stories describe returning to a saved event before deciding whether to attend. [RULETRACE-8](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8) · [RULETRACE-7](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7)

Evidence shows every distinct observation on first open, with warnings first. Each line ends with the readable Jira issues or Confluence pages that support it. The panel only reports a search limitation when it affects the comparison.

### User Story 3 — Read a checkbox and its next action together (P1)

Under **Warnings** or **Checks met**, each checkbox owns its title and the two short lines beneath it. For example:

```text
☐ Possible overlap with RULETRACE-7
    Impact  Both Stories help students revisit a saved event.
    Action  Compare who uses each feature and what they can do.
```

### Edge Cases

- Repeated clicks during a refresh start one run. If the Story changes mid-run, offer a retry and withhold the superseded result.
- A failed standard review offers retry. If access is lost, remove the affected claims and links from both tabs.
- An unavailable comparison shows a retry notice. A Story without linked pages still receives a review.
- Long titles and actions wrap under their own text. At narrow widths, keep the checkbox, impact and action in a single visually distinct group.

## Requirements

### Functional Requirements

- **FR-01** Replace both footer buttons with one keyboard-operable header action on either tab. Announce progress and completion, even if findings stay the same.
- **FR-02** Refresh both tabs from the same saved Story and viewer-readable sources. Include the Graph search and agent comparison on first open and each refresh. Tab switching must reuse that result.
- **FR-03** Present a partial result when only part of the search or comparison succeeds. Keep a possible overlap advisory and let the owner decide whether to proceed.
- **FR-04** Place each source link at the end of the observation it supports. Omit the standalone Sources list. Indicate a limited comparison with an accessible warning icon beside Evidence. Its tooltip advises checking prior work.
- **FR-05** Show every distinct observation immediately, with inline sources and no search-details footer.
- **FR-06** Align Impact and Action beneath the checkbox label with a visible inset. If nested bullets cannot hold alignment in Jira, use two labeled rows in the same finding group. Preserve the title–impact–action order for screen readers.
- **FR-07** A checkmark means “read.” Preserve marks when switching tabs and clear them for a new completed review. Neither marking nor refreshing changes the Jira Story or its status.
- **FR-08** Compare readable Teamwork Graph Stories on their saved audience, scope and outcome as well as requesting AI comparison. A clear match on all three can still support a possible overlap and its linked decision when the model misses the pair. Reject incomplete, repeated or placeholder fields for this comparison. Show the basis in Evidence. A match cannot establish a duplicate.
- **FR-09** Derive the result from the current run. Recheck the issue, the matched ticket, the page revision and the link before displaying a decision. A change to an unrelated model input invalidates model-only inferences. It must not erase a separately verified match. Preserve the limited-evidence indicator if the comparison could not finish.

### Key Entities

A **review** covers one saved Story revision. A **finding** states an issue or check, its impact and the owner’s next action. An **evidence observation** explains a finding and links to the readable Story, related issue or Confluence passage that supports it.

## Success Criteria

### Measurable Outcomes

- From either tab, one activation refreshes both views and requests the comparison once. Switching tabs adds zero runs.
- On the shortlist example, an owner can identify the possible overlap and open both supporting Stories directly from one observation.
- With five or more observations, the initial Evidence view shows them all without a second action.
- At both normal and narrow Jira panel widths, an owner can match each action to its checkbox. Keyboard and screen-reader users encounter each finding’s details before the next checkbox.

## Assumptions

The save event prepares the Story checklist. Opening the panel and choosing Refresh both compare work with the current viewer’s access. This specification changes panel behavior and presentation. The existing intake criteria and the owner’s decision authority still apply.
