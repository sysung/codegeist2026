# Implementation plan for Refresh

## Summary

Use one viewer request to populate both tabs. Opening TicketAdvisor requests the standard checklist. Explicit Refresh adds the Teamwork Graph search and AI comparison.

## Technical context

Keep the native Forge panel, React state and existing getReview resolver. Store read marks and the selected tab in the panel so navigation preserves them. No new scopes, storage or Jira writes.

## Constitution check

The owner chooses whether to proceed. Show only viewer-readable, current evidence. Distinguish an incomplete search from zero matches and clear superseded results. Recheck source revisions after the comparison.

## Project structure

| Change | Location |
| --- | --- |
| Header action, read marks, grouped findings and inline sources | src/panel.jsx |
| Source-specific observations and search status | src/advisor.js |
| Viewer freshness checks | src/advisor-sources.js and src/graph-review.js |
| Installation and owner walkthrough | README.md and docs/sandbox.md |

## Verification

Build and run the existing suite, lint the registered manifest, then deploy to the existing development installation. Refresh RULETRACE-8 and inspect both tabs, inline link targets, tab retention and read marks in Jira.
