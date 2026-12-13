# Verification record

December 13, 2026. This record separates software checks from deployment and product evidence.

| Check | Observation |
| --- | --- |
| Dependency installation | Installed the locked Forge foundation on Node 22. npm reported transitive React peer/deprecation warnings. The app uses Atlassian's events package to request retry on transient failures. |
| Build and entry points | Built both Jira UI Kit resources and the server bundle. Direct imports of the source and built server both expose the resolver and creation handler. |
| Existing tests | All ten inherited tests passed. They cover deployment manifest preparation and the earlier decision reader. They do not exercise the new advisor. |
| New event and resolver behavior | Invoked the actual exported creation handler and registered resolver using the saved Campus Commons Story as input and in-memory Forge HTTP/storage substitutes. Two deliveries yielded one report with six checks and Clarify. The story's stated audience and existing Acceptance Criteria field were recognized. |
| Verdicts and freshness | A complete story produced provisional Go. A readable decision with a matching scope and a not-before date produced No-go when the story date was too early. The boundary date cleared the warning. An edit stopped the old automatic result being shown as current. |
| Access and failures | A denied page, an archived page with the same version, and a changed issue that was the only path to a page all suppressed the citation and derived conflict. A non-admin could not save settings. An unrelated project did not invoke a background issue read. HTTP 429 requested retry; HTTP 403 did not. These are simulated responses. |
| Forge deployment | Authenticated `forge lint -e development` passed. Forge deployed app revision `6539d87` as version **2.1.0**. The existing development installation on `one-atlas-rqpr.atlassian.net` reported **Up-to-date** with Jira and Confluence connected. |
| Enrollment | Jira displayed **Enrollment saved** for project `10266`, Story type `10022`, Backlog status `10032` and Acceptance Criteria field `customfield_10594`. |
| Automatic review in Jira | Created the [event-bookmark Story](https://one-atlas-rqpr.atlassian.net/secure/ViewIssue.jspa?id=66406) in Backlog after enrollment. At the saved revision of December 13, 2026 at 4:59 p.m. Central, its panel displayed **Prepared automatically when this story was saved. Issue-only verdict: Clarify.** The viewer review also returned **Clarify** and rendered all six findings. |
| Evidence on the live site | The panel recognized the acceptance criteria and asked how the team would validate the outcome. It cited the Campus Commons overview at version 8 and surfaced the earlier LinkedIn Story. Sharing an audience made that Story a candidate even though it solves a different problem. |
| Remaining site checks | The live run used one viewer with access to the sources. The two-viewer comparison, date-conflict rerun and workflow transition remain open. Product impact requires ordinary triage cases with before-and-after owner decisions. |

## Reproduce the installed-site check

1. Follow the [README installation](../../README.md#install-ticketadvisor-into-jira). Verify the selected development site and environment with Forge.
2. Create a **new** backlog Story after enrollment. Open the panel and look for **Prepared automatically when this story was saved**. Record the issue key, creation time, app version and marker. A fresh viewer review alone is insufficient.
3. Link a Jira candidate and a same-site Confluence page. Test a date-bound conflict, correct the date, then rerun. Have a second viewer who can see the Story but lacks access to the Confluence page open the panel. Check that the page title, excerpt, URL and inferred conflict are absent.
4. Confirm the owner can move the issue despite a warning. Record the owner’s choice before and after seeing it and the extra review time. Use ordinary stories too.

The historical manual rehearsal refined visibility while the owner kept their Go. The local replay assessed only what the saved fields and simulated sources could establish. The two outcomes answer different questions. [Trial record](../../.specify/assessments/ticketadvisor/trial-linkedin.md)

## Teamwork Graph and agent trial

On the [event-bookmark Story](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7), the live Jira panel showed one candidate from the standard review and zero additional readable Graph candidates. The independent Atlassian connector returned two items in the project traversal, the event-bookmark Story itself and the LinkedIn Story that the standard search already found. The result measures this sandbox and traversal.

The on-demand Forge model generated six owner actions in the panel while the automatic verdict stayed Clarify. The agent judged the LinkedIn work to have no clear overlap. The checklist displays saved inputs and unanswered questions alongside the suggested actions. The source links stay below the review. A local exercise substituted the Graph and model services to check that an additional readable issue could be linked and a restricted issue was omitted. The live sandbox contained no Graph-only candidate to verify that path.

## Readability rerun on RULETRACE-6

The [LinkedIn Story](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-6) returned Clarify on a fresh viewer review. Its automatic result was unavailable for this saved revision. Jira search returned the unrelated event-bookmark Story and Graph added zero readable candidates. The grouped panel showed five warnings, one positive check for user need and outcome, and no critical warnings. Source links followed the findings and controls.

The agent suggested counting link opens. The owner needs evidence that the link helps classmates find each other, so the primary action uses the Story's stated outcome and asks the owner to agree on a pilot success threshold. A direct execution of the review verified red for a current applicable date conflict and a recorded owner stop, yellow for unresolved coverage and overlap, and green for a stated user need. The red cases used local fixtures. The sandbox still needs a live restricted-viewer comparison and wider product-owner trial.

## New-Story trial for the overlap and validation fixes

On Forge development version 3.7.0, [RULETRACE-6](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-6) searched LinkedIn, profile, and link and no longer showed the event-bookmark Story in its standard review. A local execution verified that strong title matches and explicit links are still retained and that excluded candidates are skipped before reading their linked sources.

Created [RULETRACE-8](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8) as a labeled sandbox fixture. Its Story describes a private shortlist of gatherings, deliberately using different words for the same outcome as the bookmark Story. The panel showed **Prepared automatically when this story was saved** and asked for a success threshold alongside the existing acceptance criteria and pilot measure. The standard Jira review returned zero candidates. The optional Graph review examined two additional Jira Stories and flagged [RULETRACE-7](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7) for the shared outcome of returning to an upcoming event before deciding whether to attend. This proves the path on a seeded pair. Search quality on ordinary backlog items is still unmeasured.
