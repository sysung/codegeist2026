# Which earlier request should the owner check first?

A team asked for control over [comment order](https://jira.atlassian.com/browse/JSDCLOUD-507). Atlassian linked it to a [discussion of ordering comments in the portal](https://jira.atlassian.com/browse/JSDCLOUD-8484). With the link hidden, the original title search missed that discussion. The revised ranking put it first. The owner can check whether the portal design covers the request before scheduling it again.

## Would the same change cover both requests?

An owner is considering a [filter by request key](https://jira.atlassian.com/browse/JSDCLOUD-1800). The closest title is about [showing read-only fields](https://jira.atlassian.com/browse/JSDCLOUD-4328). The second is about [searching other fields](https://jira.atlassian.com/browse/JSDCLOUD-3424). Both mention the customer portal. Only the second has Jira’s duplicate link.

In a local replay on development 3.54, we hid the original links and supplied the eight reference titles below. The app kept the same ranking in either input order. Review showed one question instead of featuring the read-only request.

> **3 similar Jira titles**
>
> **Impact** · Only this title mentions “filter”, “primary”, and “key”.
>
> **Question** · Which request, if any, covers the same task?

**Compare in Evidence** pairs each request with its source. The third [suggestion about comment order](https://jira.atlassian.com/browse/JSDCLOUD-8484) shares “portal”. An owner can now ask the search team whether the key is searchable before treating filtering as covered. The public link records how the tickets were classified. It cannot establish which fields the product supports.

In a separate simulation we added a fictional No-go to the read-only request. The old Review led with that decision. The new Review kept its question and showed the vote only beside its source in Evidence. We made no edits on the public tracker. [Live Jira check with fictional Stories](../release-rehearsal.md#current-development-build)

## Does the earlier request cover this detail?

We repeated the eight service project comparisons on December 19 with the **original public summaries and descriptions**. The earlier run used titles alone. We removed issue links, resolution and status clues. We supplied all eight reference candidates in descending key order to the local viewer review. No requests were edited or sent to a model.

| Request | Earlier request | What to check before treating it as covered |
| --- | --- | --- |
| [Filter by primary key](https://jira.atlassian.com/browse/JSDCLOUD-1800) | [Search other fields](https://jira.atlassian.com/browse/JSDCLOUD-3424) | Does the search include a request key? None of the three returned descriptions says “primary key”. |
| [Sort by issue key](https://jira.atlassian.com/browse/JSDCLOUD-3183) | [Sort requests](https://jira.atlassian.com/browse/JSDCLOUD-357) | Which sort options are available? The description lacks the phrase “issue key”. |
| [More suggested articles](https://jira.atlassian.com/browse/JSDCLOUD-8630) | [Configure search results](https://jira.atlassian.com/browse/JSDCLOUD-4263) | Does that setting also affect suggestions? The description lacks the phrase “suggested articles”. |

On `4f301b1`, Review asked a general question on all eight. On `2168e95`, it picked out one two-word detail repeated in the Story title and description in these three cases. The other five questions and all rankings stayed the same. **Jira linked all three as duplicates despite the missing wording.** An owner still needs to check scope with the team. No behavior here establishes that the earlier work shipped.

In a separate local example, a description explicitly said the primary key should stay hidden. TicketAdvisor counted the mention, showed both sentences and kept the comparison yellow. An incomplete second sentence or a sensitive keyword suppressed the quote. A blank description suppressed the count. The local comparison used simulated Jira responses without Graph. It measures what the panel can surface, leaving decision accuracy and time savings open.

## Results

We used the duplicate links on public Jira records as reference answers. For each query, the app saw only the titles. A second reviewer chose the eight service project pairs independently. We froze the ranking before opening that set.

| Set | Reference first | Anywhere in Evidence | Other comparisons |
| --- | ---: | ---: | ---: |
| Eight development pairs | 4 → 6 | 5 → 6 | 7 → 6 |
| Eight unseen pairs | **6 → 7** | **7 → 8** | 3 → 3 |

The result is small and mixed. For [filtering by primary key](https://jira.atlassian.com/browse/JSDCLOUD-1800), the revised first choice concerned [read-only fields](https://jira.atlassian.com/browse/JSDCLOUD-4328). The linked reference came second. Removing the reference still produced a comparison in two of eight unseen queries on both versions. Other comparisons can be related. An absent link cannot establish irrelevance.

## How to read the comparison

- We ran the viewer review and source selection locally with simulated Jira responses. We used the saved public titles and removed all descriptions, issue links, resolutions and status clues. Each record played the role of a Story. No data was added to an Atlassian site.
- We supplied the distinct reference titles from that set, in descending key order. We also restricted the pool to titles containing a literal term from the generated Jira query. Both modes produced the table above. Reversing input order reduced the original development first choices from four to three. All other aggregate counts held.
- The app now ranks meaningful shared words first, then how much of both titles they cover. It recognizes some common inflections. One earlier owner's recommendation cannot make a weaker title match outrank a stronger one. Both initial Arena candidates returned only two of eight development references. We kept A’s ordering and B’s validation of structured fields, and removed the strict coverage threshold for existing matches.
- This isolates ranking inside the supplied result set. It cannot establish live Jira retrieval, Teamwork Graph recall, global accuracy or time saved. The normal project search still reads at most 20 results. We verified core behavior separately on six fictional Stories in Jira Cloud development 3.47.

## Source records and rank

The baseline is `4494b21`. Each row shows the reference position in the comparison list before and after the change. The published link direction defines the reference, regardless of ticket age.

### Development

| Request | Reference | Rank |
| --- | --- | --- |
| [JRACLOUD-76793](https://jira.atlassian.com/browse/JRACLOUD-76793) | [JRACLOUD-87269](https://jira.atlassian.com/browse/JRACLOUD-87269) | 1 → 1 |
| [JRACLOUD-87231](https://jira.atlassian.com/browse/JRACLOUD-87231) | [JRACLOUD-87269](https://jira.atlassian.com/browse/JRACLOUD-87269) | 1 → 1 |
| [JRACLOUD-91291](https://jira.atlassian.com/browse/JRACLOUD-91291) | [JRACLOUD-87269](https://jira.atlassian.com/browse/JRACLOUD-87269) | 2 → 1 |
| [JRACLOUD-90791](https://jira.atlassian.com/browse/JRACLOUD-90791) | [JRACLOUD-90824](https://jira.atlassian.com/browse/JRACLOUD-90824) | Miss → 1 |
| [JRACLOUD-90893](https://jira.atlassian.com/browse/JRACLOUD-90893) | [JRACLOUD-90892](https://jira.atlassian.com/browse/JRACLOUD-90892) | 1 → 1 |
| [JRACLOUD-92301](https://jira.atlassian.com/browse/JRACLOUD-92301) | [JRACLOUD-92311](https://jira.atlassian.com/browse/JRACLOUD-92311) | 1 → 1 |
| [JRACLOUD-88845](https://jira.atlassian.com/browse/JRACLOUD-88845) | [JRACLOUD-87945](https://jira.atlassian.com/browse/JRACLOUD-87945) | Miss → Miss |
| [JRACLOUD-85667](https://jira.atlassian.com/browse/JRACLOUD-85667) | [JRACLOUD-85702](https://jira.atlassian.com/browse/JRACLOUD-85702) | Miss → Miss |

### Unseen

| Request | Reference | Rank |
| --- | --- | --- |
| [JSDCLOUD-1800](https://jira.atlassian.com/browse/JSDCLOUD-1800) | [JSDCLOUD-3424](https://jira.atlassian.com/browse/JSDCLOUD-3424) | 3 → 2 |
| [JSDCLOUD-1107](https://jira.atlassian.com/browse/JSDCLOUD-1107) | [JSDCLOUD-4328](https://jira.atlassian.com/browse/JSDCLOUD-4328) | 1 → 1 |
| [JSDCLOUD-507](https://jira.atlassian.com/browse/JSDCLOUD-507) | [JSDCLOUD-8484](https://jira.atlassian.com/browse/JSDCLOUD-8484) | Miss → 1 |
| [JSDCLOUD-1050](https://jira.atlassian.com/browse/JSDCLOUD-1050) | [JSDCLOUD-195](https://jira.atlassian.com/browse/JSDCLOUD-195) | 1 → 1 |
| [JSDCLOUD-652](https://jira.atlassian.com/browse/JSDCLOUD-652) | [JSDCLOUD-1106](https://jira.atlassian.com/browse/JSDCLOUD-1106) | 1 → 1 |
| [JSDCLOUD-3183](https://jira.atlassian.com/browse/JSDCLOUD-3183) | [JSDCLOUD-357](https://jira.atlassian.com/browse/JSDCLOUD-357) | 1 → 1 |
| [JSDCLOUD-8630](https://jira.atlassian.com/browse/JSDCLOUD-8630) | [JSDCLOUD-4263](https://jira.atlassian.com/browse/JSDCLOUD-4263) | 1 → 1 |
| [JSDCLOUD-5339](https://jira.atlassian.com/browse/JSDCLOUD-5339) | [JSDCLOUD-4642](https://jira.atlassian.com/browse/JSDCLOUD-4642) | 1 → 1 |
