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

A team can implement an offline RSVP list exactly as specified and still leave the real check-in problem unsolved. How often did Wi-Fi actually prevent someone from getting in? Has anyone investigated it before?

TicketAdvisor puts questions like these inside the Jira Story before a product owner schedules work. **Review** separates assumptions from reported observations and flags conflicts with earlier decisions. **Evidence** links each finding to the Jira Stories or Confluence pages the viewer can read. Refresh after a saved edit to see which concerns remain. The product owner decides whether to investigate, reuse existing work or proceed.

In an earlier seeded Campus Commons trial, TicketAdvisor’s title-based Jira search returned no candidates for RULETRACE-8, **Revisit gatherings**. The Teamwork Graph comparison surfaced RULETRACE-7, **Bookmark an event**. Both Stories describe returning to a saved event before deciding whether to attend. The product owner opens both issues, compares who they serve and what each covers, and decides whether to fold the new request into the existing Story or refine it separately. TicketAdvisor leaves Jira content and status under the owner’s control.

### How it meets the Forge requirement

TicketAdvisor runs on Atlassian Forge. It uses a native Jira issue panel, a Jira admin page for enrollment, an issue-created trigger for an initial checklist, and Forge storage for enrollment and that initial review. Jira is required. Confluence is optional and provides evidence from readable, linked pages.

### Teamwork Graph bonus write-up

On first open and refresh, TicketAdvisor uses Forge’s `asUser().requestTeamworkGraph` to call the Teamwork Graph API’s `jiraSpaceWorkItems` query for up to 12 work items in the enrolled project. It rereads additional candidates through Jira as the viewer. The app compares explicit audience, scope and outcome fields. A Forge-hosted model also looks for the same goal in different words. Evidence tells the owner which method surfaced a pair. A verified field match can survive a model omission. If all three fields are usable and all three differ, TicketAdvisor withholds the AI suggestion. A weak AI match can appear as a question in Evidence. Only a verified field match can supply decision history through Graph. When that Story links to an accessible Confluence page, TicketAdvisor checks the decision against the Story’s audience, scope and proposed date. In a sandbox trial, a request for offline access led to a timetable Story and a decision to wait until February 1. The panel flagged the proposed January 15 launch as 17 days early and linked all three records. The app compares dates in code. Graph indexing and model output affect which suggestions appear.

### Testing instructions field

Open the installation link as a Jira Cloud site admin. A Jira administrator with **Administer Jira** permission enrolls a project, Story type, and intake status under **Jira settings → Marketplace apps → TicketAdvisor**. Open an enrolled Story and choose **View app actions → TicketAdvisor**. Use a quiet project where you can browse, create, edit and link issues. Connect Confluence on the same site only for linked page checks.

1. Create a Story titled **Bookmark campus events**. In Description, paste these lines as separate paragraphs.

   ```text
   As a student, I want to bookmark an event so that I can revisit it before deciding to attend.
   Acceptance criteria: A saved event appears in my personal list.
   ```

2. In the admin page, paste the saved Story key, select **Look up Story**, confirm the project, Story type and current status, and select **Save enrollment**. Leave the optional field blank.
3. Create **Bookmark events for later** in that same status. Use the same description and append a paragraph, `Validation: Observe students finding a saved event.` Link the first Story as **relates to**.
4. Open TicketAdvisor on the second Story. Expect **Related work needs comparison** and **Pilot threshold missing**. Open **Evidence** and follow the first Story's key. Confirm that both Stories cover the same owner need.
5. Add `Success threshold: Three of five students find the event without help.` on its own line. Save the edit. Choose **Refresh**. The threshold warning clears and the comparison remains. Jira status stays unchanged.
6. For the Graph check, create **Revisit gatherings** with the first description and no links. A possible match can appear under **Teamwork Graph** in Evidence. Indexing, permissions and model output can vary. The linked case above is reproducible without a model match.

## Video description

**TicketAdvisor | Does offline check-in merit a build?**

An organizer wants to check students in during an outage. See what the Story leaves unanswered. Then follow an offline timetable request through a related Jira Story to a Confluence decision. Watch what happens when the owner fixes the date.

- 0:00 · What would justify offline check-in?
- 0:06 · Find the missing failure rate and check the source
- 0:19 · Review a proposed January 15 timetable release
- 0:30 · Follow the Graph match to the February 1 decision
- 0:37 · Save the corrected date and refresh
- 0:52 · The date warning clears. The owner's No-go remains.

This 58-second recording uses fictional Stories in Jira Cloud. The owner’s next step is illustrative. The No-go was already saved on the second Story. TicketAdvisor leaves Jira status unchanged.

## Owner release checklist

Submit by **Tuesday, December 22, 2026 at noon Pacific (20:00 UTC)**. [Codegeist overview](https://codegeist2026.devpost.com/) · [Official rules](https://codegeist2026.devpost.com/rules) · [Organizer submission checklist](https://codegeist2026.devpost.com/updates/47935-one-week-left-your-codegeist-submission-checklist)

- [ ] Review the vendor name, support email or URL, privacy policy and terms fields. Confirm the personal data declaration against the actual [storage and model behavior](handoff.md#what-stays-in-forge). Do not rely on the form default.
- [ ] Deploy the reviewed build to production and repeat both demo cases. The private production rehearsal used an earlier build. After owner review, open [Distribution](https://developer.atlassian.com/console/myapps/420f1c51-7ce6-4975-ac9e-1e5c774bf35f/manage/distribution), choose **Edit → Sharing with anyone**, and confirm the submitted link works for a site admin outside the app owner’s organization. Check Jira installation, enrollment, and the walkthrough on a fresh site. Confirm the optional Confluence connection separately. [Forge distribution guide](https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app)
- [ ] Paste the standalone instructions into Devpost. If the field is too short, supply the judge guide through a judge-accessible link. Include the approved source archive if supplying the independent install option. [Judge guide](judge-guide.md) · [Developer handoff](handoff.md)
- [ ] After owner review, publish the live Jira demo to YouTube as **Public**. Keep it under five minutes, show the Teamwork Graph comparison and the owner’s decision, and check playback signed out. Use English or provide English translations, and use media you have permission to include. [Sandbox verification](../specs/002-refresh-ticket-review/verification.md)
- [ ] Confirm the production app ID against Developer Console. Paste the category explanation and Teamwork Graph write-up, replace the link placeholders, and confirm every listed teammate has accepted their invitation, if applicable.
- [ ] Enter the actual project start date. If based on an existing app, describe what changed during the submission period. Complete the Forge feedback, AI tools, survey, and eligibility fields. Submit the entry and confirm its status in Devpost.

[Rehearsal record](release-rehearsal.md) · [Scoring rubric](judging.md)
