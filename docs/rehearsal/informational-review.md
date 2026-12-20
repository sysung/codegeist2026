# What should the owner verify?

Open a saved backlog Story in Jira and choose **View app actions → TicketAdvisor**. Choose **View evidence** under a question. Its sources move to the top of Evidence. **Back to question** brings that same question to the top of Review. Other items stay available in both tabs. A source title opens the record in a new tab.

## Seven Stories in Jira development 3.66

These observations come from the fictional Campus Commons sandbox. They show what the panel displayed in one run. Graph results can vary.

| Story | What appeared in Review |
| --- | --- |
| [Profile link](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-6) | Green **All good**. |
| [Bookmark an event](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7) | One comparison with the shortlist request. |
| [Revisit gatherings](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8) | A pilot target question and a comparison with bookmarks. Evidence 2 showed that neither operation changes an RSVP. |
| [Last shuttle](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-9) | Green **All good**. |
| [Download the weekly lab timetable](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-10) | No launch date to compare with February 1. Evidence 2 attributed the No-go to the other ticket. |
| [Keep practical sessions available without Wi-Fi](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-11) | A pilot target, an owner decision, a date discrepancy and a possible overlap. |
| [Check attendees in during outages](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-12) | “How often does event check-in fail when Wi-Fi is down?” The Story gives no count of failed attempts. |

**Green means the review finished without an open question.** A limited review withholds green. A review never changes Jira status. The owner can keep a proposed date even when it differs from a recorded plan.

## Follow the launch date

The proposal asks for January 15, 2027. The [lab decision](https://one-atlas-rqpr.atlassian.net/wiki/spaces/TICKETADVISOR/pages/11108354) puts the earliest launch 17 days later, on February 1. The registrar still needs to confirm room changes. The link to that decision came from the earlier timetable request.

1. In the proposal, **View evidence 3** opened the date comparison first. The three links identified the proposal, the earlier timetable and the decision.
2. In the earlier timetable, **View evidence 2** opened the related request first. **Back to question 2** returned directly to the comparison in development 3.65. The forward path was repeated in 3.66.
3. Use the [owner recording guide](owner-recording.md) to try changing the date, confirming rooms and updating the owner's recommendation separately.

![The proposal, earlier request and decision in Jira development 3.65](questions/launch-365.jpg)

## Separate check-in delays from cancellations

The [guest list guide](https://one-atlas-rqpr.atlassian.net/wiki/spaces/TICKETADVISOR/overview) explains that a phone can keep a canceled registration until it reconnects. A guest appearing on an old roster and a failed network request are different events. Neither tells us how often a person was unable to check in.

![Development 3.66 linked the correct section but quoted the registration step](questions/guest-366.jpg)

The screenshot shows a limitation. The registration sentence explains who is on the list. It offers little help distinguishing a stale copy from a network problem.

## Where the examples came from

We wrote original descriptions for Campus Commons. Its dates, users, owner decisions and proposed features are fictional.

- [Valparaiso’s scheduling process](https://valpoedu.atlassian.net/wiki/spaces/BP/pages/29139530) and [Strathclyde’s timetable guidance](https://universityofstrathclyde.atlassian.net/wiki/spaces/MS/pages/7277086/Individual%2BTimetable%2BInformation) informed the room confirmation example.
- [Yale’s registration guide](https://yalesom.atlassian.net/wiki/spaces/SC/pages/42307434/Event%2BRegistration%2BSystem), [Case Western’s cancellation guide](https://case.edu/studentlife/services/campusgroups/event-registration-and-refund-guide) and [Wharton’s check-in roles](https://support.wharton.upenn.edu/help/campusgroups-checking-in-event-attendees) informed the event walkthrough.
- Public Jira examples helped separate [who needs an export](https://jira.atlassian.com/browse/JRACLOUD-88117), [which dates it covers](https://jira.atlassian.com/browse/JRASERVER-71885), [what stays available offline](https://issues.apache.org/jira/browse/IVY-879) and [who can see an event](https://jira.atlassian.com/browse/CONFSERVER-53340).

[Current behavior](../../specs/004-evidence-review/spec.md) · [Judge instructions](judge-brief.md)
