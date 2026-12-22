# Following a question in TicketAdvisor

## What the owner can check

Open [Bookmark an event](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-7) and choose **TicketAdvisor**. Read the question, then compare the linked Story with [the shortlist](https://one-atlas-rqpr.atlassian.net/browse/RULETRACE-8). If the two lists are intentionally separate, you can dismiss the question. **Undo** restores it. Neither action changes Jira.

## Live Jira review · development 3.85

December 19, 2026 · [Spec 005](../../specs/005-simplify-warnings/spec.md) · [Recording guide](owner-recording.md)

![Jira showing the bookmark question with links to both Stories and Dismiss at the right](questions/RULETRACE-7-desktop.png)

![After dismissal and Refresh, Undo stays visible](questions/RULETRACE-7-dismiss.png)

The previous yellow question and left-aligned action occupied 216 pixels of panel height at this width. The new panel uses 184. A bold heading leaves blue for the source links. Dismiss follows them in reading order and wraps underneath on a [narrow display](questions/RULETRACE-7-narrow.png).

| Review step | Result in signed-in Chrome |
| --- | --- |
| Scope and direction | Passed. The four-part warning uses Jira’s theme, with no tabs or comparison form. |
| Desktop and narrow layout | Passed at 1375 × 915 and 384 × 915. The panel measured 641 and 324 pixels wide respectively. Neither had horizontal overflow. The narrower capture uses desktop Chrome resized to phone width. |
| Readability | Passed in dark mode. Heading and body contrast measured 10.56 to 1 against the Jira surface. Links measured 6 to 1. |
| Dismiss, Refresh, Undo, Refresh | Passed. The warning became a neutral confirmation. Undo survived Refresh. Restoring the warning brought both titles back through another Refresh. The Story was left unchanged with the question visible. |
| Focus | Both links and Dismiss accepted focus in order. Focus moved to Undo after dismissal and back to Dismiss after Undo. Physical keyboard testing remains open. |
| Source navigation | Partial. Both links had the expected Jira addresses and new-tab targets. Opening the addresses in Chrome loaded the correct Stories. Scripted clicks did not open a tab. A physical click and a Confluence heading still need confirmation. |
| Corrections and deployment | Passed in development. The first reload showed the old layout. After reloading again we verified a 16-pixel heading, a 32-pixel-high Dismiss button and the screenshots above. No production changes. |

Light mode, a physical phone, service failures and the green empty state were outside this live walkthrough. Earlier results below describe the builds named in each section.

## Dismiss a question · development 3.82

Start with [the event bookmark walkthrough](owner-recording.md). The two-Story example in the judge guide produced this review in the local Forge renderer.

**Should saves from the feed and the event page go to the same list?**

With separate lists, students could save an event in one place and look for it in the other.

**Next** · Compare where each Story says students can find their saved events.

| Interaction | Result |
| --- | --- |
| Dismiss the only question | **No open questions** and **Show dismissed (1)**. No green badge. |
| Open Evidence and restore | Both acceptance criteria stayed visible, with a title link for each. The question returned to Review. |
| Refresh or change reviewers | The dismissal survived Refresh for its author. A second viewer still saw the question. |
| Change the lab decision from February 1 to February 4 | The previously dismissed date question returned. It showed a 20-day difference. |
| Submit an outdated dismissal, expire the saved entry or fail a storage write | The question remained visible. Failed edits explained what happened. |

For the offline guest list, **Did a network outage delay event check-in?** asks the owner to find out whether people waited for the list to load. Evidence quotes the request and expected outcome. The guide’s cancellation passage did not appear. A fictional example of a five-minute wait cleared the impact question.

**Verification** · Scope and interaction checks passed locally with the installed UI Kit renderer. The launch exercise used the registered resolver with simulated services and storage. Build, ten existing tests, Forge lint and development deployment passed. The Mac was locked. Signed-in desktop and mobile layout, focus, keyboard behavior and hosted persistence remain unverified.

## After the last vote · development 3.81

“Always show names. Must not show names.” produced no question on the judged build. We changed the sentence reader to use the same instruction patterns as a list. In the local Forge panel it now asks **Should we show names?**

- **View evidence 1** showed both sentences under **Description › Acceptance criteria**. Both linked to **Export attendance list**.
- **Back to question 1** returned to the names question. Changing the second sentence to “Must not show balances” and refreshing showed **All good**. Different actors also stayed separate.
- **Lab release plan (page)** identified the page fallback when a heading was missing, malformed or ambiguous. A valid copied heading retained its original fragment. The guest-list guide used the same distinction.
- The simulated launch review below ran again, including loss and restoration of access. These checks used the local renderer and simulated services. No signed-in browser observation or additional judge score was recorded.

## From a Graph match to a launch decision · development 3.80

We connected the viewer resolver to the installed Forge UI Kit renderer locally. Jira search returned no candidates. Simulated Teamwork Graph supplied the timetable Story, the model selected it, and the earlier Story linked to a Confluence decision. These were simulated service responses, including the 403 below. The controls and source-selection code were the app’s own.

| What we did | What the owner saw |
| --- | --- |
| Open the January 15 proposal | Four questions covered the target, the owner’s No-go, the 17-day difference and possible reuse. |
| Choose **View evidence 3** | The proposal linked to `/browse/TST-11`. The earlier timetable linked to `/browse/TST-10`. Both decision excerpts linked to the supplied `/wiki/spaces/LAB/pages/9404661#Launch-conditions`. |
| Choose **Back to question 3** | The launch question came first with the February 1 date and the registrar’s room check. |
| Set February 1, the nine-of-ten target and reuse. Refresh. | The launch question moved to number 2 and asked for confirmation. No-go remained. |
| Supply confirmation on the page | Only the owner’s No-go remained. Changing it to Go alone left a question about failed attempts. |
| Save Go with the example observation in the [walkthrough](owner-recording.md) | **All good**. Evidence retained the reuse plan, earlier requirement, confirmation date and registrar. |
| Return 403 for the page and refresh | Green disappeared. The panel questioned the February date. Neither the page link nor its text appeared. Restoring access and refreshing brought green back. |

We also omitted the configured acceptance field from the Jira response for each Story in turn. Both descriptions still contained criteria. Each time, the panel named the affected Story and withheld green. Returning a readable empty field restored green. Locally, “Don't show names” and “Don’t show names” each conflicted with “Always show names”. “Always show balances” caused no conflict.

These addresses are simulated destinations. The replay exercised both panel directions and inspected the outgoing links. It could not show where a signed-in browser actually lands.

## One Story with three questions · development 3.79

We used the installed Forge renderer and a simulated Jira document with a four-item bullet list. The custom acceptance field contained “TBD”. The review for **Export attendance list** showed three separate questions.

| Question | What Evidence showed |
| --- | --- |
| Should we email the roster to students? | The two description bullets that forbid and require that email. |
| Should we show names? | “Never show names.” and “Always show names.” under **Description › Acceptance criteria**. |
| What else should the team check for “Export attendance list”? | “TBD” under **Jira acceptance criteria**. |

**View evidence 2** put the names pair first. Each line linked to the Jira issue by title. After removing the email pair and pressing Refresh, the selected names pair became number 1. **Back to question 1** returned to the names question. Setting both fields to “Never show names” and refreshing showed **All good**.

The earlier “No display names” example now asks whether to show names. The phrase could refer to a particular type of name. This narrow check cannot interpret arbitrary paraphrases. The renderer trace shows the link target, not the live Jira destination.

## What changed · development 3.78

The local review asked **Which instruction applies to “Send receipt”?** It explained that following “Do not send customers a receipt” would violate “Always send a receipt to customers”. Both source lines appeared in Evidence. Changing the recipient to staff cleared the question. The same check distinguished a class roster from a timetable.

For an attendance export, the description prohibited sending the roster to students. The separate acceptance field said “TBD”. The question identified the open field and quoted the known instruction. Two prohibitions produced no conflict. The matcher still misses paraphrases such as “No display names” against “Always show names”.

In the simulated resolver, a weak account settings match on the invoice export produced no warning, limited coverage and a separate uncertainty flag. The panel explains “A possible match lacked enough detail to confirm an overlap.” With no model match and complete checks, the review returned zero questions and full coverage. These observations do not verify Jira rendering.

## When the model suggests a weak match · development 3.77

We replayed the viewer review with no Jira search result. The simulated Graph service returned an account settings request with the same audience as the invoice export, but a different task and outcome. The simulated model selected that key. Previously the panel had zero questions and complete coverage. Now it has zero questions and limited coverage. The weak suggestion cannot establish overlap. With no suggestion and a complete search, the review stayed clear.

| Other local input | Result |
| --- | --- |
| Only collectors see individual invoices. Only collectors can view the individual invoices. | No difference in access. The same audience and object matter. |
| Guest list guide with the copied fragment `#Who-sees-a-guest-list%3F` | The resulting URL kept the supplied heading. A different or malformed fragment fell back to the page. Denied access removed the quote and link. |
| Never display the card number. Always display the card type. | No question. A common verb does not make the objects identical. |
| Never email the roster to students. Always email it to organizers. | No question. The groups differ. |
| Never email the roster to students. Always email the roster to students. | One question with both instructions. |
| Do not share the guest list. Share the guest list. | One question for repeated criteria or separate bullet lines. |

These examples exercise labeled criteria and simple wording patterns. The panel cannot validate all natural-language requirements.

## When the wording alone changes · development 3.76

The previous version could describe “individual invoices” and “the individual invoices” as two different objects. We ran these local variations with an agreed storage reuse plan.

| Two saved rules | Review |
| --- | --- |
| Only collectors see individual invoices. Anyone can open the individual invoices. | Asked whether both rules can hold. Using the broader rule could give people other than collectors access. |
| Only collectors see individual invoices. Only collectors see the individual invoices. | No access question. The reader and action stayed the same. |
| Only collectors see individual invoices. Everyone can see account totals. | “Do ‘individual invoices’ and ‘account totals’ include the same information?” The explanation quoted both rules. It described a risk only if the information overlaps. |

We also repeated both trips in the installed Forge component tree. The dependency returned to question 1 and the two visibility rules returned to question 2. Removing the dependency left the access evidence first as question 1. Aligning the rules and recording reuse produced **All good**. The two Jira field labels and titles remained in Evidence for the reuse plan and earlier requirement.

## Two kinds of access · development 3.75

The installed Forge UI handlers took us from question 2 to both **Description › Visibility** passages and back to access. Question 1 showed **Linked work** and each **Description › Acceptance criteria** passage, then returned to the dependency. Changing the second ticket from individual invoices to account totals produced this explanation.

> A shared view would need to show everyone account totals while keeping individual invoices visible only to collectors.

Removing the dependency left access at number 1. Choosing the same rule for both exports and recording the reuse plan led to **All good** with the two sources in Evidence.

The separate lab replay now compares the target “Nine of ten students find the room” with “A saved week includes the room and time”. The requirement for a saved copy alone cannot show how many students found the room.

### Does it survive a search miss?

We used the titles from the [invoice recording guide](owner-recording.md#can-we-share-storage-without-changing-who-sees-invoices) and ran the viewer review, Jira search, Graph and model comparison code with simulated service responses. Both Graph and model calls appeared in the local request log. The returned panel data showed the following results.

| Sources provided | Result |
| --- | --- |
| Jira link and title match | Dependency and access questions. |
| Remove the link, keep the title match | Access only. |
| No Jira match, Graph supplies the pair and the model selects it | Access only. |
| Same Graph result, model returns no match | Access still visible from matching fields. Coverage limited. |
| Model selects the pair and the owner records reuse | Access stays open. The proposal links to the storage plan. |
| Align both rules and retain reuse | No questions and complete coverage with either discovery path. Both ticket links remain. |

These observations concern simulated inputs. They establish no live discovery rate. The [Jira sharing guide](https://support.atlassian.com/jira-software-cloud/docs/watch-share-and-comment-on-a-work-item/) describes work-item and comment links. We use the issue URL and display the field name and passage in Evidence. For a Confluence heading, use the [copied section URL](https://support.atlassian.com/confluence-cloud/docs/insert-links-and-anchors/).

## When a dependency and an access difference coexist · development 3.74

We opened the same local Forge panel with two invoice tickets and simulated Jira access. Before the change, Review showed only the dependency. Here is what the component tree contained after the change.

| Control | First item after the click |
| --- | --- |
| Open Review | 1. Does “Download outstanding balances” still depend on this work? Question 2 asked if that work could respect both access rules. |
| View evidence 2 | **Visibility** · “Only collectors see individual invoices.” linked to **Export overdue invoices for collection**. “Anyone can open individual invoices.” linked to **Download outstanding balances**. |
| Back to question 2 | The access question appeared first with the risk to individual invoices. The dependency followed. |
| View evidence 1 | **Linked work** · This ticket blocks “Download outstanding balances”. The link pointed to the export ticket. Each acceptance criterion linked to its own Story. |
| Back to question 1 | The dependency appeared first with the name of the export that could delay the other work. |
| View evidence 2, remove the dependency and refresh | Evidence stayed on access. Its number changed to 1. Back to question 1 returned to access. The panel still had one comparison editor. |
| Align both rules to collectors and record the storage reuse plan, then refresh | **All good**. Evidence linked the reuse purpose to the export proposal and the earlier acceptance criterion to the balances request. |

These were handler calls with the installed Forge reconciler. The two issue URLs ended in `/browse/TST-1` and `/browse/TST-2` on a simulated site. We did not open a browser or write to Jira.

## Local interaction record · development 3.73

We opened the panel using the installed Forge React reconciler. We invoked its actual button and form handlers and inspected the resulting Forge component tree. The local bridge supplied fictional Stories, an in-memory note store and simulated source access. Review generation and note comparison used the project functions. No data was written to Jira or Confluence.

| Interaction | What the rendered component tree contained |
| --- | --- |
| Open Review | The four questions appeared in order. Pilot target, No-go, date and possible overlap. |
| Select **View evidence 3** | The date question and four linked facts appeared first. The return controls were numbered 3, 1, 2, 4. |
| Select **Back to question 3** | The date question led Review. Its explanation gave the 17-day gap and registrar requirement. The rest stayed in order. |
| Select **View evidence 4**, then **Record comparison** | We selected **Potential reuse** and saved “The same saved timetable may cover both room lookups.” The note appeared on that pair. |
| Rename the proposal and add a pilot target, then select **Refresh** | The pilot question cleared. Evidence stayed open. The same comparison was now 3. The new target came first, then the rename and the earlier note. Both edits linked to **Look up a lab room without Wi-Fi**. |
| Select **Back to question 3** | “Can ‘Download the weekly lab timetable’ meet the new pilot target?” appeared first. The explanation read “On this ticket, the pilot target now reads ‘Nine of ten students find the room’.” |
| Add a dependency and refresh | “What does this request still need from ‘Download the weekly lab timetable’?” Evidence showed “This ticket is blocked by ‘Download the weekly lab timetable’.” The earlier note and both other edits remained visible. |
| Reverse the dependency and refresh in Evidence | “This ticket blocks ‘Download the weekly lab timetable’.” Back to question 3 asked whether the timetable still depended on this work. A delay here could hold up the timetable. |
| Remove the dependency and refresh | The question about the pilot target returned. |
| Remove the note | The local store was empty. |
| Record February 1, Go, reuse and confirmation by the named decision owner | Review showed **All good**. Evidence linked the reuse purpose to the proposal and the acceptance quote to the timetable. Confirmation linked to the date and registrar on the decision page. |
| Deny the page and refresh | The review withheld green. The earlier date and decision text disappeared. The launch timing remained unverified. |
| Restore access and refresh | The complete review showed **All good** again. Its tooltip said “No open questions in the checks run. You decide whether to proceed.” |

Before the ordering fix, the reconciler displayed 3, 4, 2, 1 when the reader selected question 3. Rebuilding the list when the selection changes kept the other questions in their original order.

### The passage readers saw in the local replay

**Is the January 15, 2027 launch for “Offline lab schedules” intentional?**

- The proposal gave January 15. The source was **Keep practical sessions available without Wi-Fi**.
- **Download the weekly lab timetable** linked to the decision for that scope.
- Version 3 of **Lab timetable trial** showed “Not before: 2027-02-01”. The separate **Launch conditions** quote read “Decision: Wait for the registrar to confirm lab room changes before offering offline schedules.”

These titles describe the local records. The [earlier sandbox run](informational-review.md) used the real Jira and Confluence URLs.

### Does the explanation follow the ticket?

- **Invoice export** used the same dates and cited finance approval instead of room confirmation. The related Story asked for “Include only a row for each account and its total.” The review asked whether that limit could exclude the requested invoice number and due date. Evidence quoted each requirement separately and attributed No-go to the related ticket.
- **Shuttle** left the outcome, acceptance and visibility open. Evidence showed the request “Find the last shuttle home” and the separate unresolved fields. The acceptance question identified the missing example of success.
- **Event check-in** paired “A downloaded list can miss a cancellation” with the guest-list guide’s explanation of stale entries. A supplied heading fragment survived the local replay. A bare page URL stayed bare. A denied page contributed no title, URL or quote.

### Can the same change cover different readers?

We replayed the two invoice requests with the same audience and different visibility rules. The panel asked “Can ‘Download outstanding balances’ respect both access rules?” It quoted “Only collectors see the individual invoice” beside “Everyone can see the totals”. Each rule linked to its own Story. On development 3.71, changing the second audience to Supervisors yielded a question about Collections staff and Supervisors. Adding a Jira dependency changed the question to “Does ‘Download outstanding balances’ still depend on this work?” The source named the direction of the link.

In 3.72 we made access differences take precedence over audience differences. We also added an explicit plan to reuse invoice storage. Before the fix, the panel was green despite “Only collectors see individual invoices” versus “Anyone can open individual invoices”. Now the question about both access rules stays open. Agreeing to share storage does not establish who can read the invoices.

### What could change for a reader?

The same invoice example on 3.73 ended with “If both use the broader rule, people other than collectors could see individual invoices.” When the second rule covered account totals instead, the review did not claim those readers would see individual invoices. The dependency example now names the work a delay could affect.

### Does counting something make it a success?

The fictitious refund pilot said “Count customers who are charged twice.” The previous question treated a higher count as a success. The current question asks what result would justify continuing the pilot. Evidence quotes the saved measure. Changing the input to “Count students who find the room offline” preserved the same neutral treatment. The owner supplies the target.

We also replayed an invoice Story with an explicit TBD outcome. Evidence showed that entry instead of treating missing headings as unresolved decisions. A different Story contained both Go and No-go. Both entries appeared with the question about which recommendation applies.

### What happens to a copied section link?

In a separate local replay, the Confluence response put the date under **Start date** and the decision under **Launch conditions**. Before the fix, the second heading became part of the date and the comparison failed. After the fix, the date and decision appeared under their own headings. The author’s link ended in `#Launch-conditions`. Only the decision retained that fragment. The app stripped the tracking query. A different fragment, malformed fragment, absent fragment or duplicate heading produced a page link. We inspected the resulting URLs locally. Browser landing still needs verification.

### Which requests stayed green?

We also ran the review functions on fictional Stories with complete, simulated source coverage.

| Input | Result |
| --- | --- |
| Only “TBD” under interrupted uploads | Asked what a successful attempt would look like. |
| Class photo visibility listed as both TBD and Public | Asked who should have access and quoted both entries. |
| “Never charge twice” and “Always repeat the charge” | Asked which behavior the owner expects and linked both instructions. |
| Two proposed dates or one TBD date | Asked when the release should launch. |
| Show the total and email the receipt | No question. |
| Never store the card number and always show the card type | No question. A shared noun alone had caused a false warning in the first pass. |
| One ordinary sentence about paying by bank transfer | No question. |

The payment comparison looks for opposing instructions in labeled criteria. It cannot establish whether arbitrary prose contains a contradiction.

## Verification boundary

This interaction exercised the panel and its handlers, including Refresh. It did not exercise the Jira host, browser focus, desktop or phone layout, live Graph traversal, external link landing or real Forge storage. The earlier Jira captures predate this build. [Live walkthrough](owner-recording.md)
