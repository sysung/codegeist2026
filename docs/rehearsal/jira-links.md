# Does this Story still depend on the other ticket?

An old Jira link can outlive the plan. A product owner needs to see which ticket depended on which, how the other ticket ended and what still needs checking.

## Public examples

We replayed the following pairs in both directions, then ran one control. We read the public records, shortened the titles and supplied the displayed relation and resolution to `reviewIssue` in memory. We omitted descriptions and held the work type constant to isolate link handling. These are seven local observations on four pairs, with no model, discovery or changes to the public projects.

| Records | What the owner needs to distinguish |
| --- | --- |
| [Reporting dates](https://jira.atlassian.com/browse/JRACLOUD-1636) and [custom fields](https://jira.atlassian.com/browse/JRACLOUD-4704) | The dates request points to a prerequisite closed as Won’t Do. Does the request still depend on those fields? |
| [Closing work](https://jira.atlassian.com/browse/JRACLOUD-43369) and [blocking conditions](https://jira.atlassian.com/browse/JRACLOUD-41433) | The link points to a ticket that itself has a Duplicate resolution. Which requirement remains uncovered? Neither field identifies an authoritative original. |
| [Portal filter presets](https://jira.atlassian.com/browse/JSDCLOUD-4090) and [configurable columns](https://jira.atlassian.com/browse/JSDCLOUD-3932) | The second ticket has a Fixed resolution. The owner must still check whether its scope includes administrator presets. |
| [Portal filter presets](https://jira.atlassian.com/browse/JSDCLOUD-4090) and [customer filters](https://jira.atlassian.com/browse/JSDCLOUD-5546) | Control. The closure note mentions a duplicate, but the link between these records says only that they are related. |

On `10ec392`, all six directional examples produced the same generic reuse question. The control also got that question. The app displayed meaningful resolutions where available, but omitted the relationship in every case.

With the change, Review named both ends in all six directions and asked which requirement still mattered. Evidence kept the matching direction above the cited pair. The related-only control retained its generic comparison. The public examples were withheld from both implementation workers. They are small, hand-selected cases. They cannot measure general accuracy or time saved.

## How a link becomes a question

| Jira label on this Story | Owner question |
| --- | --- |
| is blocked by | What, if anything, do we still need from that ticket? |
| blocks | Does the linked ticket still depend on this Story? |
| duplicates | What, if anything, is missing from that ticket? |
| is duplicated by | Does this Story cover all of the linked request? |

Jira admins can customize the label on either end. TicketAdvisor uses the [label for the populated endpoint](https://developer.atlassian.com/cloud/jira/platform/issue-linking-model/) and checks the target against readable evidence. Only these four English labels receive special wording. A ticket’s resolution cannot establish the direction. A link alone cannot establish that work shipped.

We exercised the viewer review locally with in-memory sources. Changing a resolution, removing a link during the model call or revoking the linked ticket withheld the result as stale. A repeated identical link produced one finding. Opposing directions asked which link applies. An ambiguous endpoint, a mismatched ticket key and a custom label produced no directional claim. A bare Done supplied no resolution text. A separate decision note and resolution appeared together.

Two implementations passed the six assigned examples. The independent reviewer scored A 22/25 and B 20/25. The maintainer scored A 19 and B 18. We chose A for its resolution handling and separate advisory findings. We borrowed B’s per-ticket lookup. Both versions left a second, misleading reuse question in Evidence. We replaced it with the recorded link and added a final check for changes during the review.

## Live Jira walkthrough

We used the same sandbox account on December 19. Both event Stories began in Backlog with no Jira issue links. We temporarily linked [the shortlist](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8) to [the bookmark](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7). Each row below describes a separate state of that pair.

| Saved link from 8 to 7 | Review on 8 | Review on 7 |
| --- | --- | --- |
| None | Possible overlap with 7 | Possible overlap with 8 |
| is blocked by | What does the shortlist need from the bookmark? | Does the shortlist still depend on the bookmark? |
| duplicates | What does the bookmark leave out? | Does the bookmark cover the whole shortlist request? |
| Removed, then refreshed | Possible overlap with 7 | Possible overlap with 8 |

Development 3.36 asked whether one feature could meet both visibility rules even when Jira showed a dependency. In 3.37 the direction appeared, but Impact repeated the relationship and one ticket number wrapped awkwardly. In 3.38, the heading names the link and Impact explains the planning risk. Both tabs matched Jira in all four directions. Jira already displayed those links. The contribution here is the owner question and the change back to uncertain similarity when the link disappears.

| Review · warnings only | Evidence · both sources |
| --- | --- |
| ![Dependency question and independent pilot threshold warning](link-review.jpg) | ![Recorded direction and both requests with Jira citations](link-evidence.jpg) |

The screenshots show the temporary dependency at 430 CSS pixels in Chrome. We removed both trial links, confirmed both Stories remained in Backlog and checked both directions again. The pilot warning stayed on 8. The shuttle control had no warnings, the timetable kept its launch conflict and owner No-go, and the RSVP Story still questioned demand. No owner made a scheduling decision in this exercise.
