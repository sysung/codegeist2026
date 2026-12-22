# Data model

| Record | Contents | Lifetime and access |
| --- | --- | --- |
| Enrollment | Numeric project, Story type, backlog status and optional Acceptance Criteria field ID | One configuration per installation. Jira administrators read and write it. |
| Saved Story | Issue ID, project, type, status, description, acceptance criteria and Jira update timestamp | Jira owns the record. TicketAdvisor reads it and leaves the business fields untouched. |
| Automatic checklist | Saved revision, issue-only findings | One private Forge entry per issue. Repeated delivery addresses the same entry. A mismatched revision cannot be presented as current. |
| Viewer review | Intake findings, review context, coverage and automatic preparation status | Built on panel open or rerun. The current viewer must be able to read the Story. |
| Reviewed finding | Checked or unchecked by finding ID | Local to the open review. Clears on rerun or panel close. |
| Personal comparison note | Choice, short reason, fingerprints of both Jira inputs and the displayed relationship, expiry | One entry per installation, viewer and ordered issue pair. Expires after 12 hours. Visible only on a current, readable comparison. |
| Evidence citation | Work item or page, source URL, relevant passage and timestamp or page version | Returned only to the viewer who can read the source. The page must still be current, and its discovery path must remain readable. |

A Jira issue key can change when a project is renamed. Enrollment and storage use numeric IDs. A personal note cannot count as an owner decision. The owner uses the ordinary Jira workflow after reading the advisory.
