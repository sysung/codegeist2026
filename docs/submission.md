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

TicketAdvisor finds the other Story through Teamwork Graph and follows its link to an accepted Confluence decision. The audience and scope match. The launch is 17 days early. In Jira the owner can inspect both requests and the original decision, change the date, and record why the team is still waiting. TicketAdvisor checks the saved change. The owner decides when to proceed.

Two tickets can use similar words and still have different launch rules. In our Jira sandbox, a shuttle request matched both a lab timetable and an event check-in list. TicketAdvisor showed why each matched and kept the lab deadline out of the shuttle review. The lab owner still saw the 17-day conflict.

We also replayed eight public Jira requests with their duplicate links hidden. Seven references ranked first among the supplied titles. For the eighth, a [request to filter by key](https://jira.atlassian.com/browse/JSDCLOUD-1800), the first result concerned read-only fields. TicketAdvisor highlighted the missing words and showed the [linked search request](https://jira.atlassian.com/browse/JSDCLOUD-3424) alongside the other candidates. An owner can check whether search covers the key before scheduling a second build. This local comparison measures ranking within the supplied titles.

### How it meets the Forge requirement

TicketAdvisor runs on Atlassian Forge. It uses a native Jira issue panel, a Jira admin page for enrollment, an issue-created trigger for an initial checklist, and Forge storage for enrollment and that initial review. Jira is required. Confluence is optional and provides evidence from readable, linked pages.

### Teamwork Graph bonus write-up

On first open and refresh, TicketAdvisor uses Forge’s `asUser().requestTeamworkGraph` to call the Teamwork Graph API’s `jiraSpaceWorkItems` query for up to 12 work items in the enrolled project. It rereads additional candidates through Jira as the viewer. The app compares explicit audience, scope and outcome fields. A Forge-hosted model also looks for the same goal in different words. Evidence tells the owner which method surfaced a pair. A verified field match can survive a model omission. If all three fields are usable and all three differ, TicketAdvisor withholds the AI suggestion. A weak AI match can appear as a question in Evidence. Only a verified field match can supply decision history through Graph. When that Story links to an accessible Confluence page, TicketAdvisor checks the decision against the Story’s audience, scope and proposed date. In a sandbox trial, a request for offline access led to a timetable Story and a decision to wait until February 1. The panel flagged the proposed January 15 launch as 17 days early and linked all three records. The app compares dates in code. Graph indexing and model output affect which suggestions appear.

### Testing instructions field

Copy the entire block. It runs the [filmed launch review](judge-guide.md#replay-the-launch-review) without a GitHub account or access to our site. Use a quiet project so both Stories can appear in the Graph results.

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

6. Open View app actions → TicketAdvisor. Expect a 17-day conflict. In Evidence verify Teamwork Graph, both Stories and the page. If absent, link the page here, save and Refresh. Count only a direct check.

7. Change only Proposed date to 2027-02-01. Save and Refresh. Check Date fits and the room condition. As owner add these lines, save and Refresh.

Owner recommendation: No-go
Decision: Hold until the registrar confirms lab room changes.

8. Verify the hold cites this Story, timing cites Confluence and status is unchanged.
```

For a Jira-only site, use the [bookmark walkthrough](judge-guide.md) instead. It exercises a linked comparison and saved correction without the Confluence decision.

## Video description

**TicketAdvisor | Can we launch offline schedules on January 15?**

A Jira Story has no link to the earlier request. Follow TicketAdvisor through that request to the Confluence decision that changes the launch plan. Watch the product owner save a new date and explain why the rollout still needs to wait.

- 0:00 · A product owner reviews a Story with no linked work
- 0:09 · January 15 is 17 days early
- 0:16 · Teamwork Graph connects two Stories
- 0:25 · Confluence explains why the team needs room confirmation
- 0:34 · The owner moves the proposed date to February 1
- 0:45 · The conflict clears. The room condition remains visible.
- 1:02 · The owner records a hold in Jira
- 1:13 · The panel shows the owner’s decision and the original source separately

The 81-second captioned demo uses fictional Stories in Jira Cloud development 3.51. The owner makes both edits. TicketAdvisor leaves Jira status unchanged.

## Owner release checklist

Submit by **Tuesday, December 22, 2026 at noon Pacific (20:00 UTC)**. [Codegeist overview](https://codegeist2026.devpost.com/) · [Official rules](https://codegeist2026.devpost.com/rules) · [Organizer submission checklist](https://codegeist2026.devpost.com/updates/47935-one-week-left-your-codegeist-submission-checklist)

- [ ] Review the vendor name, support email or URL, privacy policy and terms fields. Confirm the personal data declaration against the actual [storage and model behavior](handoff.md#what-stays-in-forge). Do not rely on the form default.
- [ ] Deploy the reviewed build to production and repeat both demo cases. The private production rehearsal used an earlier build. After owner review, open [Distribution](https://developer.atlassian.com/console/myapps/420f1c51-7ce6-4975-ac9e-1e5c774bf35f/manage/distribution), choose **Edit → Sharing with anyone**, and confirm the submitted link works for an organization admin outside the app owner’s organization. Check Jira installation, enrollment, and the walkthrough on a fresh site. Confirm the optional Confluence connection separately. [Forge distribution guide](https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app)
- [ ] Paste the standalone instructions into Devpost. If the field is too short, supply the judge guide through a judge-accessible link. Include the approved source archive if supplying the independent install option. [Judge guide](judge-guide.md) · [Developer handoff](handoff.md)
- [ ] After owner review, publish the live Jira demo to YouTube as **Public**. Keep it under five minutes, show the Teamwork Graph comparison and the owner’s decision, and check playback signed out. Use English or provide English translations, and use media you have permission to include. [Sandbox verification](../specs/002-refresh-ticket-review/verification.md)
- [ ] Confirm the production app ID against Developer Console. Paste the category explanation and Teamwork Graph write-up, replace the link placeholders, and confirm every listed teammate has accepted their invitation, if applicable.
- [ ] Enter the actual project start date. If based on an existing app, describe what changed during the submission period. Complete the Forge feedback, AI tools, survey, and eligibility fields. Submit the entry and confirm its status in Devpost.

[Rehearsal record](release-rehearsal.md) · [Scoring rubric](rehearsal/codegeist.md)
