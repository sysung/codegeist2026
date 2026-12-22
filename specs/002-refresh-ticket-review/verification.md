# Installed-site trial

On December 13, 2026, TicketAdvisor development **3.10.0** ran on [RULETRACE-8](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8). Forge lint, the build and all ten existing tests passed.

| What the owner did | Observed result |
| --- | --- |
| Chose Refresh on Review and on Evidence | Progress appeared, the button disabled while busy, and the selected tab returned with both views updated. |
| Read Review | Two warnings and three checks met. Impact and Action appeared beneath each checkbox. At a 551-pixel panel width the detail rows began 24 pixels inside the checkbox column. |
| Marked the pilot warning using Space | The mark survived switching tabs. Refresh cleared it. |
| Read Evidence | Three observations appeared. The overlap reason ended with links to RULETRACE-8 and RULETRACE-7. Show more evidence revealed the saved acceptance criteria and visibility rule. |
| Opened Search details | The standard search returned zero candidates. Graph returned two additional readable candidates and the agent flagged one. No readable linked Confluence decision was verified. |

The screenshots show the same completed comparison. The checkmark records that the owner read the pilot warning. The suggested overlap still requires comparing the Stories.

![Review after Refresh](review.jpg)

![Evidence from the same refresh](evidence.jpg)

The trial exercised one viewer on one sandbox Story. A screen-reader session and a live permission change during a refresh were outside this trial.

## First open on development 3.11.0

Opened RULETRACE-8 in a fresh Jira tab and selected Evidence without pressing Refresh. All five observations were visible immediately. The AI comparison linked RULETRACE-8 and RULETRACE-7 for their shared outcome of revisiting a saved event before deciding whether to attend. Each of the other four rows linked to RULETRACE-8. The panel ended after the visibility observation.

![All five observations on first open](first-open-evidence.jpg)

The installed-site run had Jira sources only. A local review with an ordinary linked Confluence page also produced a citation to that page.
