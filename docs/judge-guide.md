# Run TicketAdvisor on your own Jira site

The walkthrough shows how to read a review question, check the Jira or Confluence records behind it, and see what changes after an edit. Use the installation link supplied with the submission if available, or install `ticketadvisor-source.zip` as your own Forge app.

## Install on your site

Use a Jira Cloud test site. An [Atlassian organization admin](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/#teamwork-graph-api) installs the app because it requests Teamwork Graph access, and a Jira admin with global **Administer Jira** enrolls the backlog. The walkthrough uses permission to browse the project and create, edit, and link Stories. [Forge setup and test sites](https://developer.atlassian.com/platform/forge/getting-started/) · [Forge installation permissions](https://developer.atlassian.com/platform/forge/contributors/#roles-and-permissions)

**Installation link.** Open the supplied link as an organization admin and approve Jira access on your test site. For the launch review, include Confluence on the same site and use a space where you can read, create and update test pages. Once TicketAdvisor appears in the site’s installed apps, [enroll one backlog](#enroll-one-backlog). [Install a shared Forge app](https://developer.atlassian.com/platform/forge/distribute-your-apps/)

### Install from the source archive

1. Use an up-to-date Node.js 22 release and npm. From the download folder, run `unzip -z ticketadvisor-source.zip` to see the source commit. Extract the ZIP and open a terminal where `manifest.yml`, `package.json`, `package-lock.json`, and `src/` are located. You can use the archive without a GitHub account.
2. Create a scoped API token for Forge in your Atlassian account and enter the token when `forge login` prompts. Run these commands in the extracted folder. If registration prompts for a Developer Space, select or create one you can use.

   ```sh
   npm ci
   npx forge login
   npx forge whoami
   npx forge register TicketAdvisor
   npx forge lint --environment development
   npx forge deploy --environment development
   ```

   `whoami` should show your account. Registration replaces the placeholder `app.id` in `manifest.yml` with your app ARI. Run registration once and keep that ARI in this copy for later deploys. If you already registered this copy, skip the registration command. Forge should report a successful deployment to `development`. [Forge login](https://developer.atlassian.com/platform/forge/getting-started/#log-in-with-an-atlassian-api-scoped-token) · [Forge register](https://developer.atlassian.com/platform/forge/cli-reference/register/)
3. Replace `YOUR-SITE.atlassian.net` with your Jira hostname, then install and approve the scopes shown in the prompt. For the optional Confluence case, also run the second install command on the same hostname. For an existing installation that needs approval for changes, add `--upgrade` to its install command.

   ```sh
   npx forge install --environment development --product jira --site YOUR-SITE.atlassian.net
   # Optional for the linked-decision case
   npx forge install --environment development --product confluence --site YOUR-SITE.atlassian.net
   npx forge install list
   ```

   Confirm Jira and, if installed, Confluence appear for your site in `development`. The app requests Jira, Graph, and Confluence read scopes and Forge storage. Atlassian hosts and meters the model. [Forge install](https://developer.atlassian.com/platform/forge/cli-reference/install/) · [Jira and Confluence compatibility](https://developer.atlassian.com/platform/forge/migrating-a-forge-app-to-support-multiple-atlassian-apps/) · [Forge LLM API](https://developer.atlassian.com/platform/forge/rest/v2/api-group-forge-llm/)

## Enroll one backlog

1. In your test site, choose a project that supports **Story** and choose the workflow status to use for intake. Use a project with little existing work so other Stories do not affect the examples. Create an issue using the **Unrelated control** below and save it in that status. A Scrum backlog can contain multiple workflow statuses. Use the issue’s actual saved status.
2. In **Jira settings → Marketplace apps → TicketAdvisor**, paste the issue key into **Story issue key** and choose **Look up Story**. If the page shows an existing enrollment, first choose **Use a Story key**. Under **Confirm enrollment**, verify the project, type and current status. Leave the optional Acceptance Criteria field ID blank for these examples, which use the Description. Choose **Save enrollment** and check for **Enrollment saved.**

### Enter IDs manually

If lookup is unavailable, choose **Enter IDs manually**, or use the ID form if it is already open. While signed in on the same site, open this URL with your hostname and issue key.

```text
https://YOUR-SITE.atlassian.net/rest/api/3/issue/ISSUE-KEY?fields=project,issuetype,status
```

Enter `fields.project.id`, `fields.issuetype.id`, and `fields.status.id` from the response. Choose **Save enrollment** and check for **Enrollment saved.** [Jira issue endpoint](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/#api-rest-api-3-issue-issueidorkey-get)

## Replay the green checks demo

In the enrolled backlog, create **Find the last campus shuttle home**. Leave the optional acceptance field empty and paste this into **Description**.

```text
Audience: Students
User need: Find the last shuttle home from the library
Outcome: TBD
Acceptance criteria: TBD
Visibility: TBD
```

1. Save and open **View app actions → TicketAdvisor**. Look for three questions about the benefit, acceptance criteria and visibility.
2. Replace the last three lines with the following answers.

   ```text
   Outcome: Reach the stop before the last shuttle leaves.
   Acceptance criteria: Show the final departure time and stop for the selected day.
   Visibility: All students can view the timetable. Only transit staff can edit it.
   ```

3. Save the Story. Press **Refresh** in the top right of TicketAdvisor.
4. Check that the three questions have cleared. If the review is complete and has no remaining questions, it shows **All good**. The Story stays in Backlog and the owner decides whether to proceed.

The earlier recording shows the same edits with individual green checks.

## Walk through Review and Evidence

Use the same project, Story type, and enrolled status for all three issues. Paste the following lines into each Story’s **Description** and save them as separate paragraphs. Open the Jira issue itself, then choose **View app actions → TicketAdvisor** and wait for **Review** and **Evidence**.

Each question has a **View evidence** link with its number. Select **View evidence 2**, for example, to bring the second question’s sources to the top of **Evidence**. The other questions’ evidence stays available below. Source links use the Jira Story or Confluence page title and open in a new tab. Select **Back to question 2** to bring that question to the top of **Review**. The numbers stay the same as you move between views.

### 1. Unrelated control

**Summary** · Export lab schedules

```text
Audience: Students
User need: Export my lab schedule to my phone calendar
Outcome: See my lab sessions offline
Scope: Calendar file export
Acceptance criteria: The downloaded calendar file contains the upcoming lab session.
```

Expect no questions in a clean project. A complete review shows **All good**. If some related work could not be checked, the panel says so. Use this Story as the control when inspecting overlap links later.

### 2. Existing Story to cite

**Summary** · Bookmark campus events

```text
Audience: Students
User need: Save events from the campus feed
Outcome: Find saved events later
Scope: Personal event bookmarks
Acceptance criteria: An event saved from the feed appears in the student's saved list.
```

### 3. New Story to review

**Summary** · Bookmark events for later

```text
Audience: Students
User need: Save events I might attend so I can return to them later
Outcome: Find saved events later
Scope: Personal event bookmarks
Acceptance criteria: An event saved from its detail page appears in the student's saved list.
Validation: Observe students finding a previously saved event.
```

1. On the new Story, choose **Add → Linked work item** and add the existing bookmark Story as a **relates to** link. Open TicketAdvisor. **Review** should ask about the related work and what pilot result would count as success. Use the numbered evidence link for the comparison and check that **Bookmark campus events** opens the existing Story. The lab schedule control should stay out of the comparison. [Link Jira work items](https://support.atlassian.com/jira-software-cloud/docs/add-files-images-and-other-content-to-describe-an-issue/#Link-a-work-item)
2. Use the pilot question’s evidence link to see the validation plan it cites. Edit and save the new Story with the extra line below. Choose the **Refresh review and evidence** icon in TicketAdvisor.

   ```text
   Success threshold: Three of five students find a saved event without help.
   ```

   **Evidence** stays selected. The pilot question and its evidence clear, while the related-work question stays. Confirm the Story’s Jira status stayed unchanged during the review.

If the panel says some related work could not be checked, open the relevant Jira tickets directly before assuming the request is new.

### Check whether a feature is worth building

Start with one event. If organizers report recurring delays, [compare gate counts](rehearsal/failure-rates.md) to see how widespread the problem is.

Create a Story called **Check attendees in during network outages**. Leave any separate acceptance field empty and paste these lines into Description.

```text
Audience: Club organizers
User need: Open an RSVP list at the door when Wi-Fi is down
Outcome: Check students in during outages
Scope: Offline event check-in
Acceptance criteria: In airplane mode an organizer can see RSVP names and check attendees in. The list expires after the event.
Visibility: Only organizers can see the names.
```

1. Before opening TicketAdvisor, decide whether to schedule the work and note why.
2. Find **Did a network outage delay event check-in?** Open **View evidence** and compare the requested offline list with the check-in outcome.
3. Ask the organizer whether anyone waited for the list to load. A line caused by slow ID checks would give you a different reason for the delay.
4. In the sandbox, add the fictional observation `Evidence: At Friday’s event, eleven students waited five minutes while the list loaded.` Save and refresh. The question about the delay clears. The owner still decides whether the delay warrants an offline feature.

[More sandbox scenarios](rehearsal/mvp-cases.md) cover multiple warnings, conflicting dates and corrections.

### Replay the launch review

**Can we launch on January 15?** A stale schedule could send a student to the wrong room. The accepted decision sets February 1 as the earliest date and requires the registrar to confirm the rooms.

1. Create the [two timetable Stories and the Confluence page](rehearsal/mvp-cases.md#follow-a-prior-decision) with fictional data. Link the page only to the earlier Story. Leave the Stories unlinked. Append two lines to the new Story before saving.

   ```text
   Owner recommendation: No-go
   Validation: Count students who find the room offline.
   ```

2. Open **TicketAdvisor**. Look for questions about the owner’s hold, a 17-day conflict, a missing pilot target and possible overlap. Use the date question’s **View evidence** link to open the proposed Story, the earlier Story and the Confluence decision by title. Use its **Back to question** link to return to the date question. If Graph misses the earlier Story, link the decision directly to the proposal to check the date rule. [Direct link fallback](rehearsal/mvp-cases.md#follow-a-prior-decision)
3. Change the proposed date to `2027-02-01`. Keep the hold. Add these lines using your earlier Story’s actual key in plain text.

   ```text
   Success threshold: At least 9 of 10 students locate their lab offline.
   Reuse: RULETRACE-10 for offline timetable storage
   ```

4. Save and select **Refresh** in the same open panel. The room confirmation question replaces the early-date question. The owner’s No-go still has its own question. The pilot question clears. If TicketAdvisor verifies the reuse match, the overlap question clears and **Evidence** links the earlier Story as the work named in the reuse plan.
5. Simulate the registrar confirming the rooms. Append these lines to the **same Confluence page** and publish the update.

   ```text
   Room check: The registrar confirmed the revised lab rooms.
   Launch conditions confirmed for: 2027-02-01
   Confirmed by: Campus product team
   ```

6. Select **Refresh** before editing Jira. The room confirmation question clears and **Evidence** links the confirmed date to Confluence. The owner’s No-go question remains. Replace `Owner recommendation: No-go` with `Owner recommendation: Go`. Add the fictional observation below to the new Story, save and select **Refresh** again.

   ```text
   Evidence: A student missed a lab after losing the room number offline.
   ```

7. Check that the owner’s question clears. If the review is complete with no remaining questions, **Review** shows **All good**. Open **Evidence** to check the verified reuse plan and the current Confluence confirmation. The Story stays in Backlog.

TicketAdvisor compares the date and owner text on the accepted page. The team still verifies the room assignments and who confirmed them. Other questions can remain if your project contains more matches. The earlier recording shows the same decisions with the previous panel labels. [Four stages in Jira](release-rehearsal.md#which-edit-cleared-each-warning)

### When the launch decision disappears

Use your sandbox copies with the January 15 proposal. Keep the decision linked only to the earlier Story.

1. Check that the proposal shows a 17-day conflict through the earlier timetable Story.
2. On the **earlier** Story change only `Scope: Offline lab schedules` to `Scope: Offline lab schedules archive`. Save.
3. On the proposal, refresh twice and reload Jira. Expect a question about what supports the January 15 launch. A possible overlap can remain. The lab page no longer supplies a deadline.
4. Restore the original scope, save and refresh the proposal. Check that the 17-day conflict and source links return. If the match is still missing, check the earlier Story and its page link before scheduling.

[See the phone check and recovered decision](release-rehearsal.md#what-if-the-launch-decision-disappears)

### Check the other Story

Open the earlier timetable Story from the same example. Its owner has yet to propose a date. If Graph finds the second Story, check that the No-go belongs to the other ticket. The February 1 boundary comes from Confluence. An overlapping request alone gives no authority to defer this one. [See the two tabs and the Rovo comparison](rehearsal/comparison.md#replay-on-development-334).

### When similar titles describe different work

**Should the shuttle wait until February 1?** Check the difference in the [two live examples](release-rehearsal.md#which-story-has-to-wait).

After creating the [shuttle](#replay-the-green-checks-demo), [lab timetable](#replay-the-launch-review) and [check-in](#check-whether-a-feature-is-worth-building) examples, temporarily change just the shuttle summary to **Download the shuttle timetable during network outages**. Save and refresh.

- If the other two titles match, **Review** asks about each pair. The lab launch condition belongs to a different request.
- Use each question’s **View evidence** link. Read both tickets’ requirements and check the linked tasks before deciding whether either covers a ride home.
- Keep these titles for the comparison below, then restore the originals. Other tickets in your project can change the matches.

### Would you still make the same call?

To try a change to a requirement instead of a title, follow the [visibility exercise](rehearsal/owner-recording.md#would-you-reuse-the-same-work). Refresh shows which explicit rule changed and asks whether your comparison still fits. Your note shows its expiry.

1. On the shuttle Story, use the lab timetable question’s **View evidence** link. Choose **Record comparison → Different needs**. Enter “Riders need a public departure time. Lab rooms are private to enrolled students.” Select **Save my note**.
2. Reopen the Story and check Evidence. The lab comparison has your reason. The check-in comparison stays independent. Only you see the note in TicketAdvisor for 12 hours.
3. In this sandbox, rename the lab Story to **Download the weekly lab and shuttle timetable**. Refresh the shuttle Story. In **Review**, open the changed pair’s numbered evidence link. The revised title and your **Earlier note** appear before the two tickets’ evidence. A shared download might now be worth investigating.
4. Choose **Review my note → Potential reuse** and explain what could be shared. Select **Save my note**. This records your personal assessment. Any questions about overlap, launch timing and the owner’s decision still depend on the saved Jira and Confluence records.
5. Choose **Remove note** before restoring both original summaries. If a pair leaves the results, its note is hidden until that same readable pair returns or the note expires.

### Compare a detail in two descriptions

1. With the original lab title restored, change only the shuttle summary to **Download the last shuttle timetable**. Save and refresh.
2. If the lab title matches, use the comparison question’s **View evidence** link. Open each Story by title and read its visibility rule. Which timetable is public? Which one is private?
3. Check the source links before deciding what the team could reuse. Restore the original shuttle title and refresh. [See the Jira result](release-rehearsal.md#can-the-same-timetable-serve-both-groups).

For ordinary requests without labels, try two similar titles with different descriptions. If a comparison appears, inspect the saved wording in its evidence and open the Story to read it in full. [What a phrase match means](rehearsal/public-requests.md#does-the-earlier-request-cover-this-detail)

### Optional checks

- **Dependency or duplicate?** On the two mock bookmark Stories, add an **is blocked by** link from the new request to the existing one. Refresh each panel. The new request should ask what it still needs. The earlier one should ask whether the new request still depends on it. Remove only the temporary link and refresh. The dependency should disappear even when similarity remains. [See the four directions and public examples](rehearsal/jira-links.md).
- **Teamwork Graph and AI.** Create a fourth Story with the same Description as the existing bookmark Story and the title **Revisit gatherings**. Leave Jira issue links empty. TicketAdvisor can ask whether one of the bookmark Stories covers the same task. Use that question’s evidence link to compare both cited issues. This result depends on Graph indexing and model output. The linked comparison above gives a repeatable overlap check. [Teamwork Graph API](https://developer.atlassian.com/platform/teamwork-graph/api-reference/overview/)
- **Linked Confluence decision.** Publish a readable Confluence page on the same site with the lines below. Add a hyperlink to it in the new bookmark Story’s Description, add `Proposed date: 2027-01-15` on its own line, and save. Refresh TicketAdvisor and look for the question asking if January 15 is intentional. Its evidence links to the page by title. Change the proposed date to `2027-02-01`, save, and refresh to clear the early-date question.

  ```text
  Status: Accepted
  Owner: Campus product team
  Audience: Students
  Scope: Personal event bookmarks
  Not before: 2027-02-01
  ```

## If a step fails

| Symptom | Check |
| --- | --- |
| Authentication or registration fails | Run `npx forge whoami`, sign in with a scoped Forge token, then confirm `manifest.yml` contains your registered ARI. |
| TicketAdvisor is absent in Jira | Confirm the hostname, Jira product, and `development` environment in `npx forge install list`. Reopen the issue after installation. |
| Panel asks for setup or says the issue is out of scope | Compare the three IDs on the open issue with the saved enrollment. A move to a different workflow status takes it out of scope. |
| Missing overlap or source link | Check the explicit Jira link and confirm the viewer can open both issues. For Confluence, confirm installation on the same site, a published page, and a page link the viewer can open. |
| Some related work could not be checked or review is unavailable | Retry with **Refresh review and evidence**. Questions based on the Story and explicit Jira links can still appear when the model finds no match. If you registered your own app, inspect `npx forge logs --environment development`. [Forge logs](https://developer.atlassian.com/platform/forge/cli-reference/logs/) |
