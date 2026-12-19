# Would offline check-in help?

Four check-ins failed at each gate. The north gate handled 20 check-ins and the south gate handled 200. Those counts describe different experiences.

| Gate | Failed | Attempts | Observed failure rate |
| --- | ---: | ---: | ---: |
| North | 4 | 20 | 20% |
| South | 4 | 200 | 2% |

**What the owner still needs to know** · Which failures involved connectivity? If the RSVP list was stale, offline access might leave the problem untouched. Before expanding the feature to every event, check what happened at the north gate and whether the two gates recorded failures the same way.

The numbers are fictional. They illustrate why totals matter. They cannot establish a cause, reveal how often outages occur elsewhere or demonstrate a benefit from building the feature.

## Repeat the comparison

Use the [offline check-in Story](../judge-guide.md#check-whether-a-feature-is-worth-building). Add these lines to Description, save the Story and choose Refresh.

```text
Evidence: 4 of 20 check-ins failed at the north gate.
Counterevidence: 4 of 200 check-ins failed at the south gate.
```

On Jira development 3.38, Review asked for failure counts and totals that were already in the Story. Evidence placed the north and south counts in separate sections and repeated that question. A local review also gave a green supporting-evidence check to six failures in five attempts.

## How to read the result

TicketAdvisor calculates the rates locally in the Forge resolver. A yellow question asks which failures the proposed change could prevent. The owner can check each denominator in **Evidence**. The Story is the source of the counts. TicketAdvisor has no access to attendance logs.

- Use one sentence per field with integer counts, a single unit such as `check-ins` or `scans`, the word `failed` and a short setting after `at` or `in`. Both `4 of 20` and `4 out of 20` work.
- Zero failures in 20 attempts gives 0%. Zero attempts gives no rate. A rate alone never proves demand.
- A different unit, a repeated setting or a repeated evidence field needs clarification. Drills and assumptions cannot establish real usage.
- Free text stays subject to the usual intake checks. Unrecognized wording can miss a count or prompt a clarification. The app cannot check that observers used the same period, sampling method or definition of failure.

## Local checks

We called the existing review and planning functions with in-memory Story data. A warehouse example gave 3 of 24 scans in cold storage (12.5%) and 2 of 48 in shipping (4.17%). A survey about preferences kept its ordinary evidence wording. A report about people who *said* a scanner failed yielded no scanner failure rate. We checked negative and fractional counts, 0 of 0, opposing units and a repeated field. None yielded a rate. The Story's own alternative and prior note remained available.

Two implementations passed the same eight starting cases. The independent reviewer scored A 20/25 and B 16/25. The maintainer scored A 20 and B 17. We kept A’s caution about different units and its question about preventable failures. We used B’s narrower unit wording and linked clarification. We also removed a second, green finding for the same counts and made calculation independent of whether the Story uses “when” or “if.”

## What appeared in Jira

| Review | Evidence |
| --- | --- |
| ![Review asks which failures the feature could prevent.](rates-review.jpg) | ![Evidence links both observations to the saved Story.](rates-evidence.jpg) |

We used synthetic data on RULETRACE-12 in Jira Cloud. Development 3.39 showed 20% and 2%, asked for a correction on 6 of 5 and 0 of 0, and showed 0% for 0 of 25. It withheld the comparison when one gate counted sessions and the other counted check-ins.

Development 3.40 kept each short rate with its counts at a 430 px browser width. After we removed the two sample lines, the original six-line Story reopened in Backlog with **Demand unverified**. Neither gate appeared in Evidence. We also checked the clean Story (9), the possible overlap (8) and the existing No-go and date conflict (11).

These runs verified the display and calculations. No owner reviewed these invented numbers to make a real scheduling decision.
