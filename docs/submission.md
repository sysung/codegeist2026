# TicketAdvisor at Codegeist 2026

## Devpost copy

| Field | Entry |
| --- | --- |
| Project name | TicketAdvisor |
| Tagline | See what a Jira Story assumes, what the team already decided and which evidence to check. |
| Category | Apps for Software Teams |
| Bonus prize | Best apps with Teamwork Graph integration |
| Forge app ID | `420f1c51-7ce6-4975-ac9e-1e5c774bf35f` |
| Installation link | `[VERIFIED FORGE PRODUCTION INSTALLATION URL]` |
| Demo video | `[PUBLIC YOUTUBE URL]` |
| Testing instructions | `Paste the testing instructions below.` |

### Project description and category fit

A product owner is about to schedule offline timetables for January 15. Students need to find their next lab when Wi-Fi drops. If the app saves the wrong room, a student can miss class. The new Story has no link to the earlier request or the decision about room changes.

TicketAdvisor finds the other Story through Teamwork Graph and follows its link to an accepted Confluence decision. The audience and scope match. The launch is 17 days early. The numbered evidence link opens the supporting facts and links to all three records. The owner moves the date, sets a pilot target and records which work to reuse. Two questions remain. Has the registrar confirmed the rooms? Does the owner still recommend a hold? The team records confirmation in Confluence. The owner adds an example of a student missing a lab, changes their recommendation in Jira and refreshes the review. A complete review with no questions shows **All good**. The Story stays in Backlog.

Two tickets can use similar words and still have different launch rules. In our Jira sandbox, a shuttle request matched both a lab timetable and an event check-in list. TicketAdvisor showed why each matched and kept the lab deadline out of the shuttle review. The lab owner still saw the 17-day conflict.

An owner can record a private reason for keeping work separate. When the lab request expanded to mention the shuttle, TicketAdvisor brought the earlier reason back beside the revised title. The owner could reconsider sharing the download code while keeping lab rooms private.

