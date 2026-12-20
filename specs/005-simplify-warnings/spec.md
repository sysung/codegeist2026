# Simplify warnings and undo a dismissal

**Feature** 005 · December 19, 2026 · Applies to every enrolled backlog Story

This supersedes the panel layout and private notes in [004](../004-evidence-review/spec.md). A product owner can check a concern against its sources and set it aside without recording a decision.

## User Scenarios & Testing

### User Story 1 - Check a warning (Priority P1)

As a product owner, I want to understand the possible impact and open the records that support it.

**Independent check** · Open the bookmark Story alongside the shortlist Story.

1. Given both Stories let students save events, when I open TicketAdvisor, I see **Should bookmarked events appear on the shortlist?** The description explains that a student could save an event in one list and look for it in the other.
2. Each Story title opens the corresponding Jira record directly. The warning stays available in the original tab. A linked Confluence decision works the same way.
3. In both wide and narrow panels, I can read the heading and every source without scrolling sideways. Dismiss follows the sources. There is no separate instruction, comparison form, notes area, decision log or Evidence tab.

### User Story 2 - Undo a dismissal (Priority P1)

As a reviewer, I want to correct a mistaken click without searching for hidden questions.

**Independent check** · Dismiss a warning, refresh and undo it.

1. When I choose Dismiss, a short confirmation with Undo replaces that warning. Focus moves to Undo. Other warnings remain available.
2. When I choose Undo once, the same question, description, sources and Dismiss return if still current. Focus returns to Dismiss.
3. If I dismiss the last warning, I can still undo it. I never see a green result for hiding a question.

### Edge Cases

- Each dismissed question has its own Undo. Identify which question when there are several.
- A changed question or source requires a fresh review. Never restore stale or restricted evidence.
- A failed save reports the problem and leaves a way to retry. An incomplete review cannot show green.

## Requirements

### Functional Requirements

- **FR-001** Each open warning contains only a question, a short description of why it matters, evidence links and Dismiss, in that order.
- **FR-002** Each distinct accessible source appears once per warning. Use its readable title and preserve verified heading links. Opening it takes one action.
- **FR-003** Remove comparison notes and their editing controls. TicketAdvisor still compares the saved Story with related work.
- **FR-004** Dismiss hides only the chosen warning for this viewer. Show Undo in its place without a menu, extra confirmation or countdown.
- **FR-005** Undo restores only that warning. Both actions recheck current access and evidence and leave Jira and Confluence untouched.
- **FR-006** A dismissal survives Refresh for up to 12 hours while the question and evidence remain unchanged. Show green only after a complete review finds no concerns.
- **FR-007** Make each question a bold heading that follows the Jira theme. Keep the source titles together. Dismiss sits to their right when space allows and wraps below them when needed. After Dismiss or Undo, put keyboard focus on the replacement action.
- **FR-008** Let the owner expand a source beside its title to see the cited evidence and revision without leaving the warning. The same control collapses the evidence. Keep the title available as a direct link in either state. Clear previews on Refresh.
- **FR-009** Preserve verified heading links. When the record has no section link, use fixed field labels for browser highlighting where possible. Keep ticket excerpts out of URLs. Preserve the record link and readable evidence if highlighting fails.
- **FR-010** Compare the actual requirements before implying conflict. A restriction in one ticket can coexist with another requirement. For example, a CSV export can omit card numbers.

### Key Entities

- **Warning** · One question with an explanation and its supporting sources.
- **Dismissal** · One viewer’s temporary choice for one Story and version of a warning.

## Success Criteria

### Measurable Outcomes

- **SC-001** Every warning in the bookmark, launch and check-in examples follows the four-part order. A reviewer can explain the consequence using the description alone.
- **SC-002** Each linked record takes one selection to open. Zero intermediate evidence screens or private note prompts appear.
- **SC-003** One selection dismisses a warning. One more restores it. No other warning, teammate’s view or ticket field changes.
- **SC-004** Zero dismissed-only or incomplete reviews appear green.

## Assumptions

The existing Refresh control, AI disclosure, permission checks and coverage notices remain. Undo stays available while a dismissal applies. Reviewers decide whether to change a ticket.
