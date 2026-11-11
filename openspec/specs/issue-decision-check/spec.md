# Issue decision check Specification

## Purpose

Help engineers find the accepted architecture decision that governs a Jira issue and resolve misunderstandings before implementation.

## Requirements

### Requirement: Scoped decision enrollment
The app SHALL allow an administrator to enroll one Jira project and component with one Confluence decision page per installation. The app SHALL present a decision as governing only when it is current, explicitly accepted, and applies to the enrolled scope.

#### Scenario: Accepted decision is available
- **WHEN** an authorized issue editor opens the panel on an enrolled issue with an accessible accepted decision
- **THEN** the panel shows its decision passage, owner, observed revision, and source link

#### Scenario: Decision does not apply
- **WHEN** the issue falls outside the enrolled scope
- **THEN** the app reports it as out of scope without a finding

#### Scenario: Page is published but the decision is inactive
- **WHEN** the mapped page is readable and its decision is proposed or superseded
- **THEN** the app indicates that no accepted decision is available and withholds a finding

#### Scenario: Non-admin attempts enrollment
- **WHEN** a user without app enrollment authority attempts to change the mapping
- **THEN** the app denies the change and retains the existing mapping

### Requirement: Viewer-scoped evidence
The app SHALL disclose evidence only when the current viewer can read the required source documents. Missing, inaccessible, unsupported, or temporarily unavailable required evidence SHALL produce an unavailable result without a verdict.

#### Scenario: Restricted decision after a successful check
- **GIVEN** an authorized editor has opened the issue and viewed its governing decision
- **WHEN** another issue editor without access to the decision opens the panel
- **THEN** the app returns unavailable without the restricted title, excerpt, decision ID, or link

#### Scenario: Confluence is disconnected
- **WHEN** the viewer checks an enrolled issue while Confluence is disconnected
- **THEN** the app shows that the check is unavailable with setup guidance

### Requirement: Evidence-backed assessment
The app SHALL compare supported acceptance criteria with the applicable accepted decision and distinguish explicit conflict, missing detail, and alignment. Findings SHALL use exact excerpts and source links with observed revisions. The relationship between the issue, criterion, and decision SHALL be understandable from text.

#### Scenario: Explicit contradiction
- **WHEN** an applicable criterion explicitly contradicts the decision
- **THEN** the panel shows a conflict with both excerpts, the decision owner, and a review handoff the engineer can use

#### Scenario: Missing detail
- **WHEN** an applicable criterion omits information needed to evaluate it
- **THEN** the panel asks a focused clarification question and displays the decision evidence

#### Scenario: Aligned criteria
- **WHEN** every applicable criterion is supported and consistent with the checked decision
- **THEN** the panel shows the applicable decision without a conflict alert

#### Scenario: Mixed evidence
- **WHEN** one applicable criterion aligns and another explicitly contradicts the same decision
- **THEN** the panel reports the conflict and cites the contradictory criterion

### Requirement: Recheck after source edits
The app SHALL allow a fresh check after source edits and SHALL replace the displayed result only with the newest requested check. Review handoffs SHALL leave source edits and acceptance to the people using Jira and Confluence.

#### Scenario: Engineer corrects the issue
- **GIVEN** a check shows a conflict
- **WHEN** the engineer edits the issue to satisfy the accepted decision and rechecks
- **THEN** the panel clears the conflict and cites the updated issue evidence

#### Scenario: Owner withdraws the decision
- **WHEN** the owner withdraws acceptance in Confluence and the engineer rechecks
- **THEN** the panel withdraws the previous verdict

#### Scenario: An older request finishes last
- **WHEN** the result of an earlier check arrives after a newer check
- **THEN** the newer result remains displayed

#### Scenario: Recheck loses source access
- **WHEN** a recheck cannot read a required source
- **THEN** the panel replaces the prior finding with an unavailable state and clears the old evidence

### Requirement: Read-only agent lookup
When enabled, the agent lookup SHALL accept an explicit Jira issue reference, use the invoking viewer’s source access, and return the same status, observed revisions, and citations as the panel for unchanged sources. The lookup SHALL leave issue content and decision acceptance unchanged.

#### Scenario: Agent and panel inspect unchanged sources
- **WHEN** an authorized viewer requests the same issue through the panel and agent
- **THEN** the agent result matches the panel status and citations for the same observed revisions

#### Scenario: Agent request lacks access
- **WHEN** the agent cannot establish viewer-scoped access to the issue or the decision
- **THEN** it returns unavailable without restricted evidence
