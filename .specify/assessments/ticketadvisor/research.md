# Idea Research: TicketAdvisor saved request review

- **Slug**: ticketadvisor
- **Created**: 2026-12-13
- **Evidence confidence (overall)**: low
- **Basis**: Public evidence establishes that teams handle duplicate work and that tools already address parts of the problem. It does not establish how often the target product owners encounter late discoveries, whether their existing workflow misses material evidence, or whether TicketAdvisor would change their decisions. The only TicketAdvisor walkthrough uses synthetic records. [Intake](intake.md) · [Sandbox guide](../../../docs/sandbox.md)

## Users & Demand

- **Cited · medium confidence · observed workflow.** The VS Code team’s 2025 grooming instructions tell reviewers to find duplicates among feature requests and bugs, including closed issues. They list separate tools for finding similar issues before filing and finding candidates during triage. This shows that one engineering team treats the work as a recurring responsibility. It does not measure effort or establish demand among Jira product owners. [VS Code grooming instructions](https://github.com/microsoft/vscode/issues/281036)
- **Cited · medium confidence · observed incident.** A VS Code requester filed a new issue because a prior request had been closed. A maintainer marked the new issue as a duplicate and later reopened the original after the requester clarified why they had filed it. The relationship was real, but the earlier issue’s status changed the useful next action. This is one public case. [VS Code issue #173420](https://github.com/microsoft/vscode/issues/173420)
- **Cited · low confidence for demand · stated need.** The project requester wants advisory warnings about duplicate work and earlier consideration. The project materials provide a proposal and mock scenario. No target-user interviews, observed Jira product-owner sessions, or baseline case counts were gathered for this research. [Intake](intake.md) · [Sandbox guide](../../../docs/sandbox.md)

## Prior Art

- **Cited · high confidence in documented behavior.** Atlassian’s September 2026 Jira release-track notes describe a Jira Triage Agent that uses Teamwork Graph context to identify duplicate or similar work within a space and suggest field updates. It is a same-platform baseline for duplicate discovery. The release notes do not establish availability or performance on the TicketAdvisor sandbox. [Atlassian Jira release notes](https://releasetracks.atlassian.net/wiki/spaces/RT/pages/319094788/2026.09.08%2B-%2BJira%2BChanges%2BEmail)
- **Cited · high confidence in documented behavior.** Linear documents suggested duplicates or related work during triage, with explanations and an accept or dismiss choice. Its changelog also describes possible duplicates during issue composition and converting a draft to a comment on the existing issue. That overlaps with both late review and the earlier point at which someone considers filing a ticket. [Linear Triage Intelligence](https://linear.app/docs/triage-intelligence) · [Linear Similar Issues changelog](https://linear.app/changelog/2023-08-03-similar-issues)
- **Cited · medium confidence · author-documented, independently untested here.** Precedent is a public Codegeist 2026 project for Jira and Confluence. Its repository describes capturing decisions from Confluence and showing a Jira warning that quotes the conflicting clause, with a confirmation or dismissal action. This is close prior art for decision-aware warnings. The repository description provides no evidence here of adoption or comparative outcomes. [Precedent repository](https://github.com/vanichitkara/precedent)
- **Cited · high confidence in published guidance.** Microsoft’s engineering playbook documents decision records with context and status, including superseded decisions. The practice supports distinguishing a historical decision from a current one. It does not establish how consistently the intended users record those fields in Confluence. [Microsoft decision-log guidance](https://github.com/microsoft/code-with-engineering-playbook/blob/main/docs/design/design-reviews/decision-log/README.md)

## Market & Context

- **Cited · high confidence in documented alternatives.** The practical comparison includes manual issue search and triage, Jira’s native Triage Agent, and tools like Linear. These precedents establish existing workflows and competitive overlap. They do not establish purchasing demand, willingness to switch, or how much time an additional review step would save. [VS Code grooming instructions](https://github.com/microsoft/vscode/issues/281036) · [Atlassian Jira release notes](https://releasetracks.atlassian.net/wiki/spaces/RT/pages/319094788/2026.09.08%2B-%2BJira%2BChanges%2BEmail) · [Linear Triage Intelligence](https://linear.app/docs/triage-intelligence)
- **ASSUMPTION · low confidence.** The potential value is finding materially different evidence before scheduling, such as a still-active commitment or the reason a proposal was deferred. Whether that changes decisions often enough to justify another review step is unknown. No avoided-rework or time-savings estimate is supported by this evidence.

## Data & Constraints

- **Cited · high confidence about fixture contents.** the export-retirement fixture links to three related Jira tasks and three curated Confluence pages. Its proposed February 1 cutoff is 59 days before the earliest permitted cutoff in the mock commitment. The fixtures exercise a known case. They provide no estimate of how often comparable links, dates, or approval records exist in ordinary work. [Sandbox guide](../../../docs/sandbox.md)
- **Cited · medium confidence for transfer.** Zhang and colleagues report that the age of the data and the choice of issue tracker affect duplicate-detection comparisons. A simpler technique outperformed newer techniques on most projects in their benchmark. The study concerns duplicate bug reports. Its results should not be used as a performance estimate for reviewing Jira product requests or Confluence commitments. [Study authors’ replication package and abstract](https://github.com/soarsmu/TOSEM-DBRD)
- **Cited · high confidence about the proposed boundaries.** The current draft scopes discovery to one Jira project and linked evidence, limits results to what the viewer can access, and distinguishes missing or unverifiable evidence from a clear check. Live Teamwork Graph coverage and behavior under real permissions remain unverified for TicketAdvisor. [Draft spec](../../../specs/001-ticketadvisor-backlog-review/spec.md) · [Sandbox guide](../../../docs/sandbox.md)

## Evidence Against the Idea

- **Cited observation · high confidence.** Native Jira duplicate suggestions and an existing Codegeist decision-warning project already cover much of the proposed workflow. Combining those checks may be convenient, but a material improvement over the existing Jira workflow remains an **ASSUMPTION · low confidence**. [Atlassian Jira release notes](https://releasetracks.atlassian.net/wiki/spaces/RT/pages/319094788/2026.09.08%2B-%2BJira%2BChanges%2BEmail) · [Precedent repository](https://github.com/vanichitkara/precedent)
- **Cited · medium confidence.** A Codex issue-deduplication feedback report describes a desktop request suggested as a duplicate of a VS Code extension request and says the reporter disputed the match. This is an example of apparent similarity hiding a material scope difference. It provides no false-positive rate for TicketAdvisor or for the other tool. [Codex deduplication feedback](https://github.com/openai/codex/issues/24786)
- **ASSUMPTION · low confidence.** If earlier decisions are rarely linked, hard to verify, or inaccessible to the person making the decision, the added commitment check could return mostly Unverified outcomes. If the owner already finds the same evidence through triage, another warning could add review time without changing the outcome. The curated mock records cannot resolve either concern. [Sandbox guide](../../../docs/sandbox.md)

## Gaps & Open Questions

- [NEEDS CLARIFICATION: What are recent, anonymized Jira product requests where duplicate work or an earlier decision surfaced after scheduling, and what changed when it was found? Include straightforward requests for comparison.]
- [NEEDS CLARIFICATION: Given the same cases, what do normal Jira search, linked Confluence pages, and the native Triage Agent surface before the owner decides? Record what was checked and what was missed.]
- [NEEDS CLARIFICATION: In ordinary requests, how often can the reviewing owner access a linked, current decision with enough context to judge whether it applies? Count missing, inaccessible, stale, and usable records separately.]
- [NEEDS CLARIFICATION: Which additional findings would actually change the product owner’s next action? Record changes to decisions, false alarms, and review time rather than treating warning volume as success.]

## Sources

Public source connections were pinned to validated public addresses with HTTPS, without following redirects. Product and project descriptions are evidence of documented behavior only.

- [Atlassian Jira Changes Email, September 8, 2026](https://releasetracks.atlassian.net/wiki/spaces/RT/pages/319094788/2026.09.08%2B-%2BJira%2BChanges%2BEmail) (host: `releasetracks.atlassian.net`, policy: allowlisted)
- [Linear Triage Intelligence](https://linear.app/docs/triage-intelligence) and [Similar Issues](https://linear.app/changelog/2023-08-03-similar-issues) (host: `linear.app`, policy: allowlisted)
- [Precedent](https://github.com/vanichitkara/precedent) (host: `github.com`, policy: allowlisted)
- [VS Code grooming instructions](https://github.com/microsoft/vscode/issues/281036) and [feature request #173420](https://github.com/microsoft/vscode/issues/173420) (host: `github.com`, policy: allowlisted)
- [Microsoft decision-log guidance](https://github.com/microsoft/code-with-engineering-playbook/blob/main/docs/design/design-reviews/decision-log/README.md) (host: `github.com`, policy: allowlisted)
- [Codex issue #24786](https://github.com/openai/codex/issues/24786) (host: `github.com`, policy: allowlisted)
- [Zhang et al., duplicate bug report detection replication package](https://github.com/soarsmu/TOSEM-DBRD) (host: `github.com`, policy: allowlisted)
- Local project materials: [intake](intake.md), [draft spec](../../../specs/001-ticketadvisor-backlog-review/spec.md), and [sandbox guide](../../../docs/sandbox.md).
