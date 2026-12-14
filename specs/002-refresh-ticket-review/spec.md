# Refresh the TicketAdvisor review and evidence

**Feature** `002-refresh-ticket-review` · **Created** 2026-12-13 · **Status** Draft

Today, opening the panel or choosing **Rerun saved Story review** runs the standard checklist and evidence search. **Review with Teamwork Graph and AI** also looks for related work the standard search missed and asks the agent to compare candidates. That takes a second click, and the two buttons give little indication of which search produced the findings.

## User Scenarios & Testing

### User Story 1 — Refresh from either tab (P1)

A product owner saves a change to a Story and wants both tabs to reflect it. A small **Refresh** button sits at the top right of the panel, beside the tabs. Its accessible name and tooltip are “Refresh review and evidence.”

1. From either tab, activate Refresh once. Stay on that tab while TicketAdvisor runs the standard review and requests the Teamwork Graph and AI comparison.
2. Open the other tab. Both show the same saved Story revision. For example, a newly saved pilot threshold clears the missing-threshold warning and Evidence shows the new threshold.
3. If the comparison is unavailable, keep the standard findings and say which part could not finish. A completed search with no additional matches has its own message.

### User Story 2 — Trace a finding to its evidence (P1)

A product owner deciding whether two Stories overlap can see *why* they might overlap and open the source on the same line. Example using the shortlist Stories from the pilot:

> Both Stories describe returning to a saved event before deciding whether to attend. [RULETRACE-8](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8) · [RULETRACE-7](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7)

Evidence opens with up to three decision-relevant observations, ordered by active warnings first, then checks met. Each observation makes one point and ends with its supporting links. **Show more evidence** reveals any remaining observations. Search terms, counts and revision details sit under **Search details**. An incomplete search gets a visible one-line notice even when details are collapsed.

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
- Distinguish “No additional matches,” “Comparison unavailable” and “Refresh to include Graph and AI” on a standard-only review.
- Long titles and actions wrap under their own text. At narrow widths, keep the checkbox, impact and action in a single visually distinct group.

## Requirements

### Functional Requirements

- **FR-01** Replace both footer buttons with one keyboard-operable header action on either tab. Announce progress and completion, even if findings stay the same.
- **FR-02** Refresh both tabs from the same saved Story and viewer-readable sources. Include the Graph search and agent comparison on each explicit refresh. Tab switching must reuse that result.
- **FR-03** Present a partial result when only part of the search or comparison succeeds. Keep a possible overlap advisory and let the owner decide whether to proceed.
- **FR-04** Place each source link at the end of the observation it supports. Omit the standalone Sources list. Present coverage gaps as status text without invented citations.
- **FR-05** Show the evidence summary and limits described in Story 2. Combine repeated observations and retain access to additional evidence.
- **FR-06** Align Impact and Action beneath the checkbox label with a visible inset. If nested bullets cannot hold alignment in Jira, use two labeled rows in the same finding group. Preserve the title–impact–action order for screen readers.
- **FR-07** A checkmark means “read.” Preserve marks when switching tabs and clear them for a new completed review. Neither marking nor refreshing changes the Jira Story or its status.

### Key Entities

A **review** covers one saved Story revision. A **finding** states an issue or check, its impact and the owner’s next action. An **evidence observation** explains a finding and links to the readable Story, related issue or Confluence passage that supports it.

## Success Criteria

### Measurable Outcomes

- From either tab, one activation refreshes both views and requests the comparison once. Switching tabs adds zero runs.
- On the shortlist example, an owner can identify the possible overlap and open both supporting Stories directly from one observation.
- With five or more observations, the initial Evidence view shows at most three. The owner can reveal the rest in one action.
- At both normal and narrow Jira panel widths, an owner can match each action to its checkbox. Keyboard and screen-reader users encounter each finding’s details before the next checkbox.

## Assumptions

Saving a Story and initially opening the panel keep the standard review. Explicit Refresh is the owner’s request to include Graph and AI, which depends on availability and the viewer’s access. This specification changes panel behavior and presentation. The existing intake criteria and the owner’s decision authority still apply.
