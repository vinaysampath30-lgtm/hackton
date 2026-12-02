# Forge UI Kit specification: procedure review table

**Status:** Concept specification for AuditTrail Clinic. This document describes an implementation shape, not a deployed Forge module.

## Purpose and boundary

The procedure review table gives a reviewer a focused queue of made-up procedure records that may need attention after a related Jira change. It surfaces the linked change, evidence, owner, and available local actions. It does not rewrite Confluence content, make a clinical decision, certify a procedure, or decide that a procedure is compliant.

The UI should be implementable as a Forge UI Kit surface such as a Jira issue panel or Confluence content-byline item, with the exact host surface chosen during implementation. The concept website remains a separate client-only demonstration.

## Component anatomy

1. **Queue heading:** names the review queue and communicates the count of records needing attention.
2. **Table header:** labels Procedure, Owner, and Status. On narrow surfaces, owner may move into the row detail.
3. **Procedure rows:** show title, operational area, last-review text, owner, status badge, and a selection affordance. A selected row receives a visible selected state.
4. **Status badge:** uses both text and a color cue: `Up to date` or `Needs review`.
5. **Detail panel:** shows the selected procedure, owner, linked Jira change, completion date, and evidence summary.
6. **Review actions:** `Mark reviewed` records a local or persisted reviewer decision; `Needs update` records that follow-up is required.
7. **Boundary note:** keeps the human-review and no-clinical-decisions wording visible near the table.

## Data shape

```ts
interface ProcedureReviewRow {
  id: string;
  title: string;
  area: string;
  owner: { displayName: string; accountId?: string };
  status: 'current' | 'needs-review';
  updatedLabel: string;
  linkedChange: {
    key: string;
    title: string;
    completedAt: string;
    url?: string;
  };
  evidence: Array<{ label: string; url?: string }>;
  mappingState?: 'confirmed' | 'suggested' | 'missing' | 'stale';
}
```

The UI must not require patient information. If a future integration exposes sensitive content, the app should display only the minimum fields needed to establish review context and should redact content from logs.

## States and transitions

| State | Display | Allowed actions | Expected result |
|---|---|---|---|
| Loading | Skeleton or loading text | None | Do not imply that the queue is complete. |
| Empty | Clear empty-state copy | Return or refresh if available | Explain that no review signals are currently available. |
| Up to date | Green/mint text badge | Select row; optionally view evidence | Row remains available for history. |
| Needs review | Amber text badge | Select row; mark reviewed; mark needs update | Selection reveals evidence and linked Jira change. |
| Selected | Focus ring and selected background | Keyboard and pointer actions | Detail panel updates without navigation. |
| Mapping suggested/stale | Neutral warning copy | Review mapping or open evidence | Never present a weak mapping as confirmed. |
| Permission denied | Non-sensitive error state | Retry or contact administrator | Do not expose Jira/Confluence content. |
| Action pending/failed | Inline progress or error | Retry | Do not duplicate a review event on retry. |

`Mark reviewed` should transition the selected row to `Up to date` only after the persistence boundary confirms success. `Needs update` should preserve the evidence trail and set the follow-up state. Both actions must be attributable to a reviewer and idempotent in a production implementation.

## Events and integration contract

- `onSelectRow(rowId)`: updates the selected record and loads its detail data.
- `onMarkReviewed(rowId, reviewer)`: records a human review event; it must not edit the procedure body.
- `onNeedsUpdate(rowId, reviewer, reason?)`: records a follow-up decision and optional reason.
- `onOpenChange(changeKey)`: opens the linked Jira change only after authorization is checked.
- `onOpenEvidence(evidenceId)`: opens a permitted evidence link.
- `onRetry()`: retries a failed read or action without creating duplicate events.

A resolver or backend implementation should validate tenant context, user authorization, row version, and event idempotency before writing. The UI should treat stale data and missing permissions as explicit states rather than hiding them.

## Accessibility

Use semantic headings and a labelled table. Each row must be keyboard-operable and expose `aria-selected` or an equivalent selected-state property. Do not rely on color alone; every status has visible text. Keep focus-visible outlines, provide accessible names for icon buttons, announce action success/failure through a polite status region, and preserve a logical tab order from queue to details to actions. If the detail panel updates without navigation, announce the selected procedure name and status.

## Responsive behavior

