# Product decisions

## Build a standalone Forge app

Decision Relay is a standalone Atlassian Forge app informed by Piarre’s approach to traceable evidence and human review. Engineers see the governing decisions in Jira before implementation.

## Keep authority in the source products

Jira owns issue acceptance criteria. Confluence owns architecture decisions and their acceptance. An authorized human reaffirms or revises an accepted decision in Confluence. Findings and review handoffs cite evidence and leave source edits and acceptance to the people using those products.

## Make findings traceable and respect access

Link findings to the source passages and observed revisions. Use the viewer’s source permissions for both Jira and agent lookup. Keep explicit contradictions, missing detail, and unavailable evidence distinct.
