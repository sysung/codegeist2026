# 004 · Questions a product owner can verify

**Historical panel design.** [Spec 005](../005-simplify-warnings/spec.md) replaces the tabs, private notes and dismissal controls below. The evidence rules still apply to every Story in the enrolled backlog. This replaces the checklist, success rows and warning wording in specs 001–003. Enrollment, source permissions, advisory status, private notes and Refresh still apply.

A product owner comparing a saved request with earlier work needs to know which detail differs, why it could change the plan and where to verify it. TicketAdvisor can point out that January 15 precedes a recorded February 1 boundary. Only the owner decides whether the earlier date is intentional.

## Reading a review

1. Open the panel. Read the question and one short explanation. Use the actual proposal, constraint, task or observation. A question must still make sense read aloud without the issue key.
2. Choose **View evidence**. The matching numbered item appears first. Each statement ends with a link named for the Story, decision or section it came from. Other questions stay in their original order. Show the checked words from the record in Evidence. Label a page link as a page and preserve a heading link when provided.
3. Follow **Back to question** to return to the same item. The number belongs to this review. The source identity ties the two views together.
4. Edit the underlying record if appropriate, then choose **Refresh**. Both tabs update from the same saved revision, including a new Graph and AI comparison attempt.
5. If a question seems wrong, **Dismiss** hides it from your open questions. **Show dismissed** reveals it and **Restore** brings it back. Evidence keeps all readable findings. Each dismissal is private for up to 12 hours and stops applying when the question or cited evidence changes. Dismissing every question leaves a neutral count. It cannot earn green or hide incomplete coverage.

## When to interrupt the reader

| What the sources establish | What to show |
| --- | --- |
| Two requests might share work | Quote each requirement separately. Ask whether one change would cover both. Attribute a previous decision to the right ticket. |
| A Jira dependency changes while a note exists | Keep the earlier note. Name the ticket that blocks the other and explain which work could be delayed. |
| A reuse plan names a ticket with a different access rule | Keep the access question open. Link the reuse purpose to the proposal and the earlier requirement to its own Story. |
| A date differs from an accepted decision for this audience and scope | Give both dates and the interval. Show the route through any earlier Story to the decision. A matching date alone does not confirm launch conditions. |
| A measurement has no target, a field is explicitly unresolved, or a proposed fix assumes a failure | Ask about the missing detail in this task. Separate observed failures from a hypothetical risk. |
| Two values compete for the same date, access rule or pilot target | Quote each value. Ask which applies without selecting the last one by default. Compatible acceptance criteria can coexist. |
| Two acceptance instructions require opposite actions | Ask one question per conflicting pair. Put both lines under that question with their field names. Keep an unrelated blank or unresolved entry separate. Changing the recipient or the object can remove the conflict. |
| A user need or outcome appears more than once | Surface opposing actions on the same object or an unresolved entry. Keep compatible entries together. |
| The same evidence field appears twice | Quote both observations. Ask which one applies before comparing rates. |
| An owner writes No-go and adds an explanation on the following line | Keep the hold question. Quote the reason only when it meets the same limits as a saved hold note. |
| AI suggests a match without enough supporting detail | Explain that overlap remains uncertain. Do not call the tickets duplicates or show green. |
| A requirement changed after a private comparison | Name the edited field and show its current words alongside the earlier note when safe. Keep the reason private and let the reader reconsider it. |
| Nothing to ask after the available comparisons complete | Show one green **All good**. This says nothing about priority, approval or whether the idea is novel. |
| Access, coverage or a comparison is incomplete | Show the limitation, keep supported questions and withhold green. Never use a vanished source as proof that an issue was resolved. |

## Evidence boundaries

- A Jira key belongs in a URL or a saved reference. Use the title to tell the reader where a link goes.
- When the problem is hypothetical, ask how it affected someone and name one observation that would help. Start with an example. Counts may help compare frequency later. For an offline guest list, a delay loading the roster matters to the queue. A stale cancellation concerns roster accuracy.
- A Story can include a paragraph beginning with `Product context:` followed by a linked Confluence heading. For an impact question, quote a short matching sentence only if it mentions the condition under review, the viewer can read the page and its version still matches. The request and outcome remain visible.
- A copied decision heading link must come from the confirmed Jira path and match the field’s unique heading. Keep the date and decision under their own headings. Fall back to the page link if the section is ambiguous.
- A private comparison note records one reader's interpretation. It does not change the backlog, decide a launch or speak for another owner.
- The comparison recognizes a limited set of opposing instructions. It can miss paraphrases. A green review means the checks that ran raised no question. It cannot certify that all requirements agree.
- No suggestion box, generated verdict, automatic transition or per-field score. Keep generic passed checks off both tabs.

[Panel navigation and refresh](../../docs/rehearsal/panel-replay.md) · [Live examples and limitations](../../docs/rehearsal/informational-review.md) · [Three-judge review](../../docs/rehearsal/judge-brief.md)
