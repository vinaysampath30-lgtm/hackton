# AuditTrail Clinic privacy and data-residency overview

**Status:** Draft for product, security, privacy, legal, and procurement review. **This is not legal advice, a HIPAA certification, a GDPR determination, a business associate agreement, or a promise that the concept is compliant for a particular institution.** A healthcare institution must assess its own jurisdictions, contracts, policies, patient-data flows, and risk tolerance before installation or use.

## What this document covers

AuditTrail Clinic is a planned Forge app concept that links Jira change signals to Confluence procedure pages so a person can decide whether a procedure needs review. The current website prototype is static, uses made-up data, has no backend, and only simulates an email. It must not be used with patient or operationally sensitive data.

The future-state app would process Atlassian content and metadata. The most important privacy decision is whether procedure pages, Jira issues, comments, user identifiers, change summaries, and review history contain protected health information, personal data, confidential operational data, or other regulated information. That classification must happen before implementation.

## Proposed data inventory

The institution and app owner should maintain a living inventory with the following categories.

**Source content.** Jira issue keys, issue titles, descriptions, status transitions, custom fields, comments, links, project identifiers, and timestamps. Confluence page identifiers, titles, labels, page metadata, page body excerpts, owners, permissions, and links may also be accessed to confirm a procedure relationship.

**Derived data.** A procedure-to-issue mapping, the reason a mapping was surfaced, a change summary, a review signal, reviewer identity, review decision, review timestamp, evidence links, retry state, and notification status. Derived summaries can still contain regulated or personal information even when they are shorter than the source content.

**Identity and notification data.** Atlassian account identifiers, display names, group or project roles, procedure-owner assignments, and—only if a future notification design requires it—email addresses or notification preferences.

**Operational data.** Invocation logs, audit records, error payloads, support diagnostics, backups, exports, and telemetry. Logs must be assumed to contain sensitive data unless proven otherwise through redaction and testing.

## Data-minimization position

The preferred design is to read the smallest fields needed to establish a confirmed link and present a review signal. Do not copy whole Jira descriptions or whole Confluence bodies into app storage when an identifier, title, timestamp, and evidence URL are enough. Do not ingest patient names, medical record numbers, diagnoses, specimen identifiers, or clinical observations for the link-detection feature. If a source issue or procedure contains such data, the implementation should avoid copying it into summaries, notifications, logs, or analytics.

A procedure page should never be rewritten automatically by this feature. The system should provide a signal and evidence for a person to review. The app should not describe a procedure as compliant, safe, clinically correct, or approved.

## Forge and data residency considerations

Atlassian states that persistent Forge hosted storage capabilities, including Key-Value Store, Custom Entity Store, Forge SQL, and Forge Object Store, are data-residency-enabled. Atlassian also describes region-pinned Forge Remote endpoints for data processed or stored outside persistent Forge hosted storage. Forge developers are responsible for documenting which data is in scope and out of scope for residency, and eligible apps can appear as `PINNED` to administrators. [1]

For this concept, the least-complex residency posture would be to keep in-scope app data exclusively in the minimum Forge hosted storage needed for mappings and review history, avoid a remote backend, and avoid external email or AI providers until their processing locations, contracts, retention, and security controls are reviewed. If a remote service is later added, region-specific endpoints, `inScopeEUD`, egress configuration, sub-processors, and data-transfer controls must be reviewed together rather than treating the Forge manifest as the whole residency solution.

Atlassian administration exposes the locations and AWS regions associated with in-scope Atlassian app data. A `PINNED` status is useful evidence for an administrator, but it is not a substitute for reviewing the app’s own in-scope data, remote processing, logs, support access, backups, and contractual commitments. Atlassian notes that some invocations may execute outside the host app’s location for reliability and other platform needs. [2] [1]

The app owner should publish, at minimum:

- The data categories stored in Forge hosted storage.
- The data categories processed only in memory and the data categories written to logs.
- Any data sent to remote services, email providers, analytics systems, support tools, or AI providers.
- Supported residency locations and migration behavior.
- Retention, deletion, backup, support-access, and uninstall behavior.
- The customer’s responsibilities for configuring Jira and Confluence permissions and residency.

These statements should be kept synchronized with the Marketplace Privacy and Security information. Atlassian’s Marketplace questionnaire asks app providers to disclose whether End-User Data is stored or processed outside Atlassian, whether it is logged, whether it is shared with third parties, whether remote APIs exist, and whether the app supports data residency and migration. [3]

## Healthcare privacy and security review

