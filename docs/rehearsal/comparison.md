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
