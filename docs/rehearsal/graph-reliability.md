# What happens if the AI misses a match?

An owner reviewing [RULETRACE-11](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-11) needs to know that a January 15 release conflicts with an accepted February 1 boundary. The [decision page](https://one-atlas-rqpr.atlassian.net/wiki/pages/viewpage.action?pageId=11108354) is linked to [RULETRACE-10](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-10). The two titles differ. Both Stories name the same audience, scope and outcome.

A [previous Jira refresh](comparison.md#replay-on-development-334) briefly omitted the overlap and showed limited evidence. We could not establish the cause from the logs. We reproduced a way to lose the same evidence locally by returning an empty comparison from the model.

## Read the two results separately

- **Jira Cloud** checks what owners see on the installed app. On each build we opened 10, 11 and 12 together and used Refresh twice on each. We checked the overlap in both directions, the date conflict on 11 and the absence of a timetable warning on the unrelated RSVP request.
- **Local checks** control the failure. We called the viewer review and Graph comparison functions in Node 22 using in-memory responses in place of Forge services. We varied the model response or the source read on the same timetable pair. These observations cannot establish the frequency of service failures or what an actual second viewer sees.

## Controlled failures

The old and new versions received the same synthetic Jira records. “Both” means the related Story and the date conflict from its linked decision. Each run requested one model comparison.

| Condition | Before | After |
| --- | --- | --- |
| Model selected the earlier Story | Both | Both |
| Model returned no matches | Neither, indicated complete | Both, limited |
| Invalid JSON, provider exception or unknown key (three runs) | Neither | Both, limited |
| Another candidate became unreadable | Neither | Both, limited |
| Matched Story became unreadable or changed revision | Neither | Neither |
| Decision page or its Jira link disappeared | Story only | Story only |
| Graph unavailable | Neither | Neither |

A separate warehouse pair described tracing failed temperature checks to a pallet. Matching fields recovered that pair on an empty response and a provider exception. Neither result inherited the timetable conflict.

Nine controls with an empty model response produced no overlap. They varied the audience, scope or outcome, repeated the outcome, omitted the scope, supplied three boilerplate examples or used a URL as the outcome. When only the model connected two Stories, changing an unrelated input removed the comparison.

## Why this approach

We compared two implementations on the same revision. One made the match basis visible and refreshed the Jira citation. The other checked source identity more closely and handled omitted and excess results. Both passed the four initial cases. The independent reviewer preferred the first (18 vs 16 out of 25). The integrator preferred the second (21 vs 18). We combined those strengths.

- Match explicit **Audience**, **Scope** and **Outcome** after normalizing case and spacing. Skip ambiguous or generic values. Short or unfamiliar wording can still fall through to AI.
- Give exact matches priority within two comparisons. Count all linked pages toward the same three-page limit. Recheck Jira access, page version and link before showing the decision.
- Keep the limited-evidence icon if the model omits an exact match or results exceed the limit. A matching outcome raises a question for the owner. It does not establish that two requests are duplicates.

## Jira Cloud results

| Build | Both timetable Stories surfaced each other | Date conflict on 11 | RSVP only questioned demand |
| --- | ---: | ---: | ---: |
| Development 3.35 | 6/6 | 3/3 | 3/3 |
| Development 3.36 | 6/6 | 3/3 | 3/3 |

The paired Jira runs show no observed change in detection rate. We did see the new explanation. Both timetable Stories displayed **Same audience, scope and outcome**. A separate check on RULETRACE-8 used **AI comparison** for the bookmark match with RULETRACE-7. The two routes can present the same question without attributing a field match to the model.

### Two examples at 430 CSS pixels

These are Jira Cloud in a narrow Chrome window. Native Jira mobile remains untested.

| Review · RSVP request (12) | Evidence · Timetable request (10) |
| --- | --- |
| ![Yellow demand question about failed check-ins and the lack of a prior evaluation](rsvp-review.jpg) | ![Field match with linked tickets, recommendation on 11 and accepted Confluence decision](graph-evidence.jpg) |

The RSVP Story describes what to do during an outage. The missing fact is how often connectivity actually prevented check-in. No evaluation surfaced in the sources checked. A paper roster would test a workaround using made-up names and a simulated outage. It would tell us little about real demand. The panel leaves that experiment and the decision to the owner.
