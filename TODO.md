# AuditTrail Clinic — delivery outcomes

- [x] **Responsive concept demo shell**
  - Build a responsive one-page website for “AuditTrail Clinic” using React with plain CSS and no backend.
  - Use a clean, calm, white-and-blue visual system with accessible contrast and a mobile-friendly layout.
  - Label the page “Concept demo” and use only made-up sample data.

- [x] **Hero and problem framing**
  - Show the name, the exact tagline “Spot outdated procedures before the audit does”, and a “See how it works” button.
  - Explain that work changes, but procedure pages are not always reviewed.

- [x] **Workflow explanation**
  - Show the sequence “Jira change completed → procedure flagged → evidence shown → person records a review”.

- [x] **Interactive procedure review demo**
  - Include a table of sample procedures with “Up to date” and “Needs review” statuses.
  - Clicking a row shows the linked change and buttons “Mark reviewed” and “Needs update”.
  - Keep the experience client-side with no backend.

- [x] **Owner email notification preview**
  - Show a simulated email notification preview explaining how a procedure owner is alerted when a linked Jira ticket changes.
  - Populate the preview from the selected procedure, including the owner, linked change, procedure title, and review status.
  - Provide a “Simulate alert” action with explicit feedback that no email was sent.

- [x] **Forge deployment template**
  - Add a concept-oriented `forge/manifest.yml` with an issue-update trigger, Jira issue panel, Confluence content-byline item, resource, resolver functions, and minimal read/storage scopes.
  - Document the placeholder app ID, handler/resource requirements, notification boundary, and official Forge references.

- [x] **Mock Jira-to-Confluence link-detection story**
  - Draft a user story and acceptance criteria covering detection, confirmed mappings, idempotency, evidence, owner alerts, human-review boundaries, and incomplete-data handling.

- [x] **Privacy and data-residency overview**
  - Draft a healthcare-institution decision aid covering data inventory, minimization, Forge residency, remote processing, logs, retention, notifications, AI, contracts, risk assessment, and go/no-go checks.
  - Clearly state that the document is not legal advice, a certification, or a promise of compliance.

- [x] **Comprehensive flagging test plan**
  - Cover mapping, Jira payloads, Confluence lookup, idempotency, ordering, state transitions, notifications, authorization, tenancy, privacy, residency, resilience, and prototype UI regression cases.

- [x] **Planned features and guardrails**
  - Cover evidence links, AI change summaries, and review history as planned features.
  - State that the experience supports human review and does not make clinical decisions.
  - Do not include testimonials, customer logos, statistics, compliance claims, or Atlassian logos.

- [x] **Footer**
  - Provide a concise footer with the concept label and the human-review / no-clinical-decisions disclaimer.

- [x] **Implementation export**
  - Export the complete React code structure, state model, component map, interaction contracts, and CSS styling guidelines in `docs/IMPLEMENTATION_GUIDE.md`.

- [x] **Preview and interaction validation**
  - Preview the responsive website at desktop and mobile widths.
  - Test selecting a different procedure, recording a local review action, and simulating the owner email alert.
  - Confirm the simulated alert displays “No email was sent.” and does not call an external email provider.


- [x] **Reusable workflow skill**
  - Create and validate `/home/ubuntu/skills/forge-clinic-review-prototype/SKILL.md` with bundled quality and output templates.
  - Capture the website, interactive demo, Forge documentation, governance checklist, responsive preview, and browser-validation process.

- [x] **Forge UI Kit procedure review specification**
  - Document component anatomy, data shape, states, events, accessibility, responsive behavior, permission/error states, and human-review boundaries.

- [x] **Clinic IT risk-assessment checklist**
  - Cover privacy, residency, minimization, permissions, tenant isolation, logging, retention/deletion, notifications, AI/remote services, contracts, incident response, and pilot go/no-go review.

- [x] **Reusable email notification preview modal**
  - Extract `src/components/EmailNotificationPreviewModal.jsx` with selected-procedure props, accessible close/Escape behavior, responsive styles, and local-only simulation.
  - Preserve the explicit `No email was sent.` feedback and verify the modal never calls an external provider.


- [x] **Multi-stakeholder simulated notification test**
  - Preview simulated dispatch to the selected procedure owner, a quality lead, and an operations reviewer.
  - Keep the flow local-only and display that no email was sent.
  - Exercise all-queued, partial-failure, and blocked/verification-required states with custom feedback.

- [x] **Automated compliance reporting specification**
  - Define planned report inputs, evidence, metrics, exceptions, permissions, retention/deletion, human approval, and non-certification wording.
  - Add acceptance cases for authorization, stale data, partial generation, failed export, retention/deletion, AI assistance, and idempotent retry.

- [x] **Automated compliance-reporting unit tests**
  - Add `tests/compliance-reporting.test.mjs` with one Node test for each AR-01 through AR-15 specification case.
  - Expose the suite through `pnpm test:compliance`; all 15 tests pass.

- [x] **Presenter script export and notification code review**
  - Export all eight slide notes to `docs/AUDITTRAIL_CLINIC_PRESENTER_SCRIPT.md`.
  - Review dynamic stakeholder counting and local dispatch-state behavior in `EmailNotificationPreviewModal`.

- [x] **CI benchmark and notification edge cases**
  - Add `pnpm test:ci` with repeated compliance-suite execution, p95 timing, and a configurable performance budget.
  - Add seven helper-level tests for omitted, empty, one-recipient, two-recipient, large-list, blocked-state, and email-format cases.
  - Extend the reusable skill with pure-helper testing, CI benchmark guidance, and production Forge resolver handoff points.