At desktop widths, use a queue-and-detail two-column layout. At tablet widths, stack the detail panel below the queue. At narrow widths, hide secondary columns from the table and include owner and last-review text inside the procedure cell. Keep action controls full-width or comfortably tappable, and avoid horizontal scrolling for the primary review decision.

## Permissions and error states

Use the minimum Forge scopes needed to read the selected Jira and Confluence records and persist only the review metadata required by the product. Show a non-sensitive permission error when access is missing. Never use a fallback that presents cached content from another tenant, project, or space. Distinguish a missing mapping, deleted page, deleted issue, rate limit, and transient platform error so administrators can diagnose the problem.


## Automated compliance reporting (planned, not a compliance claim)

A future implementation may provide an automated reporting view that summarizes review coverage and control evidence for an administrator. This feature must be described as operational reporting and evidence collection, never as an automated certification, HIPAA determination, clinical decision, or proof that a procedure is compliant. A person with the clinic's appropriate authority must review the report, its scope, its data quality, and its exceptions before using it for an audit or governance decision.

### Reporting inputs and output

The report can aggregate only the minimum metadata needed for the selected scope and period:

```ts
interface ComplianceReportRequest {
  scope: { siteId: string; projectIds?: string[]; spaceKeys?: string[] };
  period: { from: string; to: string };
  controls: string[];
  includeEvidenceLinks: boolean;
}

interface ComplianceReport {
  id: string;
  scopeLabel: string;
  generatedAt: string;
  generatedBy: string;
  period: { from: string; to: string };
  metrics: Array<{ key: string; label: string; value: number | 'unknown'; denominator?: number; source: string }>;
  exceptions: Array<{ key: string; severity: 'info' | 'warning' | 'critical'; reason: string; source?: string; owner?: string }>;
  evidence: Array<{ label: string; url?: string; capturedAt: string }>;
  limitations: string[];
  status: 'draft' | 'reviewed' | 'superseded';
}
```

The report should distinguish `observed`, `not observed`, `unknown`, `not applicable`, and `out of scope`. It must show the denominator and source for each metric, identify stale or missing mappings, and carry a generated-at timestamp and report version. If an event is delayed, a page is inaccessible, or a mapping is only suggested, the report must show an exception instead of silently counting the item as compliant.

### Control and evidence model

Administrators should be able to configure a small catalog of review controls such as: every confirmed Jira change mapping has a human review outcome; flagged procedures have an owner; review events are attributable and timestamped; notification recipients are authorized; and deleted or inaccessible source records are surfaced as exceptions. Each control needs an owner, a scope, a definition, an evidence source, a review cadence, and an escalation path. The UI must link each conclusion to permitted Jira, Confluence, or app evidence without copying unnecessary page content into the report.

### Generation, approval, and lifecycle

- **Generate:** An authorized administrator requests a bounded report for a site, project, or space and a defined period. The request is logged with its scope and purpose.
- **Compute:** A resolver reads only permitted metadata and review events, applies versioned deterministic rules, and records incomplete-data exceptions. Any AI-generated narrative is optional, clearly labelled as assistance, and never the source of a control result.
- **Review:** A human reviewer verifies scope, sample evidence, exceptions, and limitations, then marks the report `reviewed` or leaves it `draft`.
- **Distribute:** Exports and notifications use least-privilege access, minimum necessary detail, recipient verification, and an explicit retention period. The UI should support revoking or superseding a report.
- **Delete:** Report artifacts, caches, queued notifications, and generated exports follow the clinic's approved retention and deletion schedule.

### Permissions, privacy, and failure states

Reporting requires a separate permission review because aggregation can broaden visibility even when individual records are already accessible. Limit report creation to named administrator roles, enforce tenant/site/project/space isolation on every request, and prevent a report from combining scopes the requester cannot independently access. Do not place full issue or page bodies, patient information, access tokens, or unnecessary email content into logs or exports. Show explicit states for insufficient permissions, empty scope, stale event data, inaccessible source, rule-version mismatch, rate limit, partial generation, and failed export.

### Acceptance checks for automated reporting

