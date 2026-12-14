# Jira interaction contract

| Entry point | Input | Observable result |
| --- | --- | --- |
| Story created | Forge issue-created event with issue ID; eligibility from the saved issue and enrollment | An eligible saved Story gets one private creation review. A duplicate delivery replaces the same entry. A transient error can request a retry. Ineligible events have no visible effect. |
| Get review | Resolver uses the signed-in viewer and issue from invocation context | Setup or out-of-scope message, unavailable/stale response, or a verdict with reason, checklist, citations and limits. The client cannot select an arbitrary issue ID by supplying a payload. |
| Rerun | Owner saves an edit and selects the rerun button | Reads current inputs again. A changed source cannot justify showing an old verdict as current. |
| Configure | Signed-in Jira administrator enters numeric IDs and optional acceptance field ID | Invalid inputs and unauthorized callers cannot change enrollment. The saved selection determines future eligible events. |

Go, Clarify and No-go carry no Jira permissions or workflow transitions. The first pass has no cross-issue citations. On opening the panel, an owner can see a different verdict because related records are checked under their current permissions.

## A finding in the panel

- [ ] Pilot threshold missing
  - **Impact** · The pilot lacks a rule for deciding whether to continue.
  - **Action** · Set the minimum user outcome that warrants continuing.

Checking the box marks this finding as read for this run. The verdict and Jira workflow stay the same. Sources appear below the controls.