For a US institution subject to HIPAA, the organization must determine whether the app creates, receives, maintains, or transmits electronic protected health information. HHS describes the Security Rule as requiring reasonable and appropriate administrative, physical, and technical safeguards and an accurate, thorough risk analysis of confidentiality, integrity, and availability risks. [4] HHS also states that all e-PHI created, received, maintained, or transmitted by an organization is within the scope of the risk analysis, and that the analysis should identify where e-PHI is stored, received, maintained, or transmitted. [5]

The institution should therefore complete a documented data-flow and risk assessment before enabling access. The assessment should cover Jira and Confluence source content, Forge invocations, app storage, logs, backups, support access, notifications, exports, browser caches, and any remote service. It should also address role-based access, authentication, audit controls, transmission security, incident procedures, contingency plans, and periodic evaluation.

Before allowing a vendor or app to handle e-PHI, the institution should route the relationship through its procurement, privacy, security, and legal processes. Those teams should determine whether a business associate agreement or another written arrangement is required, whether Atlassian and any app sub-processors provide the required commitments, and whether the service is approved for the institution’s specific deployment. Do not infer contractual coverage from Forge, Marketplace listing text, or data residency status alone.

For institutions outside the US, perform a separate review under the applicable privacy and health-data regimes, such as GDPR/UK GDPR, national health-data rules, professional secrecy requirements, sectoral cybersecurity obligations, and cross-border transfer rules. The review should identify controller/processor roles, lawful basis, transparency, data-subject rights, retention, international transfers, breach notification, and local records-management requirements as applicable.

## Control expectations before production

**Identity and least privilege.** Use the smallest Forge scopes and product permissions necessary. Confirm that the app respects Jira and Confluence authorization boundaries for every read. A reviewer should not see a procedure or issue merely because another user created a mapping.

**Tenant isolation.** Every stored mapping, signal, review record, cache entry, log field, and notification intent must be partitioned by installation/site or equivalent tenant boundary. Cross-tenant lookup and identifier confusion should be explicitly tested.

**Logging discipline.** Redact page bodies, issue descriptions, comments, email addresses, access tokens, and sensitive identifiers from normal logs. Store correlation IDs and event IDs rather than full payloads. Create a documented support-debugging path for exceptional diagnostics.

**Retention and deletion.** Define retention periods for mappings, signals, review history, notification intents, logs, backups, and exports. Define what happens on review completion, source deletion, app uninstall, tenant deletion, and residency migration. Test deletion and ensure it propagates to derived data and backups according to the documented policy.

**Notifications.** The prototype’s email is a visual simulation and sends nothing. A real notification design must minimize content in the message, avoid patient or clinical details, link to an authenticated review surface, respect owner permissions, handle bounced or changed addresses, and document the delivery provider and regions. Email should not become an uncontrolled copy of Jira or Confluence content.

**AI and summaries.** AI change summaries are planned, not implemented in the prototype. Before enabling any model, document whether source content leaves Atlassian, the model provider and sub-processors, training/retention behavior, residency, prompt and output logging, deletion, and human-review requirements. Do not send e-PHI or sensitive content to a model without explicit approval and contractual review.

**Security lifecycle.** Maintain threat modeling, dependency review, secrets management, vulnerability handling, incident response, access reviews, backup/recovery tests, and periodic risk reassessment. A Forge deployment template is not evidence that these controls exist.

## Institution go/no-go checklist

Proceed to a controlled pilot only when the institution can answer yes to all applicable questions:

1. Has the institution classified the Jira, Confluence, derived, log, and notification data the app will handle?
2. Has a privacy/security risk assessment documented where each data category is stored, processed, transmitted, backed up, and deleted?
3. Are the app scopes, Jira/Confluence permissions, and reviewer roles least-privilege and tested?
4. Is the chosen Forge storage and any remote service compatible with the institution’s residency requirements?
5. Are Marketplace disclosures, sub-processors, contracts, support access, and breach processes reviewed?
6. Is there a written decision about whether the app may handle e-PHI or other regulated health data?
7. Is the real notification design approved, or is the pilot limited to the no-send simulation?
8. Are retention, deletion, uninstall, migration, and incident-response procedures documented and tested?
9. Has the institution confirmed that human reviewers—not the app—make procedural or clinical decisions?

## References

[1]: https://developer.atlassian.com/platform/forge/data-residency/ "Forge data residency"
[2]: https://support.atlassian.com/security-and-access-policies/docs/understand-data-residency/ "Understand data residency"
[3]: https://developer.atlassian.com/platform/marketplace/security-privacy-tab/ "Privacy and Security tab in your Marketplace listing"
[4]: https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html "Summary of the HIPAA Security Rule"
[5]: https://www.hhs.gov/hipaa/for-professionals/security/guidance/guidance-risk-analysis/index.html "Guidance on Risk Analysis"
