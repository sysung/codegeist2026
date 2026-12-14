# TicketAdvisor pilot results

## What ran in Jira

| Development trial | Observation |
| --- | --- |
| **2.1.0** · [Bookmark an event](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7) | A new Story showed the automatic marker, six findings and **Clarify**. The viewer could open the cited Campus Commons overview, version 8. |
| **Early Graph trial** · RULETRACE-7 | The standard search found the LinkedIn Story. Graph returned no additional readable candidate. The agent judged the proposals different. |
| **Early readability trial** · [LinkedIn URL](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-6) | Five warnings and one positive. A fresh viewer review had no automatic marker for that revision. The agent proposed counting link opens, a weak proxy for finding classmates. |
| **3.7.0** · RULETRACE-6 | The tighter title search dropped the unrelated event-bookmark Story. |
| **3.7.0** · [Revisit gatherings](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8) | Automatic review ran and flagged a missing pilot threshold. Standard search found zero candidates. Graph compared two and surfaced RULETRACE-7 for the shared outcome. |

The last pair was seeded with different wording. It demonstrates retrieval on that pair. Search quality and time saved on ordinary work remain open.

## Local checks

| Surface | Evidence |
| --- | --- |
| Forge | Node 22 built both panel resources and the server. Source and bundle exposed the resolver and trigger. Authenticated Forge lint passed for the sandbox deployment. |
| Inherited suite | Ten checks cover deployment preparation and the earlier decision reader. |
| Event and resolver | Two simulated deliveries produced one private review. A 429 requested retry. A 403 did not. Out-of-project events skipped the issue read. |
| Verdict | A complete Story earned provisional Go. A matching accepted date constraint earned No-go. Meeting the boundary date cleared the warning. |
| Access | Simulated denied pages, archived pages and stale issue links suppressed citations and conflicts. Non-admin enrollment failed. |
| Search | Explicit issue links and strong title matches survived filtering. Weak hits were dropped before reading linked pages. |

## Reproduce the installed-site check

1. [Install and enroll](quickstart.md). Create a new backlog Story and open TicketAdvisor.
2. Record the issue key, revision, app version and **Prepared automatically** marker.
3. Link a same-site decision with a date constraint. Rerun before and after correcting the date.
4. Repeat as a viewer who can read the Story but cannot read the page. Check for a leaked title, passage, URL or conflict.
5. Move the Story using ordinary Jira actions. Record the owner’s decision before and after advice.

**Still open on the live site:** the second-viewer comparison, date-bound conflict replay and workflow transition. Product value needs before-and-after observations on ordinary triage cases. [Manual trial](../../.specify/assessments/ticketadvisor/trial-linkedin.md)

## Checklist readback on 3.8.0

- **RULETRACE-8** showed six checkbox findings, each with an Impact and Action. The primary warning identified the missing pilot threshold.
- Pressing **Space** marked that finding as read. **Rerun saved Story review** cleared the mark and kept the verdict at Clarify.
- The Graph pass compared two extra readable issues and flagged **RULETRACE-7**. Its comparison action appeared above both links in **Sources**.
- Inspected the rendered checklist at desktop width and a 1,000-pixel viewport. Visible baseline bullets fit on one line. Narrower panels can wrap.
- Direct rule execution covered a missing threshold, a complete Story, an owner stop and an explicit absence of contrary evidence. The ten inherited tests and build passed.

## Intake calibration on development 3.9.0

RULETRACE-6 remained in Backlog on its saved revision. A fresh viewer rerun showed **Warnings** with zero findings, plus **User and benefit stated**, **Acceptance criteria stated**, and **Visibility rule stated** under **Checks met**. The keyboard checkbox toggled and reset on the Graph run.

The **Evidence** tab reported zero Jira candidates and two additional readable Graph candidates. The first agent comparison was unavailable. A retry completed and flagged zero additional matches. No current readable linked Confluence decision was verified. The result supports refinement within this search scope. User demand and the benefit to classmates still need owner judgment.

The build and ten inherited tests passed. Direct rule checks exercised the optional pilot threshold, unavailable acceptance field, candidate overlap, accepted date conflict and owner stop.