We also replayed eight public Jira requests with their duplicate links hidden. Seven references ranked first among the supplied titles. For the eighth, a [request to filter by key](https://jira.atlassian.com/browse/JSDCLOUD-1800), the first result concerned read-only fields. TicketAdvisor highlighted the missing words and showed the [linked search request](https://jira.atlassian.com/browse/JSDCLOUD-3424) alongside the other candidates. An owner can check whether search covers the key before scheduling a second build. This local comparison measures ranking within the supplied titles.

### How it meets the Forge requirement

TicketAdvisor runs on Atlassian Forge. It uses a native Jira issue panel, a Jira admin page for enrollment, an issue-created trigger for an initial review, and Forge storage for enrollment, the initial review and private comparison notes. Jira is required. Confluence is optional and provides evidence from readable, linked pages.

### Teamwork Graph bonus write-up

On first open and refresh, TicketAdvisor uses Forge’s `asUser().requestTeamworkGraph` to call the Teamwork Graph API’s `jiraSpaceWorkItems` query for up to 12 work items in the enrolled project. It rereads additional candidates through Jira as the viewer. The app compares explicit audience, scope and outcome fields. A Forge-hosted model also looks for the same goal in different words. Evidence quotes the saved requirements and links each Story by title. A verified field match can survive a model omission. If all three fields are usable and all three differ, TicketAdvisor withholds the AI suggestion. Only a verified field match can supply decision history through Graph. When that Story links to an accessible Confluence page, TicketAdvisor checks the decision against the Story’s audience, scope and proposed date. In a sandbox trial, a request for offline access led to a timetable Story and a decision to wait until February 1. The panel flagged the proposed January 15 launch as 17 days early and linked all three records. The app compares dates in code. Graph indexing and model output affect which suggestions appear.

### Testing instructions field

Copy the entire block. It replays the filmed launch scenario with the current panel labels. Use a quiet project on your own site. You can run it without a GitHub account or access to our sandbox. [Judge guide](judge-guide.md#replay-the-launch-review)

```text
1. As Atlassian organization admin, install on one Jira and Confluence Cloud site. Use mock data. Browse, create and edit Stories. Read and publish pages. One paragraph per line.

2. Publish Confluence page “Lab rollout”.

Decision: Wait for the registrar to confirm lab room changes before offering offline schedules.
Status: Accepted
Owner: Campus product team
Audience: Students
Scope: Offline lab schedules
Not before: 2027-02-01

3. Create Story “Download the weekly lab timetable”. Append the full page link to this Description.

Audience: Students
User need: Save the lab timetable on my phone
Outcome: Find my lab room without an internet connection
Scope: Offline lab schedules
Acceptance criteria: A downloaded copy shows the lab room and time in airplane mode.
Visibility: Only the enrolled student can see saved classes.

4. With Administer Jira, open Jira settings → Marketplace apps → TicketAdvisor. Look up Story by key. Confirm project, type and status. Skip the optional field. Save enrollment.

5. Create Story “Keep practical sessions available without Wi-Fi” in the same project and status. Leave it unlinked. Use this Description.

Audience: Students
User need: Open a saved timetable when campus Wi-Fi drops
Outcome: Find my lab room without an internet connection
Scope: Offline lab schedules
Acceptance criteria: A student who synced on campus can see the next room and start time in airplane mode.
Visibility: Only the enrolled student can see saved classes.
Proposed date: 2027-01-15
Owner recommendation: No-go
Validation: Count students who find the room offline.

6. Open View app actions → TicketAdvisor. Review asks about the hold, 17-day conflict, missing target and overlap. Choose the date question’s numbered View evidence link. The date evidence moves to the top and links both Stories and the page by title. Choose Back to question with the same number to return to the date question. If Graph misses the earlier Story, link the page directly to check the date rule.

7. Change Proposed date to 2027-02-01. Add these lines using the actual key from step 3 in plain text. Save and Refresh. Check the questions about the owner’s hold and room confirmation.

Success threshold: At least 9 of 10 students locate their lab offline.
Reuse: RULETRACE-10 for offline timetable storage

8. Simulate room confirmation. Append these lines to the same Confluence page and publish.

Room check: The registrar confirmed the revised lab rooms.
Launch conditions confirmed for: 2027-02-01
Confirmed by: Campus product team

9. Refresh before editing Jira to see the room check clear while No-go remains. In the new Story replace No-go with Go and add the line below. Save and Refresh.

Evidence: A student missed a lab after losing the room number offline.

10. If the review is complete and no questions remain, Review shows All good. Check the verified reuse plan and Confluence confirmation in Evidence. The panel says when some related work could not be checked. The owner decides. Status stays unchanged.

11. For the comparison at 1:44, create “Check attendees in during network outages” in the same backlog.

Audience: Club organizers
User need: Open an RSVP list at the door when Wi-Fi is down
Outcome: Check students in during outages
Scope: Offline event check-in
Acceptance criteria: In airplane mode an organizer can see RSVP names and check attendees in. The list expires after the event.
Visibility: Only organizers can see the names.

12. Create “Download the shuttle timetable during network outages” with the following Description. Leave it unlinked.

Audience: Students
User need: Find the last shuttle home from the library
Outcome: Reach the stop before the last bus leaves
Acceptance criteria: Show the final departure time and stop for the selected day.
Visibility: Anyone on campus can see the timetable.
Validation: Count students who identify the last ride without help.
Success threshold: At least four of five students find the correct stop and time.
Existing work: Route maps show stops but omit last departures.
Prior decisions: No related decision found during the sandbox review.
Risks: Holiday service changes may leave a rider stranded.
Alternatives: Link to the transport office timetable.
Evidence: Sandbox rider missed the last bus after a late library session.
Counterevidence: Daytime riders already use the route map.
Uncertainty: Transport staff must confirm holiday exceptions.

13. Open TicketAdvisor on the shuttle Story. Once indexed, the check-in and lab titles can both match. Use each question’s View evidence link to compare the requests, and return by its matching Back to question link. The shuttle should receive no lab launch date. Results can vary with other work in your project.

14. Open the lab pair’s evidence and choose Record comparison → Different needs. Enter “Public shuttle times versus private lab rooms.” Choose Save my note. Rename the earlier lab Story to “Download the weekly lab and shuttle timetable”. Refresh the shuttle review. In Review, open the changed pair’s evidence to see the new title and your earlier reason. Choose Review my note if your answer has changed. Remove the note and restore the lab title.
```

For a Jira-only site, use the shuttle walkthrough to answer three review questions by editing the Story. [Shuttle walkthrough](judge-guide.md#replay-the-green-checks-demo)

## Video description

The timestamps below describe the earlier film. For a new recording, use the [current walkthrough](rehearsal/owner-recording.md). A completed review now shows a single green **All good** when the last question clears.

**TicketAdvisor | Can we launch offline schedules on January 15?**

A saved timetable with an outdated room number could send a student to the wrong lab. Follow a product owner from four warnings to six green checks in Jira. Then see why a shuttle timetable can share the same words without inheriting the same deadline.

- 0:05 · The owner has put the launch on hold. January 15 is 17 days early.
- 0:16 · Teamwork Graph finds an unlinked Story that leads to the room decision.
- 0:34 · The owner moves the date, sets a pilot target and identifies work to reuse.
- 0:48 · First Refresh. Two warnings remain until the team confirms rooms and the owner reconsiders.
- 0:58 · The team records confirmation for February 1 in Confluence.
- 1:14 · The owner adds a student example and changes the recommendation to Go.
- 1:25 · Second Refresh. Six green checks appear at 1:27.
- 1:37 · Evidence links both Jira Stories and the updated decision.
- 1:44 · Should the shuttle timetable wait for the registrar too?
- 1:55 · Two titles match. The lab deadline stays off the shuttle Story.
- 2:04 · The owner retains control of scheduling.

The captioned demo runs 2 minutes 8 seconds. It uses fictional data in Jira Cloud development 3.56. The Story stays in Backlog. The coverage icon indicates limited comparisons.

## Owner release checklist

Submit by **Tuesday, December 22, 2026 at noon Pacific (20:00 UTC)**. [Codegeist overview](https://codegeist2026.devpost.com/) · [Official rules](https://codegeist2026.devpost.com/rules) · [Organizer submission checklist](https://codegeist2026.devpost.com/updates/47935-one-week-left-your-codegeist-submission-checklist)

- [ ] Review the vendor name, support email or URL, privacy policy and terms fields. Confirm the personal data declaration against the actual [storage and model behavior](handoff.md#what-stays-in-forge). Do not rely on the form default.
- [ ] Deploy the reviewed build to production and repeat both demo cases. The private production rehearsal used an earlier build. After owner review, open [Distribution](https://developer.atlassian.com/console/myapps/420f1c51-7ce6-4975-ac9e-1e5c774bf35f/manage/distribution), choose **Edit → Sharing with anyone**, and confirm the submitted link works for an organization admin outside the app owner’s organization. Check Jira installation, enrollment, and the walkthrough on a fresh site. Confirm the optional Confluence connection separately. [Forge distribution guide](https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app)
- [ ] Paste the standalone instructions into Devpost. If the field is too short, supply the judge guide through a judge-accessible link. Include the approved source archive if supplying the independent install option. [Judge guide](judge-guide.md) · [Developer handoff](handoff.md)
- [ ] After owner review, publish the live Jira demo to YouTube as **Public**. Keep it under five minutes, show the Teamwork Graph comparison and the owner’s decision, and check playback signed out. Use English or provide English translations, and use media you have permission to include. [Sandbox verification](../specs/002-refresh-ticket-review/verification.md)
- [ ] Confirm the production app ID against Developer Console. Paste the category explanation and Teamwork Graph write-up, replace the link placeholders, and confirm every listed teammate has accepted their invitation, if applicable.
- [ ] Enter the actual project start date. If based on an existing app, describe what changed during the submission period. Complete the Forge feedback, AI tools, survey, and eligibility fields. Submit the entry and confirm its status in Devpost.

[Rehearsal record](release-rehearsal.md) · [Scoring rubric](rehearsal/codegeist.md)
