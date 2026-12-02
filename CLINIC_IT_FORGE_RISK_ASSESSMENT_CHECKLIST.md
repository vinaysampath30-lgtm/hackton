# Clinic IT administrator risk-assessment checklist

**Purpose:** A practical pre-pilot checklist for a clinic or laboratory evaluating a planned Atlassian Forge app that surfaces procedure-review work after Jira changes. This is not legal advice, a HIPAA certification, or a promise that any product is compliant.

Use one row per control area. Record the evidence, accountable owner, status (`Open`, `Conditional`, or `Closed`), and the decision gate before enabling a pilot.

| Domain | Questions to answer | Evidence to collect | Owner / status | Go/no-go gate |
|---|---|---|---|---|
| Data inventory | What Jira issue fields, Confluence page metadata/content, user identifiers, review notes, and notification fields are processed? Are any regulated or patient-identifying fields in scope? | Field inventory, data-flow diagram, sample payloads with fictional values |  | No-go if scope is unknown or patient data is unnecessary but included |
| Data minimization | Can the app operate on keys, titles, links, timestamps, and review metadata instead of full page or issue bodies? Are evidence excerpts bounded and redacted? | Minimized schema, redaction rules, product configuration |  | No-go if broad content access is required without a documented need |
| Data residency | Where are Atlassian data, app storage, logs, backups, and any remote processing located? Do selected residency requirements cover the relevant products and app data? | Atlassian residency settings, vendor documentation, architecture diagram |  | Escalate if location, transfer, or subprocessor terms are unclear |
| Forge permissions | Are manifest scopes, product access, user consent, admin roles, and service accounts least-privilege? Are read/write scopes separated in review? | Manifest, permission review, admin approval record |  | No-go for unexplained broad scopes or shared credentials |
| Tenant isolation | How are site, cloud ID, project, space, cache, queue, and storage keys isolated? Can a user ever see another tenant's records? | Isolation design, authorization tests, negative test results |  | No-go if cross-tenant access is not tested |
| Logging and monitoring | What events are logged? Are issue/page bodies, tokens, email addresses, and sensitive notes excluded or redacted? Who can access logs? | Log schema, retention settings, alert routing, access list |  | No-go if sensitive content is logged by default |
| Retention and deletion | How long are mappings, review events, caches, queued notifications, backups, and error payloads retained? How are deletion and tenant off-boarding requests handled? | Retention matrix, deletion runbook, restore/backup notes |  | No-go if data cannot be deleted or retention has no owner |
| Notifications | Are owners and recipients derived from authorized directory data? Do messages contain only minimum context? Can notification volume, failures, and opt-out behavior be controlled? | Template, recipient rules, delivery logs, failure handling |  | No-go if notifications can disclose unnecessary sensitive detail |
| AI and remote services | Does any issue/page content leave Atlassian or the selected hosting boundary? What model, provider, prompts, training/use terms, region, and disable controls apply? | Data-processing map, provider terms, model configuration, opt-out setting |  | No-go until remote processing is explicitly approved or disabled |
| Contracts and suppliers | Are DPA, subprocessors, security terms, support contacts, breach terms, and Marketplace privacy/security information reviewed by the clinic? | Approved contract packet and vendor review |  | No-go if required contractual review is incomplete |
| Vulnerability and change management | How are Forge code, dependencies, manifest scopes, and remote services reviewed and updated? Are changes tested before release? | SDLC policy, dependency report, release checklist |  | Conditional pilot only with a named change owner |
| Incident response | Can the clinic detect, contain, preserve evidence, revoke access, investigate, and notify stakeholders after an app or integration incident? | Incident playbook, contacts, exercise record |  | No-go if incident ownership and escalation are undefined |
| Availability and resilience | What happens during Jira/Confluence outages, rate limits, webhook duplication, delayed events, or partial writes? Is the review queue safe to retry? | Failure-mode tests, retry/idempotency design, recovery targets |  | No-go if failures can silently lose or duplicate review decisions |
| Human review boundary | Does the UI make clear that the app surfaces evidence and suggestions, while a person decides whether a procedure needs updating? | Screenshots, copy review, training note |  | No-go if automation can silently change clinical guidance |
| Pilot controls | Is the pilot limited to a non-production project/space, fictional or low-risk records, named users, timeboxed access, and an exit plan? | Pilot charter, allow-list, rollback and deletion plan |  | No-go without scope, duration, owner, and rollback |

## Pilot decision record

**Decision:** `Go` / `Conditional go` / `No-go`

**Pilot scope:** Record the Atlassian site, projects/spaces, user group, sample-data boundary, and planned duration.

**Open risks and compensating controls:** Record each unresolved item, interim control, owner, and due date.

**Evidence reviewed:** Link the manifest, data-flow diagram, privacy/data-residency overview, contract review, security test results, notification template, and incident runbook.

**Approval owners:** Clinic IT, information security/privacy, application owner, and clinical operations representative where applicable.

**Exit criteria:** Disable or remove the app, revoke access, delete retained app data, export required review records, and capture lessons learned.

## Relationship to the concept demo

The current AuditTrail Clinic website is a client-only concept with made-up records and a simulated email preview. It does not send email, connect to Jira or Confluence, store production data, or establish any of the controls above. Those controls are required before a real Forge implementation is piloted.
