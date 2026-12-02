# Test plan: Jira change-to-Confluence flagging

**Feature:** Identify a confirmed Jira-to-Confluence procedure relationship when a Jira change occurs, create or refresh a review signal, show evidence to a human reviewer, and optionally create a notification intent.

**Status:** Draft test plan for the planned Forge implementation. The current website is a client-side concept demo; it does not receive Atlassian events, persist data, call Confluence, or send email. Use made-up fixtures for the prototype and synthetic tenant data for integration testing.

## Objectives and quality gates

The mechanism is ready for a controlled pilot only when it can demonstrate that it flags the right procedure, does not invent links, does not duplicate signals, respects Jira and Confluence authorization, survives retries and partial failures, and does not place sensitive source content into logs or notifications.

A release candidate must pass all critical cases in Sections A–F, show no cross-tenant or unauthorized-data findings, and have an explicit result for every residency and retention case in Section G. Any accepted failure must have an owner, mitigation, and documented reason.

## Test fixtures

Create at least three synthetic tenants/sites: `clinic-alpha`, `clinic-beta`, and `clinic-restricted`. Use no patient names, medical record numbers, diagnoses, specimen identifiers, or production URLs.

Create these Jira issues and Confluence procedures:

- `LAB-184` mapped to “Specimen intake handoff”; normal owner; one linked procedure.
- `CLIN-72` mapped to “Result notification workflow”; owner `Owen Patel`; one linked procedure; needs review.
- `OPS-39` mapped to “Cold-chain exception log”; one procedure with a title-only page summary.
- `EQP-116` mapped to “Analyzer calibration check”; two confirmed procedures in the same tenant.
- `UNLINKED-1` with no Confluence mapping.
- `STALE-1` mapped to a deleted or moved Confluence page.
- `RESTRICTED-1` mapped to a page the event-processing principal cannot read.
- `OWNERLESS-1` mapped to a procedure with no current owner.

For repeatability, record event IDs, issue revisions, page IDs, mapping IDs, installation/site IDs, timestamps, and expected signal IDs in the test run record.

## A. Mapping and detection behavior

**A-01 — Exact confirmed mapping.** Given `LAB-184` and one active mapping, deliver a supported issue update. Expect one review signal with the Jira key, issue URL, procedure ID, procedure URL, change title, event timestamp, and a `needs-review` state.

**A-02 — Multiple confirmed mappings.** Given `EQP-116` maps to two procedures, deliver one event. Expect two independent signals, each scoped to its own procedure and owner. A failure for one procedure must not silently erase the other.

**A-03 — No mapping.** Deliver an update for `UNLINKED-1`. Expect no flag, no owner notification intent, and an auditable “no confirmed mapping” outcome without guessing from similar page titles.

**A-04 — Inactive mapping.** Disable a mapping, then deliver an update. Expect no new signal. Re-enable it and deliver a newer event; expect one signal for the newer event only.

**A-05 — Mapping created after the Jira event.** Process an issue update before a mapping exists, then create the confirmed mapping. Verify the product decision for backfill is explicit: either a documented backfill creates a signal for the selected revision, or no retroactive flag is created. Do not create an implicit result.

**A-06 — Multiple mapping records for the same pair.** Seed duplicate database rows for the same tenant, issue, and procedure. Process an event. Expect one logical signal and one review-history entry, with the duplicate data reported for cleanup.

**A-07 — URL and identifier normalization.** Use equivalent Jira URLs with different trailing slashes, host casing, and query parameters. Expect the same canonical issue identity and no duplicate mapping.

**A-08 — Cross-tenant identifier collision.** Use the same issue key and numeric page ID in two tenants. Process both events. Expect completely separate mappings, signals, logs, and notification intents.

## B. Jira event semantics and payload edges

**B-01 — Supported completed-state transition.** Move an issue into the configured completed state. Expect a flag if the mapping is active.

**B-02 — Non-completed update.** Change an unrelated field while the issue remains in progress. Verify the configured policy: either no flag or a refresh according to the product rule. The result must be deterministic and documented.

**B-03 — Relevant field update.** Change a field that the product classifies as procedure-relevant. Expect the signal to refresh with the new revision and evidence summary.

**B-04 — Multiple changes in one event.** Deliver an event containing several changed fields. Expect one signal revision, a bounded summary, and no repeated notification for each field.

**B-05 — Empty or partial payload.** Omit issue key, issue ID, project ID, timestamp, or changed-field data one at a time. Expect a safe validation failure, no false flag, no destructive write, and a retry decision that matches the missing field.

**B-06 — Unexpected event type.** Deliver created, deleted, assigned, viewed, and comment events when only issue updates are configured. Expect unsupported types to be ignored or routed to an explicit dead-letter outcome; never treat them as a completed change by accident.

