# TicketAdvisor delivery tasks

| Task | Story | Requirement | Deliverable |
| --- | --- | --- | --- |
| T001 | All | FR-01, FR-06 | Establish the baseline, constitution and build boundary. |
| T002 | US1 | FR-01 | Configure project, Story and backlog status. Subscribe to the saved-issue event, scope the work and persist an idempotent private review. |
| T003 | US1 | FR-02, FR-03 | Implement six product questions, acceptance criteria, verdict precedence and owner-facing reasons. |
| T004 | US2 | FR-04, FR-05 | Bound candidate searches, qualify prior decisions and cite only current, readable sources. |
| T005 | US2, US3 | FR-06, FR-07 | Present the current verdict, source coverage and rerun action in the Jira panel. |
| T006 | All | FR-08 | Publish a contributor install guide, a product-owner walkthrough and the trial roadmap. |
| T007 | All | FR-01–08 | Run the inherited suite, build, new-rule scenarios and manifest checks. Compare the implementation to the specification. |
| T008 | All | FR-01, FR-05, FR-08 | Verify a new Story and the rendered panel on a development site. Repeat with a viewer who cannot read a linked page. |
| T011 | US1, US2 | FR-09, FR-10 | Specify and compare severity and owner-action designs using the live RULETRACE-6 review. |
| T012 | US1, US2 | FR-09, FR-10 | Classify evidence, prioritize a next action, and render grouped findings with sources last. |
| T013 | US1, US2 | FR-06, FR-09, FR-10 | Verify the tiers and advisory behavior with direct review scenarios and a Jira readback. |
| T014 | US1, US2 | FR-11, FR-12 | Filter weak Jira title hits, retain explicit links, and verify the Graph-only comparison and missing success threshold on a fresh backlog Story. |

## Preimplementation consistency analysis

The original twelve requirements map to the delivery table. FR-13 is tracked below. The trigger has no interactive viewer, so T002 assesses only the saved story and T004 runs after a viewer opens the panel. T011–T014 cover the readability, overlap and validation changes without changing permissions or Jira writes. “Anyone can see the link” belongs to the Campus Commons fixture and does not change source or Jira permissions. A successful build cannot complete T008.

## Convergence and status

- [x] T001–T007 implemented and locally verified as recorded in [verification](verification.md).
- [x] T009. Correct transient event retry behavior and discard archived pages and pages discovered only through stale source issues. Verified from the exported creation handler and resolver.
- [x] T010. Import and run the actual server entry point in Node 22. Use the published resolver factory to support the source and built module formats.
- [x] T008a. Verified the creation event, six findings, advisory verdict and readable Confluence citation on a new backlog Story in Jira development. [Live Story](https://one-atlas-rqpr.atlassian.net/secure/ViewIssue.jspa?id=66406)
- [ ] T008b. Repeat the installed-site review with a viewer who can open the Story but cannot read its linked page. [Acceptance procedure](verification.md#reproduce-the-installed-site-check)

## Phase 2: Convergence

- [x] T015 Give every finding an impact and action, including the primary and green findings (FR-09, FR-13, partial).
- [x] T016 Add optional per-run review marks and verify reset and source placement (FR-06, FR-13, missing).
- [x] T017 Shorten the first-run and installation guides while preserving the working commands (FR-08, partial).

- [x] T018 Calibrate warnings for backlog intake, add the Evidence tab and rerun RULETRACE-6 with Graph (FR-09, FR-10, FR-12, FR-13). [Installed result](verification.md#intake-calibration-on-development-390)
