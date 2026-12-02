# AuditTrail Clinic update deck — presenter script

**Deck:** [AuditTrail Clinic updates and risk review](manus-resource://manus-slides/deck/audittrail-clinic-updates-and-ri-mx6b2nbu-88e009c0)

**Format:** Speaker notes for all eight slides

## 1. AuditTrail Clinic updates

Here's the question behind AuditTrail Clinic: when work changes in Jira, does the procedure page still match? Usually nobody knows until someone goes looking. This brief covers what we built and what a clinic should check before trusting it. Everything you'll see uses made-up sample data, and the app supports human review rather than making clinical decisions. Four things to keep in mind as we go: an interactive review queue, simulated stakeholder alerts, a Forge UI Kit specification, and a clinic IT risk review. By the end you should know what's ready to demo and what still needs evidence.

## 2. The review experience is now reusable

The concept site is deliberately small. Four fictional procedures sit in a queue with plain text statuses, and selecting one opens the linked change, the completion date, and the owner. Two actions matter: mark reviewed, or needs update. Neither rewrites the procedure page. The notification preview is a reusable component now, with escape handling, backdrop close, and focus management. Nothing leaves the browser. There's no backend, no mail provider, no Atlassian logos, and no customer claims. That restraint is the point. The site stays labelled as a concept demo because the honest state of this work is a prototype, not a product.

## 3. Simulated dispatch to three stakeholders

Notifications are where a good idea can quietly go wrong, so we tested the flow with three fictional people: the procedure owner, a quality lead, and an operations reviewer. A completed change flags the procedure, the recipients are selected, and the preview records locally. No email leaves the browser, and recipients aren't stored anywhere. We also added failure states you can click through: all queued, partial failure where one recipient can't be reached, and blocked where recipient verification is required. Each one says clearly that no email was sent. That matters because partial delivery is the realistic case in production, and reviewers need to see who was missed rather than a single cheerful confirmation.

## 4. Forge UI Kit procedure review table

The Forge UI Kit specification describes the review table before anyone writes code. Six parts: the queue heading, the rows, the status badge, the detail panel, the review actions, and a boundary note keeping human review visible. The part teams skip is the state list. Loading must not imply the queue is complete. An empty queue has to explain itself. A suggested mapping can never look confirmed. Permission denied shows a non-sensitive error and no record content. A failed action retries without duplicating the review event. Those states are where trust is won or lost, and they're cheapest to design now. Reporting, when it arrives, needs its own permission and evidence review rather than riding along on table access.

## 5. Automated compliance reporting, carefully bounded

Automated reporting is the request most likely to be misread, so the boundary comes first. A report is operational evidence for an administrator. It is not a certification, not a HIPAA determination, and not a clinical decision. Five controls keep it honest: a named scope and bounded period, a visible source and denominator for every metric, exceptions instead of silence when data is stale or missing, a human who marks it reviewed, and retention that actually deletes exports and caches. The lifecycle is draft, reviewed, superseded, all logged and tenant-isolated. We also wrote fifteen acceptance cases covering authorization across sites, stale events, rate limits, failed export, deletion, AI assistance, and idempotent retry. Suggested mappings and incomplete data show up as exceptions. They're never counted as compliant.

## 6. Clinic IT risk checklist

The risk checklist is for the clinic's IT team, not for us. It asks ten questions across three groups. On data: what fields are processed, can we use keys and titles instead of full page bodies, where does data actually sit, and what do the contracts say. On access: are scopes least-privilege, can any user see another site's records, and what gets logged and when is it deleted. On assurance: are notification recipients verified, does any content leave the approved boundary, and can the clinic detect and contain an incident. Each row needs evidence, a named owner, and a gate decision. This is a decision aid, not legal advice and not a compliance guarantee.

## 7. Pilot go/no-go gates

A pilot needs evidence, not optimism, so there are six gates. Named scope: a non-production project or space, named users, a timeboxed charter. Least-privilege review against documented need. Isolation tests, including negative tests proving one site can't read another's records. Failure and retry tests, because duplicated events and partial writes are the realistic failure. A rollback and deletion plan, so access can be revoked and data removed on request. And named owners across clinic IT, privacy or security, the application owner, and clinical operations. The decision is go, conditional go, or no-go. A conditional go records open risks, compensating controls, owners, and dates, then re-checks before expanding.

## 8. What was validated

What we actually checked: the Vite production build passes with the new modal and the reporting documentation. Desktop and mobile captures confirm the layout stacks and the modal stays usable. Row selection, mark reviewed, modal open and close, and escape all behave as expected. The three-recipient preview reports that no email was sent and calls no provider. That's concept evidence, not production acceptance. The next step is replacing local state with authorized Forge resolvers, then running the risk checklist before any pilot. And one thing that shouldn't change: keep the human-review boundary visible in the interface even after automation arrives. The tool should surface evidence and let a person decide.
