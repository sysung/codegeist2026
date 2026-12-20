# Record your Jira walkthrough

Use the development sandbox. Keep unrelated tickets, account details and notifications out of frame. Pick one flow to try first. Speak your own decision before opening the panel.

## Start here · Do bookmarks and shortlists need separate lists?

1. Open [Bookmark an event](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7) and choose **TicketAdvisor**. Look for the comparison with [the shortlist](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8). If the comparison is missing, record that result. The [two-Story setup](../judge-guide.md#2-existing-story-to-cite) also works in an empty sandbox.
2. Choose **View evidence**. Where would a student find an event saved from each place? Would saving it twice create two entries?
3. Choose **Back to question**. If you think the warning is wrong, choose **Dismiss**. Refresh the review. Your teammates still see their own questions.
4. Open **Show dismissed** and choose **Restore**. Evidence stays available throughout. Dismissing the last question shows **No open questions**. A complete review with no findings earns **All good**.

You can do this without editing either Story. Dismissals last up to 12 hours and apply only to the current evidence.

## Can the evidence explain a failed check-in?

1. Open [the check-in Story](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-12). Say what would make an offline list worth building.
2. In **TicketAdvisor**, open **View evidence**. The request and outcome explain why organizers want an offline list. Neither establishes that anyone waited.
3. Choose **Back to question**. Ask the last event’s organizer whether they had to wait for the list to load. If so, for how long?
4. Explain whether that answer changes your priorities. A stale cancellation is a separate concern about who appears on the list.

## Can we launch on January 15?

Open [the proposal](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-11). Save a copy of the original Story and page text for a retake. Start at step 2 of the [launch walkthrough](../judge-guide.md#replay-the-launch-review). Leave the [earlier timetable Story](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-10) linked to the decision.

| What to change | What to show after each save and Refresh |
| --- | --- |
| Nothing yet | The proposed date is 17 days early. Choose its numbered **View evidence** link and open the earlier Story and decision by title. Return with the matching **Back to question** link. |
| Set the February proposal, target and reuse plan | The early-date question gives way to a room confirmation question. The owner’s No-go still has its own question. |
| Publish the room confirmation in Confluence only | The room confirmation question clears. Open **Evidence** to show the confirmation link. The owner’s question stays. |
| Record Go and the fictional observation in Jira | The owner’s question clears. A complete review with no questions shows **All good**. The Story stays in Backlog. |

Keep the panel open between edits. Pause on the owner’s question after the Confluence edit so viewers can see who made the final decision. [Exact text and setup](../judge-guide.md#replay-the-launch-review) · [Earlier rehearsal screenshots](../release-rehearsal.md#which-edit-cleared-each-warning)

### Copy for the sandbox

**1. Jira proposal** · Replace the proposed date line with these three lines. Keep the existing No-go. Save and refresh.

```text
Proposed date: 2027-02-01
Success threshold: At least 9 of 10 students locate their lab offline.
Reuse: RULETRACE-10 for offline timetable storage
```

**2. Confluence** · Append these lines to the mock decision linked from the earlier timetable. Publish and refresh TicketAdvisor before touching Jira.

```text
Room check: The registrar confirmed the revised lab rooms.
Launch conditions confirmed for: 2027-02-01
Confirmed by: Campus product team
```

**3. Jira proposal** · If you decide to proceed in this example, replace the No-go line with the two lines below. Save and refresh.

```text
Owner recommendation: Go
Evidence: A student missed a lab after losing the room number offline.
```

## Can we share storage without changing who sees invoices?

Use a sandbox with two fictional backlog Stories. Keep real invoice data out of the recording. These titles share search terms so Jira can still find the pair after you remove the dependency.

**Earlier Story** · Download outstanding balances for overdue invoices

```text
Audience: Collections staff
Scope: Invoice export
User need: Download open balances
Outcome: Follow up on unpaid accounts
Acceptance criteria: Include a row for each account and its total.
Visibility: Anyone can open individual invoices.
```

**New Story** · Export overdue invoices for collection

```text
Audience: Collections staff
Scope: Invoice export
User need: Export open invoices
Outcome: Follow up on unpaid accounts
Acceptance criteria: Include invoice number and due date in the CSV.
Visibility: Only collectors see individual invoices.
```

1. On the new Story, link it to the earlier Story using **blocks**. Open TicketAdvisor and refresh. Show the dependency and access questions separately.
2. Follow the access question’s **View evidence** link. Compare the two visibility rules. Return with **Back to question**. Follow the dependency question and check which Story would have to wait.
3. Remove the fictional dependency and refresh. The access question should remain if the app still finds the pair. If the earlier ticket disappears, record that result. A missed comparison tells us nothing about access.
4. For this example, assume the owner chooses collector-only access for both exports. Change the earlier rule to match the new one. On the new Story add `Reuse: YOUR-123 for invoice storage`, replacing `YOUR-123` with the earlier Story’s key. Save and refresh.
5. If all comparisons complete and no other questions remain, show **All good**. Open Evidence to show where the reuse plan came from. Keep both tickets in Backlog.

[What the local replay showed](panel-replay.md) · This scenario still needs a live Jira recording.

## Would you reuse the same work?

This shorter exercise uses [the shuttle Story](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-9). The question is whether public shuttle departures and private lab schedules need separate work. You can disagree with the example.

1. Save the original summary and visibility line. Temporarily change the summary to **Download the last shuttle timetable**. Open TicketAdvisor and refresh. Choose the lab question’s numbered **View evidence** link. Check the link to the lab timetable. If no comparison appears, leave that in the recording.
2. Choose **Record comparison**. Pick **Different needs** or **Potential reuse**, give a reason and save. What could the two requests share?
3. In the shuttle Description, replace only the visibility line with `Visibility: Only signed-in students can see saved departures.` Save and refresh.
4. In **Review**, open the changed pair’s numbered **View evidence** link. Read the changed visibility rule and **Earlier note** before checking the two Story links. Does the new rule change your answer? Try the matching **Back to question** link to return to the same comparison in **Review**.
5. Reopen the pair’s evidence. Choose **Review my note** and record what you’d share and what remains separate. The note records your reasoning. The owner’s approval and reuse plan belong in Jira. Restore the test data by removing your rehearsal note and putting back the original visibility and title. Save and refresh.

**If you get a different result**, keep that moment in the recording. Tell us what you expected, what you saw and which decision was harder to make.

### Earlier rehearsal · Development 3.64

In this build the changed rule, question, earlier note and **Review my note** came first within an affected comparison. The two linked requests followed. This is the opening view at 390 × 844 in Chrome after selecting **Recheck my notes**, before scrolling. Jira’s floating assistant could cover part of a lower description.

![Changed visibility and earlier note above the edit button on a phone](recheck/open.jpg)

#### Optional second edit

Before resetting the shuttle Story, try changing its summary to **Download the shuttle timetable during network outages**. Refresh. The sandbox matched the check-in and lab requests. Review and save the lab note against this new title. Then replace just the original acceptance line and refresh. Open the changed lab pair’s evidence to see which requirement changed.

```text
Acceptance criteria: Show the final departure and stop in airplane mode.
```

![The lab comparison asks what can still be reused. The RSVP pair has no note.](recheck/criteria.jpg)

In this rehearsal we chose to investigate offline storage and keep stop data separate. That was the simulated owner's choice. The app never verified that the storage could be shared.

![Revised note on the lab pair only](recheck/outcome.jpg)

Remove your test note and restore all three fields. If Jira says **Note not updated**, refresh first and check the latest reason before trying again. In development 3.64 we saw this once when removing a newly saved note. Refresh and a second removal succeeded. We confirmed both comparisons were empty and restored the original Story with six checks in Backlog.

### Earlier rehearsal · Development 3.63

Development 3.63 found the unlinked lab Story by title. We acted out a possible owner response. We did not measure an independent owner's decision or verify an existing shared sign-in implementation.

![The original reason for treating the two requests separately](recheck/before.jpg)

![Refresh names the visibility change and links the saved requirement](recheck/change.jpg)

| Reopened at 390 pixels | After revising the private note |
| --- | --- |
| ![Visibility changed with a link to the shuttle Story](recheck/phone.jpg) | ![Potential reuse of student sign-in leaves a separate stop lookup](recheck/revised.jpg) |

The new rule survived reload. The recheck prompt cleared when the viewer saved a new assessment. At this width Jira's floating assistant covered the end of the question until we scrolled. After removing the note and restoring the original summary and visibility, we confirmed six checks and Backlog status.

The app compares fingerprints for explicit visibility and acceptance rules. Only current, readable text can appear. Local replays covered both acceptance fields, duplicated labels, an unrelated edit, a sensitive value, an older note and a missing source. These were simulated inputs. The live edit changed visibility only.
