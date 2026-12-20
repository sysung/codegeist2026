# TicketAdvisor MVP scenarios

**Current panel** · Start with the [numbered questions and evidence](panel-replay.md) or [record the launch exercise](owner-recording.md). Checkmarks, severity labels and scores below describe earlier builds. The current panel asks about specific differences and explicitly unfinished requirements. Omitting an optional heading alone does not trigger a question.

The original 30 manual cases cover three quiet controls, eight single issues, three prior decisions, five combinations, five ambiguous answers and six checks on demand. Four [free-text cases](#review-free-text) and four [related decision cases](comparison.md#replay-on-development-334) bring the total to 38. We ran them across development builds and repeated selected cases after fixes. Edit one Story between runs so that identical copies do not create false overlap warnings. The data is fictional. Keep every Story in Backlog and choose **Refresh** after saving each edit.

| Sandbox Story | Product owner’s question |
| --- | --- |
| [9 · Last shuttle](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-9) | What do I need to add before refinement? |
| [10 · Lab timetable](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-10) | Is a prior decision relevant? |
| [11 · Practical sessions](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-11) | Can we reuse 10 and still meet the proposed date? |
| [12 · Offline check-in](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-12) | How often did a network outage actually prevent check-in? |

## Start with a clean Story

Paste the text below into Description. Leave any separate acceptance field empty for this exercise. TicketAdvisor can compare instructions in both places. If the configured field is unreadable, the panel names the affected Story and withholds green.

```text
Audience: Students
User need: Find the last shuttle home from the library
Outcome: Reach the stop before the last bus leaves
Acceptance criteria: Show the final departure and stop for the selected day.
Visibility: Anyone on campus can see the timetable.
Validation: Count students who identify the last ride without help.
Success threshold: At least four of five students find the correct stop and time.
```

**What counts as a pass** · Check the expected finding and its source. Check that unrelated warnings stay absent. A complete review without open questions shows **All good**. Only the owner can decide whether to proceed.

### Quiet controls

| Case | Edit to 9 | Observed in development 3.21 |
| --- | --- | --- |
| G1 | Use the original | Three checks met. No warning. |
| G2 | Add the optional details below | Six checks met. No warning. |
| G3 | Remove visibility and both pilot lines | Two checks met. No warning. |

```text
Existing work: Route maps show stops but omit last departures.
Prior decisions: No related decision found during the sandbox review.
Risks: Holiday service changes may leave a rider stranded.
Alternatives: Link to the transport office timetable.
Evidence: Sandbox rider missed the last bus after a late library session.
Counterevidence: Daytime riders already use the route map.
Uncertainty: Transport staff must confirm holiday exceptions.
```

### Isolate one warning at a time

Restore G1 before each edit. All eight appeared separately on 9 in Jira development 3.21.

| Case | Change | Warning | Owner action |
| --- | --- | --- | --- |
| S1 | Omit User need | User problem unclear | Name the difficult task. |
| S2 | Omit Outcome | User benefit unclear | Describe what success looks like. |
| S3 | Omit Audience | Audience unclear | Identify the riders. |
| S4 | Omit Acceptance criteria | Acceptance criteria missing | Give one observable timetable result. |
| S5 | Set Visibility to TBD | Visibility rule unresolved | Decide who can see the timetable. |
| S6 | Omit Validation | Pilot measure missing | Say how to observe riders. |
| S7 | Omit Success threshold | Pilot threshold missing | Choose a minimum result. |
| S8 | Add `Owner recommendation: No-go` | Critical owner No-go | Ask what would justify reopening. |

Neither missing discovery notes nor an absent pilot plan alone triggers a warning. Once a pilot measure or threshold is present, both should be usable. A stated visibility decision is checked for completeness. An omitted one stays optional.

## Follow a prior decision

Use [the launch comparison](comparison.md#would-january-15-work) for the source links and observed decisions. Only Story 10 links to Confluence. Story 11 has no explicit link to 10.

| Case | Setup | Observed in development 3.21 |
| --- | --- | --- |
| D1 | Open 10 with a linked commitment and no proposed date | Decision needs verification. |
| D2 | Open 11 with January 15 proposed | Critical conflict with February 1 and a possible overlap with 10. Both survived Refresh. |
| D3 | Open 8 with its possible overlap with 7 | The campus overview appears as context. No date conflict. The missing pilot threshold remains. |

From development 3.45 onward, an AI comparison alone in D3 cannot pull in a linked page. Verify the two Story links and the missing pilot threshold.

To reproduce D2, publish the following fictional decision in your test space. Paste the page link as a hyperlink on the earlier Story only.

```text
Decision: Wait for the registrar to confirm lab room changes before offering offline schedules.
Status: Accepted
Owner: Campus product team
Audience: Students
Scope: Offline lab schedules
Not before: 2027-02-01
```

**Earlier Story** · Download the weekly lab timetable

```text
Audience: Students
User need: Save the lab timetable on my phone
Outcome: Find my lab room without an internet connection
Scope: Offline lab schedules
Acceptance criteria: A downloaded copy shows the lab room and time in airplane mode.
Visibility: Only the enrolled student can see saved classes.
```

**New Story** · Keep practical sessions available without Wi-Fi

```text
Audience: Students
User need: Open a saved timetable when campus Wi-Fi drops
Outcome: Find my lab room without an internet connection
Scope: Offline lab schedules
Acceptance criteria: A student who synced on campus can see the next room and start time in airplane mode.
Visibility: Only the enrolled student can see saved classes.
Proposed date: 2027-01-15
```

Graph indexing and model output can vary. Check the three links under Evidence. To isolate the date rule when a match is missing, link the decision directly to the new Story. Count that as a direct-page check.

## Combine failures and correct one at a time

These runs used development 3.22. Each row describes a separate review.

| Case | Change | Observed result |
| --- | --- | --- |
| C1 | On 9 remove Audience and Outcome. | One warning names both gaps. |
| C2 | On 9 keep only Visibility set to TBD, the threshold and an owner No-go. | Five findings cover seven gaps. Both tabs name audience, need and outcome together. No checks met. |
| C3 | On 11 add the two lines below. | Both critical findings, the missing threshold and the overlap appear. Evidence cites the No-go separately from the page. |
| C4 | In C3 change January 15 to February 1. | Only the date conflict disappears. Evidence confirms the date meets the boundary. |
| C5 | On the original 11 change January 15 to January 31. | A one-day conflict appears along with the possible overlap. |

```text
Owner recommendation: No-go
Validation: Count students who find the room offline.
```

![Separate critical warnings for the saved No-go and the 17-day date conflict](combined-review.jpg)

![Evidence links the owner vote to the Story and the launch date to the decision](combined-evidence.jpg)

**Why separate the warnings?** Fixing the launch date does not reopen a declined request. Ask the owner what would justify revisiting the work. Check whether the existing timetable meets the offline requirement before planning a second build.

**Local only** · Two applicable pages set February 1 and March 1 boundaries. Before the change, reversing page order could change the selected date. In both orders the review function now uses March 1, identifies the registrar and gives each page its own evidence line.

**Implementation choice** · The independent reviewer scored B 24/25 and A 21/25. The maintainer scored B 5/4/5/5/5 and A 4/4/4/4/4. B gave each decision its own stable checkbox. A supplied the shorter grouped question and kept grouped gaps out of the model prompt. Both initially combined different date sources into one line. The final version separates them to avoid attributing one date to every source.

## Test incomplete answers

We ran A1–A4 on development 3.24 and A5 on 3.28 in Jira.

| Case | Change | What appeared |
| --- | --- | --- |
| A1 | On 9 set acceptance to “To be determined.”, visibility to “Not yet decided.” and threshold to “Not yet defined.” | Three warnings. Earlier versions showed no warning. |
| A2 | On 11 enter both February 1 and January 15 as Proposed date lines. | Verify the decision and keep one date. The overlap stays visible. Earlier versions treated the last date as authoritative. |
| A3 | On 9 set Validation to TBD and Success threshold to “To be determined.” | One warning asks for both. |
| A4 | On G2 use “Only enrolled students can see pending items.” for Visibility. | Six checks met. A word inside a real answer did not trigger a warning. |
| A5 | On C3 add a second Owner recommendation of Go. Reverse the order and refresh. Remove Go. | Both orders ask “Which decision is current?” The independent date conflict, overlap and pilot gap stay visible. Removing Go restores the recorded No-go. |

We restored G2 on 9 and C3 on 11, then reopened 6, 7 and 8. The profile Story stayed quiet and the event pair still appeared in both directions.

**Local only** · The configured acceptance field took precedence. A placeholder decision owner or explicit undecided decision triggered verification. Removing the optional Decision label from an otherwise valid commitment preserved the date conflict. An unrelated blank replacement field stayed contextual.

**Implementation choice** · The independent reviewer preferred B 20/25 over A 19/25 for date handling. The maintainer scored A 4/3/4/5/3 and B 3/4/4/5/2. Both broke at least one comparison because a callback received an array index as its second argument. B failed on ordinary related Stories. We used A’s duplicate tracking and separate pilot case, B’s trimmed labels and broader placeholder recognition, and fixed the callback. Matching is limited to recognized whole answers.

## Would offline check-in help?

The product owner chose **Clarify** before seeing TicketAdvisor. A crowded venue might have reliable Wi-Fi. We need to know whether outages actually prevent check-in, whether someone already investigated the problem, and what a smaller change could achieve.

[Story 12](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-12) asks club organizers to use an offline RSVP list that expires after the event. The [product overview](https://one-atlas-rqpr.atlassian.net/wiki/spaces/TICKETADVISOR/overview) describes reservations and cancellations. We found no evaluation of offline check-in there. The manual overview check was separate from the app review.

![Jira shows a yellow advisory asking how often check-in fails and proposing a smaller trial](demand.jpg)

| Case | Change to 12 | Observed in development 3.26 |
| --- | --- | --- |
| P1 | Original Story | Three checks plus one advisory. Count failed attempts. Try a manual checklist with mock names. |
| P2 | Add a Prior decisions note about reliable Wi-Fi at a staffed entrance and an Alternatives line suggesting a staffed desk. | Both tabs quote the earlier note with a Story link. Review asks what the new proposal adds and compares the saved alternative. |
| P3 | Write “We assume crowded venues have bad Wi-Fi” under Evidence. | False pass. It treated an assumption as evidence. |
| P4 | Replace that assumption with a fictional drill where two of twenty people could not check in. | Evidence recorded. A drill shows the failure mode but cannot establish how often it occurs at real events. |

The native picker suggested the lab, event and shuttle examples. A suggestion alone cannot establish that someone evaluated this feature. We restored the original Story after the edits.

**Implementation choice** · The independent reviewer preferred B 21/25 to A 14/25. The maintainer scored B 4/4/4/4/4 and A 4/2/3/4/2. B uses saved wording for a small trial and keeps Confluence text out of the model. A contributed audience and scope matching for earlier decisions and reuse of a saved alternative. We kept the prompts with the relevant checkbox. The Graph comparison still uses one model call.

### Recheck against the informational spec

Development 3.27 supersedes the trial advice above. The owner had already chosen Clarify. After reading the 3.26 review, the owner questioned why a mock checklist would establish demand. It cannot. The new panel asks for the failure rate and leaves the next move to the owner.

![The saved Story has no failure rate or earlier evaluation in the sources checked](informational.jpg)

| Case | Saved information | Observed in Jira |
| --- | --- | --- |
| P1 | Original 12 | Demand unverified. One yellow question and three checks. No generated trial. |
| P2 | Prior note and staffed desk from P2 above, alongside P3 or P4 | The saved alternative and prior note were cited separately. |
| P3 | Explicit assumption | Assumption needs evidence. The supporting evidence check disappeared. |
| P4 | Sandbox drill | Real-world frequency unknown. Evidence identifies the simulation. |
| P5 | Three failures in forty at one gate, sixty successes at another | Mixed evidence. Both tabs cite the counterexample. The question compares rates by setting. |
| P6 | One reported observation and “No counterevidence observed.” | Supporting evidence recorded. No mixed-evidence warning. |

All figures in P4–P6 are fictional. We restored P1 afterward. G2 still showed six checks. C3 still showed four warnings. The recording repeated C4 and then we restored C3. No Jira statuses changed.

**Design review** · Both proposals rejected a Suggestions box. Independent scores were 23/25 for B and 21/25 for A. The maintainer scored B 5/5/5/4/5 and A 4/4/4/5/5. B kept the question about a saved alternative. A kept the question under the finding with source wording in Evidence. Discoverability was the best argument for a box, so the question sits above Checks met.

**Evidence handling** · The independent reviewer preferred B 22/25 over A 17/25. The maintainer scored B 5/4/4/4/4 and A 3/3/4/3/3. B distinguishes a drill from an observation and shows counterevidence even with supporting notes. A contributed handling of explicit absence. These are wording checks, so indirect assumptions can still pass.

## Review free text

We used Story 11 for each edit, checked the results after Refresh, and restored C3. These examples test partial wording. They do not imply that TicketAdvisor understands arbitrary prose.

| Case | Description | Jira result |
| --- | --- | --- |
| F1 | As a student, I want to save the lab timetable on my phone and find my lab room without Wi-Fi. | 3.29 missed all three parts of the request. In 3.30 and 3.31 the audience and task were recognized. The benefit still needs clarification. |
| F2 | I want to save a lab timetable to find my room without Wi-Fi. | 3.31 recognized the request and asked for the audience and outcome. The parser does not infer intent from every use of “to.” |
| F3 | It would help students to save the lab timetable and find their room without Wi-Fi. | 3.31 showed the full sentence labeled Description in Evidence next to the Graph match to 10. Review still asked for the three parts in a recognized format. |
| F4 | As a student, followed by a line break and “I want to see my timetable so that I can find my room.” | 3.32 restored the split-line form. Jira showed User and benefit stated and quoted “I can find my room.” We then restored C3. |

## Can a product owner raise a concern without reporting a failure?

We reviewed our own question about adding a Suggestions box. A reviewer wanted to understand how a proposed manual fallback would work. The same reviewer worried that recommending a workaround could steer the decision. TicketAdvisor 3.40 treated those comments as different experiences and asked for failure counts. Removing “when” from the need hid the concern. Neither version helped the owner.

**Product decision** · Keep the question beside the finding. A volunteer can time check-ins against a mock list with Wi-Fi off and compare the marks with the actual list afterward. This exercise can reveal missed cancellations. It cannot show whether an outage has ever delayed entry. An owner can investigate that separately and decide whether to defer.

### Repeat in the Jira sandbox

Add these fictional lines to the [RSVP Story](../judge-guide.md#check-whether-a-feature-is-worth-building).

```text
Evidence: One host wants to keep the line moving.
Counterevidence: The same host worries about missing late cancellations.
Alternatives: Staff a second connected check-in desk.
```

The desk is a possibility the Story author supplied. A product owner could ask how either approach would handle a cancellation that arrived after check-in began. A second desk may reduce the line and still fail during an outage. An offline copy may keep the line moving and miss the cancellation.

### Why this wording?

Two independent versions passed the six starting examples. Both asked a new question on the expanded shuttle Story (G2), even though it already contained a pilot measure and threshold. The independent reviewer scored B 20/25 and A 19/25. The maintainer scored B 18 and A 17. No candidate dropped out.

We used B’s separate handling of observations, drills and missing evidence. A kept a standalone counterexample visible. We kept that detail in Evidence. Neither version needed to guess who spoke. We shortened the question and kept one finding for both sides. A Story with a measure and threshold gets a check that asks whether the pilot covers the concern. That check confirms documentation only.

We replayed the Suggestions question locally with and without a “when” clause. Both versions now ask how each option addresses the concern. Explicit absence, repeated fields, drills and valid failure counts retain their own handling. Long or linked observations may require opening the source. The app cannot tell whether the reported concern is justified.

### What Jira showed

| Review | Evidence |
| --- | --- |
| ![A yellow question asks how the options handle late cancellations.](feedback-review.jpg) | ![The same host provided the request and concern. The desk came from Alternatives.](feedback-evidence.jpg) |

Development 3.41 kept all six checks on 9 without an extra warning. Story 8 retained the match with 7. Story 11 retained its date conflict and owner decision. Development 3.42 moved the three feedback lines together above routine checks. We restored the original six lines on 12. It remained in Backlog and the demand question returned.

**False alarm** · One 3.42 run also suggested the two lab timetable Stories (10 and 11). Review carried the other owner's No-go into the history of the RSVP example. Refresh on unchanged input dropped both. These screenshots show the later result. Neither a shared outage condition nor AI similarity alone establishes a previous evaluation.
