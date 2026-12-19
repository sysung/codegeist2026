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

## What if the AI links unrelated work?

On development 3.42, [one live review](mvp-cases.md#what-jira-showed) connected an organizer’s door list to two student timetables. All three involved outages. Opening a room schedule would not check in a guest. An unrelated No-go appeared beside the organizer’s question. The next Refresh dropped both matches even though the request stayed the same.

We replayed the **selected keys** locally. We do not know why the model chose them. We supplied Graph, Jira and model responses in memory and used the real Graph comparison and planning code. These are controlled observations, separate from the sandbox runs.

| Model returns | Development 3.42 logic | Revised logic |
| --- | --- | --- |
| Both timetables for RSVP, with and without the host’s concern | Two suggestions, both sent to linked-page lookup | Neither suggestion. No page lookup. Limited comparison. |
| RSVP for the timetable | RSVP suggested | Withheld |
| Wrong RSVP plus the actual timetable | Both candidates | Only the timetable and its links |
| No match for the timetable pair | Exact match remains | Same |
| Same outcome across teams, or a bookmark paraphrase missing scope | AI comparison and related Story in planning history | Comparison kept separately from planning history |
| Unrelated release and room requests | Comparison | Withheld |
| Access revoked on the suggested ticket or a different AI input | No AI comparison | Same |
| Both timetables correctly paired | Field match | Same |

Each column covers eleven calls, one per input. Each call requested one model response and reread every candidate. We checked which tickets reached linked-page lookup. No live restricted user took part.

**Design choice** · A filtered suggestions when audience and scope differed. B required usable fields on both Stories and differences in **audience, scope and outcome**. Both removed the false timetable suggestion. Only B retained the same outcome across teams. The independent reviewer scored B 21/25 and A 17/25. The maintainer scored B 21 and A 16. Both candidates completed the trial.

The revised code uses B’s rule during the existing field comparison. Both candidates initially reported a complete comparison on a rejected pair. The final panel signals limited coverage. AI-only suggestions retain their own citations and stay out of the demand question’s history. A linked page must still pass the separate decision checks.

**Tradeoff** · Different wording in all three fields can hide a genuine match. Sparse data or one shared value can still produce a false positive. A product owner should open both sources before acting on an overlap.

### Development 3.43 in Jira

We opened 8, 9, 10, 11 and 12 and refreshed each twice. We then restored the same three fictional feedback lines used during the false alarm and ran three more reviews on 12.

| Check | Observed |
| --- | --- |
| 12 with and without feedback | 6/6 stayed clear of both timetables. The original asked about failed check-ins. The edited version asked how the options address late cancellations. |
| 10 ↔ 11 | 6/6 found the other timetable. All three runs on 11 retained the date conflict and owner's No-go. Evidence on 10 identified the three matching fields. |
| 8 → 7 | 3/3 found the bookmark. Evidence identified the AI comparison. |
| 9 | 3/3 showed no intake warnings and six checks. |

Afterward we removed the feedback and verified the original six lines, Backlog status and demand question. A clean run cannot tell us which keys the live model returned internally. Only the controlled replay forced the wrong keys.

## Why does this decision apply?

The timetable owner proposed January 15. The campus team agreed to wait until at least February 1 for the registrar to confirm room changes. That leaves two different questions. Has the registrar confirmed the rooms? Does the owner still recommend deferring the Story? Changing the date alone answers neither.

[Story 11](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-11) → [earlier timetable Story 10](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-10) → [accepted Confluence decision](https://one-atlas-rqpr.atlassian.net/wiki/pages/viewpage.action?pageId=11108354)

| Temporary Jira link to Story 10 | Teamwork Graph after unlinking |
| --- | --- |
| ![Date conflict and accepted decision via an explicit Jira link](jira-decision.jpg) | ![Same dates and source chain via matching fields in Graph](graph-decision.jpg) |

**Jira Cloud** · On 3.43, adding a temporary “relates to” link removed the intermediate ticket from the date citation. On 3.44 the citation included all three records. Evidence quoted the saved decision. Removing the trial link restored the original unlinked Stories. Graph found the same decision through 10. We verified the Backlog status and original January 15 date. The screenshots show a narrow Chrome viewport.

One earlier 3.44 run with the link also suggested the unrelated shuttle request. The suggestion disappeared on reload. The shuttle and lab Stories mention timetables, but the tasks are different.

### What if the page link disappears?

We ran the viewer, source and Graph functions locally with simulated Jira, Graph, model and Confluence responses. The Story revision stayed fixed while the remote link changed. Earlier code still showed a date conflict after its last Jira link disappeared.

| Change during comparison | Revised result |
| --- | --- |
| Final link removed or unreadable | Omit the page, its warning and planning note. Signal limited coverage. |
| Two tickets link the page and the first loses its link | Cite the surviving ticket. |
| Direct and indirect links survive | Cite the Story and page once, directly. |
| Only a Graph match still links the same page | Cite that ticket without using another page slot. |
| Standard page version changes | Discard the stale review. |

These were controlled checks on both sides of the date boundary. The live sandbox check used one account. An independent restricted viewer still needs to confirm access behavior.

Both candidate implementations passed four initial cases. The independent reviewer scored B 23/25 and A 22/25. The maintainer scored B 21 and A 20. We kept B’s shared confirmation helper and A’s intermediate planning citation. The final version checks links once per relevant ticket after comparison, combines the two discovery routes and calculates findings from the confirmed pages. No extra model calls or storage.

### When Graph or Confluence becomes unavailable

Development 3.62 · Source `b04f643` · [Hosted scope change](../release-rehearsal.md#what-if-the-launch-decision-disappears)

We called the viewer review, Jira source selection and Graph comparison in Node with simulated service responses. We used the two [lab Stories and decision](mvp-cases.md#follow-a-prior-decision), no direct page link on the proposal, no title candidates and an empty AI selection. We repeated the sequence to inspect the returned citation URLs and timing message.

| Step | What came back |
| --- | --- |
| All sources available | The matching fields lead through the earlier Story to the 17-day conflict. |
| Graph returns 403 twice | Both results say **Check launch timing**. Neither includes the earlier ticket key, page title, page URL or February 1. |
| Restore Graph | The conflict and source path return. |
| Confluence returns 403 | The earlier Story remains readable. The warning cites only the proposal. No page title, page URL or February 1 appears. |
| Restore Confluence | The conflict and source path return again. |

The hosted check changed the earlier Story’s scope. It did not change permissions. A second account with restricted access remains untested.

**Two decisions** · In a second local check, we supplied one page confirming January 15 and a stricter page setting February 1. Review showed both the source-specific confirmation and the conflict. With only the January page and a known link gap, it showed the confirmation plus **Check launch timing**. When the inputs contained only the January page and no indication of another link, the confirmation stood alone. A new review cannot reconstruct an undiscoverable constraint. This is a limitation of the current design.

## What counts as overlap?

A lab timetable and a bus timetable can both be visible to students. One helps a student find a room. The other helps them catch the last bus. Sharing a word in a visibility rule should never put the bus in the owner's list of warnings.

| What the sources support | What the owner sees |
| --- | --- |
| The same audience, scope and outcome | A comparison that can include the earlier decision and a verified link to its source. |
| AI chooses a pair with supporting task or outcome wording | A possible overlap. Check both requests. The other owner's decision stays separate. |
| AI chooses a pair without enough shared wording | At most one short “Same need?” question at the end of Evidence with a Jira link. No warning or linked page lookup. |
| All three usable fields differ | No AI comparison for that pair. The limited evidence icon remains. |

**Jira Cloud, December 19** · We opened Stories 7 through 12 and refreshed each twice on 3.44 and 3.45. All 18 reviews per build preserved the expected overlap, date, intake and demand signals. Both builds found the event pair in both directions on all six attempts. We saw no improvement in those live counts.

We separately restored the temporary “relates to” link from 11 to 10 that had accompanied one false alarm. On 3.45 neither tab mentioned the shuttle. The date still cited 11, 10 and the accepted Confluence decision. After unlinking, Graph found the same earlier Story and decision. We verified that the temporary link was gone.

**Controlled replay** · We forced the model to select the other ticket in 12 pairs. The shuttle could appear as an unverified Evidence question, with no warning. The same rule kept a potentially useful lead for “save a draft” and “preserve an incomplete form.” Both event directions remained warnings. A conflicting RSVP and timetable pair disappeared entirely. When the second read denied access, all 12 pairs lost the candidate. This simulated response does not establish what a second Jira account can see.

**Tradeoff** · Similar wording can coincide by chance. A genuine paraphrase can rank too low, and an AI question can be irrelevant. The independent reviewer scored A 20/25 and B 15/25. The maintainer scored A 20 and B 17. Both designs lost the draft pair. The final version uses A’s task comparison and B’s excerpt validation, with a single lower-priority question for weak matches. The check uses one model call.

## Can a title change bring in the wrong decision?

Yes. We temporarily renamed the fictional RSVP Story **Keep RSVP lists available without Wi-Fi**. The lab Story is **Keep practical sessions available without Wi-Fi**. A title search connected them. Their audiences, scopes and outcomes all differ.

| In Jira Cloud | What the organizer saw |
| --- | --- |
| 3.45, reworded title | A comparison with the lab timetable and its No-go. The demand question repeated that recommendation. |
| 3.46, same saved Story, Refresh and reopen | “What share of attempts to check attendees in failed for this reason?” Neither tab mentioned the lab Story. The limited evidence icon remained. |
| 3.46, original title restored | The same demand question. Story 11 retained its own No-go and its 17-day conflict, with the earlier ticket and accepted decision linked. |

We restored **Check attendees in during network outages** and verified the saved title after reloading Jira. Across Stories 7 through 12, one open and two refreshes each preserved the 18 expected signals. The extra title case shows a specific correction on fictional data. We did not observe an owner change a real decision.

### What happens to deliberate links?

A recorded Jira link can explain why different requests matter to each other. TicketAdvisor keeps that relationship and checks that it survives both rereads. The shared comparison rule screens a search result before following its page links when all three fields disagree. A weaker title match can still carry a recommendation in its own comparison. It cannot supply the explanation under the demand question.

We ran 16 local variations with simulated Jira and Graph responses. An identical title alone could not override three conflicting fields. Matching fields, valid “relates to” and duplicate links retained the comparison. Removing a link during review returned a stale result. A wrong key and a malformed two-ended link failed to establish a relationship.

**Limit** · This rule compares recorded wording. Three paraphrased fields could hide relevant work. When fields are incomplete, unrelated title matches can still appear. Check the source before deciding.

The independent reviewer preferred A 22/25 to B 19/25. The maintainer scored them 22 and 20. We kept A’s discovery and reread checks, added B’s link validation and shared field parser, and separated title matches from the demand history.
