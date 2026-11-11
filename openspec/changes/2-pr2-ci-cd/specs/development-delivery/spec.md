# Development delivery

## Purpose

Give contributors repeatable validation of proposed app changes and let maintainers publish a checked revision to the registered Forge development app with traceable results.

## ADDED Requirements

### Requirement: Automatic pull-request validation
The delivery system SHALL automatically test and build proposed revisions for pull requests targeting any repository branch. A dependency installation, test, or build failure SHALL produce a failed check.

#### Scenario: Stacked pull request
- **WHEN** PR 2 targets the open PR 1 branch
- **THEN** the proposed revision is tested and built and its check outcome is visible on the pull request

#### Scenario: Failed validation
- **WHEN** dependency installation, tests, or compilation fail
- **THEN** validation fails and identifies the failed operation

#### Scenario: Pull request without deployment configuration
- **WHEN** pull-request validation runs without Atlassian credentials or a registered deployment app ID
- **THEN** tests and builds can complete independently of deployment configuration

### Requirement: Manual publication of a checked main revision
The delivery system SHALL publish to Forge development only on an explicit manual run selecting `main`, after validation succeeds for the same immutable commit. Automatic pull-request runs and manual runs selecting another ref SHALL withhold publication.

#### Scenario: Successful manual run
- **WHEN** a maintainer manually runs deployment from main and all required validation succeeds
- **THEN** the source revision published to Forge development matches the revision validated in that run

#### Scenario: Main moves during a run
- **GIVEN** a manual run selected a main commit
- **WHEN** main advances before deployment starts
- **THEN** that run continues to use its originally selected commit for validation and publication

#### Scenario: Validation fails in a manual run
- **WHEN** validation fails or is cancelled in a manual run
- **THEN** that run does not publish an app version

#### Scenario: Ineligible event or ref
- **WHEN** an automatic pull-request run or a manual run selecting a branch or tag other than main executes
- **THEN** the deployment operation is skipped

### Requirement: Registered deployment identity
The delivery system SHALL use the registered app identity configured for its development environment. Missing, malformed, all-zero, and repository-placeholder app IDs SHALL fail before publication. The configured identity SHALL be applied only to the deployment workspace.

#### Scenario: Valid registered app identity
- **WHEN** the development environment supplies a valid registered app ID
- **THEN** the deployment workspace uses that identity and the tracked repository manifest retains its original identity

#### Scenario: Invalid app identity
- **WHEN** the configured ID is missing, malformed, an all-zero ID, or the repository's placeholder
- **THEN** publication fails with a configuration error before a Forge deployment is invoked

### Requirement: Deployment credential isolation
The delivery system SHALL obtain Atlassian credentials from the configured development environment only for eligible deployment work. Missing credentials SHALL fail before publication. Pull-request validation SHALL run without access to those deployment credentials. Logs and recorded evidence SHALL exclude credential values.

#### Scenario: Credentials are missing
- **WHEN** an eligible deployment has no configured email or API token
- **THEN** it fails with the missing configuration names before invoking Forge deployment

#### Scenario: Pull-request validation
- **WHEN** pull-request checks run
- **THEN** their jobs have no development environment credentials

### Requirement: Checked Forge publication
The delivery system SHALL run Forge validation before publishing and SHALL report lint, authentication, and deployment failures as failures. Initial site installation and permission-changing upgrades SHALL remain manual administrator operations.

#### Scenario: Forge validation or publication fails
- **WHEN** Forge lint, authentication, or deployment fails
- **THEN** the run reports failure and does not report a successful publication

#### Scenario: Publication requires approval
- **WHEN** Forge requires an approval or the deployed app requires a permission-changing installation upgrade
- **THEN** the workflow reports the required manual action and preserves administrator control of that action

### Requirement: Coordinated publication and recovery
The delivery system SHALL prevent its development deployment operations from overlapping. A subsequent request SHALL preserve any active publication. Recovery instructions SHALL require checking the observed Forge state before retrying a run with an uncertain publication outcome.

#### Scenario: Concurrent deployment requests
- **WHEN** a second eligible run reaches deployment while another deployment is active
- **THEN** their publication operations do not overlap and the active publication is allowed to finish

#### Scenario: Connection fails after publication begins
- **WHEN** a run loses confirmation after Forge may have accepted a deployment
- **THEN** its outcome remains failed or uncertain and the recovery instructions direct the maintainer to inspect Forge state before another publication attempt

### Requirement: Traceable results and bootstrap instructions
The delivery system SHALL expose the checked commit, requested environment, and publication result. Setup instructions SHALL explain environment configuration, manual installations, the default-branch prerequisite for manual workflow dispatch, and the existing local Forge procedure for pre-merge live verification.

#### Scenario: Successful publication evidence
- **WHEN** a manual deployment succeeds
- **THEN** the run identifies the checked commit and Forge development target and retains the Forge publication outcome

#### Scenario: Pre-merge verification
- **WHEN** the workflow exists only on the stacked PR branch
- **THEN** the instructions distinguish hosted pull-request checks from optional local Forge deployment and identify the first hosted manual deployment as a post-merge verification step