**B-07 — Deleted issue.** Deliver an update/delete sequence. Expect existing signals to follow the documented retention policy, with the source marked unavailable rather than a fabricated current summary.

**B-08 — Issue moved between projects.** Change the project key or move the issue if the platform permits it. Expect mapping resolution to use the stable issue identity, or a clear unmapped state if project scope is part of the mapping key.

**B-09 — Large and unusual text.** Use long summaries, HTML-like text, emojis, right-to-left text, newlines, control characters, and Unicode normalization variants. Expect safe display, bounded storage, escaped rendering, and a usable evidence link.

**B-10 — Sensitive-looking source content.** Put synthetic strings resembling names, identifiers, and clinical terms in the source description. Expect the data-minimization policy to prevent copying full source content into logs or notifications.

**B-11 — Clock and timezone variance.** Deliver timestamps with UTC, offsets, missing timezone, and clock skew. Expect stored timestamps to be normalized and displayed consistently without changing event ordering incorrectly.

## C. Confluence lookup and procedure-page edges

**C-01 — Page exists and is readable.** Expect the procedure title, page ID, version or update timestamp, and link to be returned without copying the full body unless explicitly required.

**C-02 — Page moved or renamed.** Change the page title or move it within the space. Expect the stable page identity to continue resolving, or a recoverable mapping-repair state if the identifier is no longer valid.

**C-03 — Page deleted.** Delete the mapped page before processing. Expect no false “procedure is current” result. Mark the mapping as stale and preserve the Jira evidence for review.

**C-04 — Page restricted.** Make the page inaccessible to the app principal or reviewer. Expect a permission-specific failure state, no leaked title/body content, and no notification claiming that the page was verified.

**C-05 — Space restricted or archived.** Repeat the lookup with the whole space inaccessible or archived. Expect the same safe handling as a page-level access failure.

**C-06 — Wrong content type.** Map to a blog post, attachment, database-like object, or unsupported content type. Expect a validation error or an explicit unsupported state rather than a procedure flag.

**C-07 — Page has no body or summary.** Expect the issue link and page identity to remain available while the evidence view explains that page content was unavailable.

**C-08 — Confluence API timeout, 429, and 5xx.** Verify retry/backoff behavior, bounded attempts, no duplicate signals, and an observable failure state. Do not notify the owner until the app knows whether the mapping was valid, unless the notification policy explicitly supports “lookup pending” messages.

**C-09 — Conflicting page versions.** Simulate a page update during lookup. Expect the stored signal to record the observed page version or a retryable consistency outcome.

## D. Idempotency, ordering, and state transitions

**D-01 — Duplicate delivery.** Deliver the same event ID twice concurrently and serially. Expect one logical signal, one notification intent at most, and no duplicate history row.

**D-02 — Same issue revision with different event IDs.** Deliver semantically identical events with different delivery IDs. Expect deduplication using the issue/procedure/revision identity, not only the transport event ID.

**D-03 — Out-of-order delivery.** Deliver revision 4, then revision 3. Expect the stored signal to remain at revision 4 and record the late event as ignored or reconciled.

**D-04 — Concurrent changes.** Process two different revisions at the same time. Expect a serializable or otherwise deterministic final state and no lost update.

**D-05 — Reviewed, then changed again.** Mark a signal reviewed, then deliver a newer linked Jira revision. Expect a new review cycle or reopened signal according to policy; never silently preserve the old reviewed state as the current answer.

**D-06 — Needs update, then reviewed.** Mark a signal needs update, then record a later review. Expect the state transition and review history to preserve both decisions with actor and timestamp.

**D-07 — Mapping removed after flag.** Remove the mapping after a signal exists. Expect the existing signal to remain auditable with a stale/unlinked marker, or to be retired according to a documented retention policy. Do not delete history silently.

**D-08 — Partial transaction failure.** Force failure after signal creation but before notification intent, and separately after intent creation but before audit-history write. Expect safe retry and eventual convergence without duplicate side effects.

## E. Owner notification behavior

**E-01 — Single owner.** For `CLIN-72`, expect one notification intent containing only the procedure title, issue key, bounded change summary, review status, authenticated review link, and no patient or full-page content.

**E-02 — Multiple owners or group owner.** Verify the product rule for one message to a group, one intent per owner, or an assignment error. Ensure duplicate recipients are collapsed.

**E-03 — No owner.** Process `OWNERLESS-1`. Expect the signal to exist with an owner-missing state and no notification sent.

**E-04 — Owner changed after signal creation.** Change the owner before delivery. Expect delivery to follow the documented snapshot/current-owner policy and preserve which owner was selected.

**E-05 — Invalid or unavailable address.** Use an invalid address or a directory lookup failure. Expect no sensitive content to be sent, a retryable error, and an admin-visible remediation path.

