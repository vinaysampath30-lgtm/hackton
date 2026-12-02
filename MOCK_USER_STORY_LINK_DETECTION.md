# Mock user story: Jira-to-Confluence link detection

## User story

**As a procedure owner, I want AuditTrail Clinic to detect when a linked Jira ticket changes so that I can review the related Confluence procedure with the change evidence in front of me, instead of discovering the mismatch later.**

This is a product-design story for the concept. It assumes that a procedure-to-issue relationship has been created or confirmed by a person. It does not assume that the app can infer clinical meaning, decide whether a procedure is correct, or update procedure content automatically.

## Acceptance criteria

### 1. Detect a relevant Jira change

**Given** a Jira issue is mapped to a Confluence procedure page, **when** the issue is updated or reaches a configured completed state, **then** the app creates or refreshes a review signal for that procedure.

The signal must retain the Jira issue key, a human-readable change title or summary, the change timestamp, and a link back to the source issue.

### 2. Find the linked procedure

**Given** a Jira issue has one or more confirmed procedure mappings, **when** a relevant change is received, **then** each mapped Confluence procedure is evaluated independently.

**Given** no mapping exists, **when** the Jira issue changes, **then** the app does not invent a procedure relationship and does not create a false review signal.

### 3. Keep repeated events idempotent

**Given** the same Jira event is delivered more than once, **when** the app processes the duplicate, **then** it updates the existing issue/procedure signal instead of creating duplicate alerts or duplicate review-history entries.

A stable idempotency key should be derived from the Jira issue identity, procedure identity, and relevant change revision or event identifier.

### 4. Show evidence for human review

**Given** a linked procedure is flagged, **when** a reviewer opens the review surface, **then** the app shows the Jira issue, the linked Confluence procedure, the change summary, the change date, and available supporting links together.

The UI must provide explicit actions equivalent to **Mark reviewed** and **Needs update**. Neither action should modify the procedure page automatically.

### 5. Alert the procedure owner

**Given** a new review signal is stored and the procedure has an identified owner, **when** notification delivery is enabled, **then** the owner receives a notification containing the procedure title, Jira issue key, change summary, review status, and a link to the review surface.

For the current concept demo, this behavior is represented by the simulated email preview only. It must state that no email was sent and must not call a real email provider.

### 6. Preserve the review boundary

**Given** any Jira-to-Confluence match or change summary, **when** the app displays the result, **then** it must describe the result as a review signal or suggestion.

The app must not claim that a procedure is compliant, clinically correct, safe, or automatically updated. A person remains responsible for deciding whether the procedure needs revision.

### 7. Handle incomplete or inaccessible data safely

**Given** the Jira event or Confluence lookup is missing required identifiers, returns inaccessible content, or fails temporarily, **when** processing occurs, **then** the app records an actionable failure state without deleting an existing review signal or changing Confluence content.

The failure state should be retryable and should not send a notification that implies the link was successfully verified.

## Out of scope for this mock story

The story does not define a clinical rules engine, automatic Confluence editing, an email provider, organization-wide compliance reporting, or a guarantee that every semantic relationship between a Jira issue and a procedure page can be inferred. Those decisions require separate product, security, and implementation work.
