# Does an event shortlist need another build?

**Owner decision to check** · Compare the bookmark and shortlist before scheduling a second implementation. Both requests say that only the student sees saved events. Check whether one list works across both entry points. Keep any missing entry point as a specific requirement.

## Round 1 · Compare the requests

Same sandbox, account and three saved Stories on December 19, 2026. The seeded pair is RULETRACE-7 and RULETRACE-8. RULETRACE-6 concerns an optional LinkedIn link. It shares an audience with the pair but serves a different task.

| Starting Story | Jira suggested | TicketAdvisor suggested |
| --- | --- | --- |
| 8 · Revisit gatherings | 7 and 6 | 7 |
| 7 · Bookmark an event | 8 and 6 | 8 |
| 6 · Add a profile link | 7 and 8 | None |

**Jira** · Open **Add linked work item → Show results**. Cancel without creating links.

![Jira suggests the bookmark and profile link together](jira-suggestions.jpg)

**TicketAdvisor 3.20** · Open **Evidence**. Compare two saved requests and their visibility rules. Each line ends with its own source.

![TicketAdvisor shows two linked requests and a question about reuse](paired-sources.jpg)

### How to read this result

- The [native similar work items feature](https://support.atlassian.com/jira-software-cloud/docs/add-files-images-and-other-content-to-describe-an-issue/) found the event pair too. Jira suggests related work broadly. TicketAdvisor asks which work overlaps for this decision.
- Two timed native passes (6, 7, 8 then 8, 6, 7) returned the same candidates. An earlier untimed check of 6 had no visible suggestion yet. Timings in milliseconds were 1975, 404, 521 and 492, 367, 371. The check started on Add and ended after reading the suggestions. Reopening the picker can use cached results.
- Opening and refreshing 3.20 returned the same two relevant directions and a quiet control. Refresh to ready took 2865, 2961, 3214 ms in order 8, 6, 7. The earlier 3.19 run took 3442, 3096, 3820 ms in that order. These are UI waits, not human time saved.
- The filtering already worked in 3.19. The change in 3.20 is the saved comparison. AI selects readable candidate keys. The app quotes the requests and asks about a decision point. Different words do not establish conflicting rules.
- This is one pair and one control, observed repeatedly. It does not measure general accuracy or compare with Jira Triage Agent or Rovo Chat.

### Implementation choice

Two isolated versions competed on decision value, fidelity, differentiation, effort and privacy, and repeatability. The independent review ranked B (21/25) ahead of A (18/25). The maintainer scored B 4/4/4/5/4 and A 4/4/4/3/4. Both favored B’s short Review and paired Evidence. A contributed the field-specific question. We rejected repeating long criteria in each checkbox. A local run with the guide's matching outcomes retained both the feed and detail-page criteria.

The desktop review verified keyboard toggling, marks across tab switches, reset on Refresh, both cited links and the control. Tests, build and Forge lint passed. The first narrow viewport capture retained the desktop dimensions.

## Would January 15 work?

A student needs a lab room number when campus Wi-Fi fails. The new Story (11) proposes January 15, 2027. It has no link to the earlier timetable request (10) or to the accepted decision. Only 10 links to the [sandbox decision](https://one-atlas-rqpr.atlassian.net/wiki/pages/viewpage.action?pageId=11108354).

| What the reviewer saw | What the simulated owner did |
| --- | --- |
| The proposed Story alone | Keep January 15 tentative. Clarify offline access after sign-out. |
| Jira suggested 10, 9, 8, 7 and 6. Development 3.20 compared the requests on 11 and 10. | Investigate reuse of 10. Open it to check timing. |
| Development 3.21 followed the Graph match to the published page on open and Refresh. | Reuse 10. Withdraw January 15. Wait for registrar confirmation and treat February 1 as the earliest launch. |

![The evidence line cites both Jira Stories and the Confluence decision](decision-trail.jpg)

The reviewer was an isolated agent given the information in order. The last step included reading the cited page for the registrar condition. The date comparison runs in code. AI selects related Stories and receives no Confluence text. The native picker showed the earlier Story and took 7.4 seconds to display suggestions on this run. Following its links manually could lead to the same decision. This exercise measures what the surfaces showed, with no claim of human adoption or time saved.

The shuttle Story (9) stayed quiet. The event shortlist (8) surfaced the campus overview through 7 as documentation, without raising a date warning. The source Story (10) lacked a proposed date and prompted verification.

The independent comparison scored A 18/25 and B 17/25. The maintainer scored A 4/4/4/3/4 and B 4/2/4/4/3. A rechecks remote links and preserves the baseline if a Graph page disappears. B contributed the background guard and early exit at the shared three-page limit. The final build checks links against refreshed Stories. No second viewer was available.

## Do two filter requests mean the same thing?

Atlassian closed [JSDCLOUD-5546](https://jira.atlassian.com/browse/JSDCLOUD-5546) as a duplicate of [JSDCLOUD-4090](https://jira.atlassian.com/browse/JSDCLOUD-4090). A customer wanted to filter requests by attributes such as priority and version. An administrator wanted to define choices for the portal. The owner still needs to check whether the available presets cover the customer's use case.

We supplied this known pair to the local comparison function using short paraphrases. We did not run Graph on Atlassian's tracker or use its resolution as input.

| Local input | First result | Revised Evidence |
| --- | --- | --- |
| It would help customers to filter their requests by release, priority or another field. | Title only | The full sentence, labeled Description |
| As an administrator, I want to define a filter for the portal so users can choose it from the list. | Title only | The administrator's request |

Both versions ask the owner to confirm the requests. The change makes the difference visible. This exercise tests what the app shows **after** retrieval. It provides no measurement of discovery accuracy or time saved.

Two reviewers scored the labeled excerpt 23/25 each. Keeping titles alone scored 20 and 21. The main objection was exposure of unnecessary free text. The fallback accepts a short, plain request sentence from a readable Story. It skips rich text, links, multiple lines, common secret labels and unclear formats. The filter cannot detect every sensitive phrase. Use synthetic examples for demos.
