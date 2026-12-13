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
| Manifest | The installed Forge manifest library returned success with zero validation errors. Authenticated Forge CLI lint stopped because the saved developer API token is no longer valid. |
| Sandbox | Jira returned the existing Story and its status, configured field, and project/type/status IDs. The existing board and Confluence display name were renamed. The Confluence alias resolves to TicketAdvisor. These administrative changes do not install the app. |
| Installed-site acceptance | Open. Forge authentication prevented deployment, installation, and a two-viewer test on the actual site. A fresh Story’s automatic marker and rendered panel have not been observed there. |

## Reproduce the installed-site check

1. Follow the [README installation](../../README.md#install-ticketadvisor-into-jira). Verify the selected development site and environment with Forge.
2. Create a **new** backlog Story after enrollment. Open the panel and look for **Prepared automatically when this story was saved**. Record the issue key, creation time, app version and marker. A fresh viewer review alone is insufficient.
3. Link a Jira candidate and a same-site Confluence page. Test a date-bound conflict, correct the date, then rerun. Have a second viewer who can see the Story but lacks access to the Confluence page open the panel. Check that the page title, excerpt, URL and inferred conflict are absent.
4. Confirm the owner can move the issue despite a warning. Record the owner’s choice before and after seeing it and the extra review time. Use ordinary stories too.

The historical manual rehearsal refined visibility while the owner kept their Go. The local replay assessed only what the saved fields and simulated sources could establish. The two outcomes answer different questions. [Trial record](../../.specify/assessments/ticketadvisor/trial-linkedin.md)
