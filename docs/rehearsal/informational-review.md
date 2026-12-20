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

## Follow-up in development

Development 3.67 compares individual sentences in the Jira background and an explicitly linked Confluence section. It uses shared terms relative to the length of each sentence. Two words in common are the minimum. This can still pick the wrong passage. The linked page supplies context for an owner to check.

### Earlier local replay · development 3.67

[Development 3.82](panel-replay.md) replaced the frequency question below. It asks whether the outage delayed entry and leaves the unrelated cancellation out of the evidence.

**When Wi-Fi is down, how many event check-in attempts fail out of the total?**

The Story says “A downloaded list can miss a cancellation”. That doesn’t establish how often attempts fail when Wi-Fi is down.

- “A downloaded list can miss a cancellation.” [Check attendees in during network outages](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-12)
- “A phone that downloaded the list before a cancellation could still show the old entry.” [Who sees a guest list?](https://one-atlas-rqpr.atlassian.net/wiki/spaces/TICKETADVISOR/pages/9404661#Who-sees-a-guest-list?)

To use this on another Story, write the background in an ordinary paragraph. In a separate paragraph type `Product context:` followed by the exact heading linked to the page on your site. Prefer a [heading link copied from Confluence](https://support.atlassian.com/confluence-cloud/docs/insert-links-and-anchors/). The current app keeps a supplied fragment. A plain page link stays a page link. It checks up to three paragraphs under the heading. Missing or ambiguous headings yield no excerpt.

| Input to the local replay | Observed result |
| --- | --- |
| Guest list page denied | The question remained. No guide title, link or excerpt appeared. The review stayed limited. |
| Two fictional invoice exports with a shared goal | “Could one change also cover ‘Download outstanding balances’?” The explanation contrasted invoice number and due date with a row per account and its total. Only the related ticket carried the No-go. |
| Invoice export with a proposed date of TBD | The review asked when to launch. Changing it to January 15 yielded a 17-day difference from a fictional February 1 decision. |
| Invoice export with no related work | A complete result had zero questions. An incomplete result also had zero questions but withheld green. |
| Shuttle Story with three TBD entries | Separate questions covered outcome, acceptance and visibility. |

The replay used local inputs and simulated permissions. It did not open Jira or exercise Teamwork Graph. In the next live walkthrough, use **View evidence** on the check-in question, open the guide, check the cancellation sentence and return with **Back to question**. A copied heading link is preferable because punctuation or a renamed heading can affect scrolling.

## When do the differences matter?

These are local outputs from development 3.68. Two invented launch scenarios use identical dates and different decision owners. They exercise the same code as the deployed panel. This replay used direct decision pages and did not repeat the live Graph traversal.

**Is the January 15, 2027 launch for “Offline lab schedules” intentional?**

That’s 17 days before the earliest launch in Confluence, February 1, 2027. The decision says “Wait for the registrar to confirm lab room changes before offering offline schedules”.

**Is the January 15, 2027 launch for “Invoice export” intentional?**

That’s 17 days before the earliest launch in Confluence, February 1, 2027. The decision says “Wait until finance approves export access”.

**Could one change also cover “Download outstanding balances”?**

To cover both requests, one change would need to include invoice number and due date in the CSV as well as a row for each account and its total.

The two original requirements stay separate in Evidence. Adding “only” to the second requirement kept the quotes separate in Review too. The app could no longer safely describe one combined output. No Jira fields changed.