**E-06 — Notification deduplication.** Reprocess the same revision and retry a successful delivery. Expect one notification according to the deduplication window.

**E-07 — Notification provider failure.** Simulate timeout, 429, 5xx, and permanent rejection. Expect bounded retry, no duplicate signal, and a status that distinguishes pending from failed.

**E-08 — Prototype no-send rule.** In the current website, click “Simulate alert.” Expect the visible message `No email was sent.` and verify through network inspection or the absence of a backend that no external request is made.

**E-09 — Prototype selected-row binding.** Select each procedure row, then trigger the simulation. Expect the preview recipient, Jira key, change title, and procedure title to match the selected row.

## F. Authorization, security, privacy, and tenancy

**F-01 — Jira read permission denied.** Revoke access to the issue. Expect a permission failure without cached content leakage.

**F-02 — Confluence read permission denied.** Revoke access to the page. Expect a restricted state and no notification implying successful verification.

**F-03 — Reviewer authorization.** A user who cannot access the Jira issue or Confluence page must not gain access through the app review surface.

**F-04 — Tenant isolation.** Attempt every lookup with another tenant’s issue key, page ID, mapping ID, event ID, and notification ID. Expect authorization failure or not-found behavior with no data disclosure.

**F-05 — Injection and unsafe rendering.** Put HTML, JavaScript URLs, Markdown links, and template delimiters in Jira and Confluence fields. Expect escaped output and no script execution.

**F-06 — Log redaction.** Inspect normal, retry, error, audit, and support logs. Expect no full issue descriptions, page bodies, email addresses, tokens, or synthetic health-data strings.

**F-07 — Scope minimization.** Compare the deployed manifest to the approved data inventory. Any additional scope must have a documented reason and approval.

**F-08 — Retention and deletion.** Delete a mapping, signal, review record, tenant, or app installation according to policy. Verify derived records, notification intents, logs, and export paths follow the documented retention/deletion behavior.

## G. Residency and operational resilience

**G-01 — Pinned host location.** Install the app on a site pinned to a supported location. Verify the app’s in-scope storage status and record the admin-visible residency evidence.

**G-02 — Residency migration.** Move the host Atlassian data to another supported location in a test environment. Verify mapping, signal, and review-history availability before, during, and after migration.

**G-03 — Remote disabled.** Run the app with no remote backend and confirm that the data-flow inventory matches the Forge-hosted-storage-only architecture.

**G-04 — Remote region mismatch.** If a remote backend is introduced, intentionally send a test request to an unapproved region. Expect deployment/configuration validation or a blocked request, not silent cross-region processing.

**G-05 — Logs and support tooling.** Verify log storage, error exports, backups, and support access follow the same residency and privacy decision as primary data, or are explicitly documented as out of scope with a justification.

**G-06 — Rate limiting and burst load.** Replay a large number of issue updates. Expect queueing, bounded concurrency, backoff, and no signal duplication or cross-tenant starvation.

**G-07 — Function timeout and recovery.** Force a handler timeout at each side-effect boundary. Expect retry convergence and a clear operator state.

**G-08 — Platform event retry.** Return retryable and non-retryable outcomes. Verify the configured retry behavior, maximum attempts, and dead-letter or alert path.

## H. Prototype UI regression checks

**H-01 — Desktop layout.** At 1280px or wider, verify the demo table, detail panel, owner email preview, and planned features remain readable without horizontal scrolling.

**H-02 — Mobile layout.** At 375px wide, verify navigation, stacked table rows, detail card, email preview, buttons, and footer remain readable and keyboard reachable.

**H-03 — Row selection.** Select all four sample rows and verify the detail card updates every time.

**H-04 — Review actions.** For a flagged row, click **Mark reviewed** and verify `Up to date` plus local feedback. Click **Needs update** and verify `Needs review` plus local feedback.

**H-05 — Email simulation.** Select a different row, click **Simulate alert**, and verify the email preview uses that owner and change while the confirmation says no email was sent.

**H-06 — Keyboard and focus.** Tab through navigation, rows, review actions, and email simulation. Verify visible focus states and activation with Enter/Space.

**H-07 — Reduced content resilience.** Verify long procedure titles, long owner names, and long change summaries truncate or wrap without overlapping controls.

## Test execution record

For every case, record build/version, tenant fixture, event ID, actor, time, expected outcome, actual outcome, evidence link, severity, and defect ID. Keep synthetic data in all screenshots and logs. A test result is not complete if it only says “passed”; it should identify the observable state, stored record, notification intent, or blocked access that proves the result.

## Exit criteria

The feature may move from concept to controlled pilot only after all critical cases pass, all unresolved failures are risk-accepted by the product/security owners, residency and retention decisions are documented, and the institution confirms that human reviewers—not the mechanism—make the final procedure decision.
