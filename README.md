<div align="center">

# AuditTrail Clinic: Procedure Review Concept

**A React concept demo showing how a completed Jira change could prompt a human review of a related Confluence procedure.**

![Status](https://img.shields.io/badge/Status-Concept%20demo-orange)
![React](https://img.shields.io/badge/UI-React-61dafb)
![Vite](https://img.shields.io/badge/Build-Vite-646cff)
![Forge](https://img.shields.io/badge/Atlassian%20Forge-Manifest%20template-0052cc)
![Data](https://img.shields.io/badge/Data-Fictional%20only-green)

[Overview](#overview) • [Architecture](#architecture) • [Quick Start](#quick-start) • [Testing](#testing) • [Repository](#repository-layout) • [Docs](#documentation)

</div>

---

## Overview

Work changes, but procedure pages are not always reviewed. This repository explores that problem for clinics and labs.

It contains:

1. **A client-side web demo** with sample procedures, linked changes, local review actions and a simulated owner notification.
2. **Planning material for a Forge app**: a manifest template, specifications, checklists and a test plan.

> **Current limits:** there is no backend, no live Jira or Confluence connection and no email sending. The Forge manifest uses a placeholder app ID and has no handler code yet. This project supports human review and does not make clinical decisions.

## What it demonstrates

| Area | Implementation |
| --- | --- |
| Procedure status | Sample table with *Up to date* and *Needs review* |
| Evidence view | Selecting a procedure shows its linked change |
| Human review | *Mark reviewed* and *Needs update*, held in local React state |
| Owner notification | Simulated preview and modal; no email is sent |
| Dispatch states | All queued, partial failure and blocked |
| Forge planning | Issue-update trigger, Jira issue panel, Confluence byline item |
| Verification | Node's built-in test runner and a timed repeat run |

## Core design numbers

| Item | Value |
| --- | ---: |
| Sample procedures | 4 |
| Simulated stakeholders | 3 |
| Automated tests | 22 |
| Default benchmark runs | 5 |
| Default p95 time budget | 1000 ms |
| Development server port | 3000 |

## Architecture

Solid lines exist today. Dashed lines are planned.

```mermaid
flowchart TD
    U[Reviewer] --> W[React web demo]
    W --> S[Local React state]
    W --> M[Email preview modal]
    M --> H[Notification helpers]
    J[Jira issue update] -.-> T[Forge trigger]
    T -.-> R[Review signal]
    R -.-> P[Jira panel and Confluence byline]
    P -.-> D[Human review]
```

## Quick start

You need Node.js (a version supported by current Vite) and pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
pnpm preview
```

## Testing

| Command | Purpose |
| --- | --- |
| `pnpm test:compliance` | Contract tests for the planned reporting behavior |
| `pnpm test:notification` | Tests for the notification helpers |
| `pnpm test:ci` | Repeats the compliance suite and checks the time budget |

The compliance tests run against a harness defined inside the test file. They do **not** verify a working Forge resolver or establish regulatory compliance.

## Repository layout

```text
.
├── src/            React app, styles and components
├── tests/          Node tests
├── scripts/        Benchmark runner
├── forge/          Forge manifest template
├── docs/           Specifications and checklists
├── public/         Static assets
└── TODO.md         Delivery checklist
```

## Documentation

- [AuditTrail Clinic update deck — presenter script](docs/AUDITTRAIL_CLINIC_PRESENTER_SCRIPT.md)
- [Clinic IT administrator risk-assessment checklist](docs/CLINIC_IT_FORGE_RISK_ASSESSMENT_CHECKLIST.md)
- [EmailNotificationPreviewModal code review](docs/EMAIL_NOTIFICATION_MODAL_CODE_REVIEW.md)
- [AuditTrail Clinic Forge manifest template](docs/FORGE_MANIFEST_TEMPLATE.md)
- [Forge UI Kit specification: procedure review table](docs/FORGE_UI_KIT_PROCEDURE_REVIEW_SPEC.md)
- [AuditTrail Clinic implementation handoff](docs/IMPLEMENTATION_GUIDE.md)
- [Mock user story: Jira-to-Confluence link detection](docs/MOCK_USER_STORY_LINK_DETECTION.md)
- [AuditTrail Clinic privacy and data-residency overview](docs/PRIVACY_DATA_RESIDENCY_OVERVIEW.md)
- [Test plan: Jira change-to-Confluence flagging](docs/TEST_PLAN_JIRA_CONFLUENCE_FLAGGING.md)

## Roadmap

- [ ] Write the Forge resolver and trigger handlers
- [ ] Build the Forge UI resource
- [ ] Link Jira issues to Confluence procedures
- [ ] Save review history in Forge storage
- [ ] Add change summaries with source links
- [ ] Create an installation link and record a working demo
