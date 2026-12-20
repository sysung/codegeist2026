# Following a question in TicketAdvisor

## What the owner can check

Open [the lab proposal](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-11) and select **View evidence** below the launch question. The matching entry appears first. Read the proposed date, follow the earlier timetable Story and check the date and decision from Confluence. **Back to question** puts that question first in Review.

The source title opens the original record. The passage is in Evidence. Jira links open the issue. Decision links open the page. For a linked product guide the app preserves a heading link supplied by the author. It does not guess a fragment from the heading.

## Local interaction record

We opened the panel using the installed Forge React reconciler. We invoked its actual button and form handlers and inspected the resulting Forge component tree. The local bridge supplied fictional Stories, an in-memory note store and simulated source access. Review generation and note comparison used the project functions. No data was written to Jira or Confluence.

| Interaction | What the rendered component tree contained |
| --- | --- |
| Open Review | The four questions appeared in order. Pilot target, No-go, date and possible overlap. |
| Select **View evidence 3** | The date question and three linked facts appeared first. The return controls were numbered 3, 1, 2, 4. |
| Select **Back to question 3** | The date question led Review. Its explanation gave the 17-day gap and registrar requirement. The rest stayed in order. |
| Select **View evidence 4**, then **Record comparison** | We selected **Potential reuse** and saved “The same saved timetable may cover both room lookups.” The note appeared on that pair. |
| Add a pilot target and select **Refresh** | The pilot question cleared. Evidence stayed open. The same comparison was now 3. Its earlier note and the changed description appeared together. |
| Select **Back to question 3** | “What can the team still reuse?” appeared first with the title of the earlier timetable. |
| Remove the note | The local store was empty. |
| Record February 1, Go, reuse and confirmation by the named decision owner | Review showed **All good**. Evidence retained the reuse and confirmation links. |
| Deny the page and refresh twice | Both reviews withheld green. The earlier date and decision text disappeared. The launch timing remained unverified. |
| Restore access and refresh | The complete review showed **All good** again. |

Before the ordering fix, the reconciler displayed 3, 4, 2, 1 when the reader selected question 3. Rebuilding the list when the selection changes kept the other questions in their original order.

### The passage readers saw in the local replay

**Is the January 15, 2027 launch for “Offline lab schedules” intentional?**

- The proposal gave January 15. The source was **Keep practical sessions available without Wi-Fi**.
- **Download the weekly lab timetable** linked to the decision for that scope.
- Under **Launch conditions** in version 3 of **Lab timetable trial**, the panel displayed “Not before: 2027-02-01” and “Decision: Wait for the registrar to confirm lab room changes before offering offline schedules.”

These titles describe the local records. The [earlier sandbox run](informational-review.md) used the real Jira and Confluence URLs.

### Does the explanation follow the ticket?

- **Invoice export** used the same dates and cited finance approval instead of room confirmation. The related Story asked for “Include only a row for each account and its total.” The review asked whether that limit could exclude the requested invoice number and due date. Evidence quoted each requirement separately and attributed No-go to the related ticket.
- **Shuttle** left the outcome, acceptance and visibility open. The acceptance question used the goal “Find the last shuttle home” and identified the missing example of success.
- **Event check-in** paired “A downloaded list can miss a cancellation” with the guest-list guide’s explanation of stale entries. A supplied heading fragment survived the local replay. A bare page URL stayed bare. A denied page contributed no title, URL or quote.

## Verification boundary

This interaction exercised the panel and its handlers, including Refresh. It did not exercise the Jira host, browser focus, desktop or phone layout, live Graph traversal, external link landing or real Forge storage. The earlier Jira captures predate this build. [Live walkthrough](owner-recording.md)