- A report request requires an explicit scope, period, control set, and authorized requester.
- Every metric has a source, denominator when applicable, generated-at timestamp, and clear treatment of unknown or incomplete data.
- Suggested mappings, missing events, stale data, inaccessible records, and excluded scopes appear as exceptions.
- The report is labelled operational evidence, not a certification or compliance guarantee.
- Human review is required before a report can be marked `reviewed` or distributed as governance evidence.
- Report access, generation, review, supersession, export, and deletion are auditable and tenant-isolated.
- Retention, deletion, notification, remote-service, and AI controls are documented in the clinic IT risk checklist before a real pilot.

### Automated compliance-reporting test cases

These cases are production-oriented acceptance tests for a future Forge implementation. They do not turn the report into a certification or establish a healthcare compliance conclusion.

| ID | Scenario and setup | Action | Expected result |
|---|---|---|---|
| AR-01 | Authorized administrator selects one site, a bounded period, and two controls. | Generate a report. | Request records requester, scope, purpose, period, controls, and report version; output is labelled operational evidence and starts as `draft`. |
| AR-02 | Request omits site, period, or control set. | Submit the request. | UI blocks generation with field-level guidance; no empty or unscoped report is created. |
| AR-03 | Requester can access Site A but not Site B. | Request a combined Site A + Site B report. | Authorization fails without revealing Site B records; no cross-tenant or cross-site aggregation occurs. |
| AR-04 | A metric has ten in-scope rows, but three have no confirmed mapping. | Generate the report. | Denominator is shown as ten, the three rows appear as exceptions, and they are not silently counted as compliant. |
| AR-05 | A review event is delayed beyond the reporting freshness threshold. | Generate the report. | Metric shows `unknown` or an explicit stale-data exception with source and timestamp; result is not treated as current evidence. |
| AR-06 | A Jira issue or Confluence page is deleted or inaccessible. | Generate the report with evidence links enabled. | Report preserves a non-sensitive exception and limitation; it omits inaccessible content and does not fail the whole report unnecessarily. |
| AR-07 | A control rule version differs from the current configured version. | Open or regenerate the report. | UI identifies the rule-version mismatch, prevents misleading comparison, and requires regeneration or an explicit administrator decision. |
| AR-08 | One permitted source responds successfully and another hits a rate limit. | Generate the report. | Report enters a visible partial-generation state, identifies the failed source and affected metrics, and offers a safe retry without duplicate artifacts. |
| AR-09 | Report contains evidence links and exception owners. | Reviewer opens the report. | Every metric and exception exposes source, timestamp, scope, and limitation; links are permission-checked before opening. |
| AR-10 | Draft report is reviewed by an authorized human. | Approve, export, then supersede the report. | Only the human reviewer can mark it `reviewed`; export, supersession, actor, and timestamps are audited, and the prior report remains read-only. |
| AR-11 | User without report-review permission attempts to approve or distribute. | Select `Mark reviewed` or `Distribute`. | Action is denied with non-sensitive guidance; draft remains unchanged and no notification is queued. |
| AR-12 | Report export includes unnecessary page body content or patient-like fixture data. | Export the report. | Export excludes prohibited content and logs only minimum metadata; any violation is recorded as a privacy failure. |
| AR-13 | Retention period expires while a queued notification and cached export exist. | Run the deletion job. | Report, cache, export, and queued notification are deleted or marked deleted according to policy; deletion is auditable and does not remove unrelated tenant data. |
| AR-14 | Optional AI narrative is enabled while deterministic metrics contain unknown values. | Generate and review the report. | AI text is labelled assistance, cites its source, cannot change metric values or exception states, and preserves human review. |
| AR-15 | Same report request is retried after a timeout. | Retry with the same idempotency key. | System returns or resumes the original report job without duplicate reports, notifications, or audit events. |

## Implementation notes

The current concept site implements these contracts with local React state and fictional rows. A Forge UI Kit implementation should replace only the data and action boundaries, preserve the visible wording and state model, and add server-side authorization, tenant isolation, audit logging, retention/deletion behavior, and retry/idempotency controls. Any AI summary should be clearly labelled as assistance, show the source change, and remain subject to human review.

## Acceptance checks

- A reviewer can select each row with mouse or keyboard.
- The selected detail shows the linked Jira key, title, completion date, owner, and evidence summary.
- Both review actions are visible, attributable, and do not edit clinical guidance automatically.
- Permission, missing-data, stale-mapping, loading, empty, and action-failure states are designed.
- The component remains usable at narrow widths and communicates status without color alone.
- The human-review and no-clinical-decisions boundary remains visible in the component or its surrounding panel.
