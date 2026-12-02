# AuditTrail Clinic implementation handoff

This document describes the complete React code structure and plain-CSS styling system used by the AuditTrail Clinic concept demo. The implementation is intentionally client-side: all procedure records, review actions, and email-preview interactions use local React state and made-up sample data.

## Project structure

```text
/
├── index.html
├── package.json
├── app.config.ts
├── public/
│   ├── audittrail-mark.svg
│   └── manus-routes.json
├── forge/
│   └── manifest.yml
├── src/
│   ├── main.jsx
│   ├── styles.css
│   └── components/
│       └── EmailNotificationPreviewModal.jsx
├── docs/
│   ├── FORGE_MANIFEST_TEMPLATE.md
│   ├── IMPLEMENTATION_GUIDE.md
│   ├── MOCK_USER_STORY_LINK_DETECTION.md
│   ├── PRIVACY_DATA_RESIDENCY_OVERVIEW.md
│   └── TEST_PLAN_JIRA_CONFLUENCE_FLAGGING.md
└── TODO.md
```

### Runtime files

- `index.html` is the Vite document shell. It owns the page title, description, viewport metadata, and `#root` mount point.
- `src/main.jsx` contains the React app, local sample data, reusable icon components, section components, and interaction state.
- `src/components/EmailNotificationPreviewModal.jsx` is a prop-driven, accessible modal that renders the selected procedure's simulated owner email and calls back to the local alert simulation.
- `src/styles.css` contains all typography, tokens, layout, component styling, responsive breakpoints, and interaction states. There is no CSS-in-JS layer.
- `public/manus-routes.json` declares the single `/` route for the managed preview.
- `forge/manifest.yml` is a deployment-oriented Atlassian Forge manifest template, separate from the concept site's Vite runtime.
- `app.config.ts` points the managed project metadata to the AuditTrail Clinic mark.

## React code structure

`src/main.jsx` is organized in this order so the file remains easy to split into modules later:

1. **Sample data** — `proceduresSeed` contains four made-up procedures. Each record has `id`, `title`, `area`, `owner`, `status`, `updated`, `change`, `changeTitle`, `changed`, and `evidence` fields.
2. **Icon primitives** — `ArrowUpRight`, `Chevron`, `CheckIcon`, `FlagIcon`, `LinkIcon`, and `MailIcon` are inline SVG components. They inherit `currentColor`, so they are controlled by CSS rather than hard-coded per use.
3. **Reusable UI primitives** — `StatusBadge` renders `Up to date` or `Needs review`; `WorkflowStep` renders one numbered step in the workflow.
4. **`App` state and handlers** — state is intentionally small:
   - `procedures` stores the current local review queue.
   - `selectedId` controls the selected table row and the detail card.
   - `notice` displays local review-action feedback.
   - `emailNotice` displays local simulated-email feedback.
   - `isEmailPreviewOpen` controls the reusable notification preview modal.
   - `notificationStakeholders` supplies three fictional recipients: the procedure owner, a quality lead, and an operations reviewer.
   - `selected` derives the active procedure from `procedures` and `selectedId`.
5. **Page sections** — header, hero, signal band, problem framing, workflow, interactive demo, owner notification, planned features, closing callout, and footer.
6. **Mount** — `createRoot(document.getElementById('root')).render(<App />)` mounts the app without a router or backend.

### Interaction contracts

- `scrollToWorkflow()` uses `scrollIntoView()` for the hero CTA.
- Clicking a procedure row updates `selectedId` and refreshes the linked-change detail panel.
- `updateReview(nextStatus)` updates only the selected procedure in local state, changes its timestamp label, and creates a short `role="status"` message.
- `simulateEmail(scenario)` changes only `emailNotice`; it supports `success`, `partial`, and `blocked` local outcomes and automatically clears the message. Every outcome states that no email was sent.
- The owner email preview reads from `selected`, so choosing a different procedure in the interactive table updates the recipient, ticket, procedure title, change description, and linked date in both the inline preview and modal.
- `EmailNotificationPreviewModal` renders only when open, supports Escape and backdrop/close-button dismissal, focuses its dialog on open, lists simulated recipients, and never calls a mail service.
- `simulateEmail()` reports `Preview queued for {owner} and 2 additional stakeholders. No email was sent.` for the three-recipient concept scenario.
- The modal exposes local test controls for all queued, partial failure, and blocked/verification-required states. Its callback passes the scenario to the host so the page-level status remains consistent.

### Extending the React implementation

If this becomes a real app, keep the sample-data shape as the UI contract and replace only the data and action boundaries:

- Move `proceduresSeed` to a service or query hook.
- Replace `updateReview()` with a mutation that persists the reviewer action.
- Replace `simulateEmail(scenario)` with a server-side notification request only after provider, recipient verification, retry, and audit controls are designed; keep the preview copy and `role="status"` feedback.
- Keep the email preview modal's contract stable: `procedure`, `isOpen`, `onClose`, and `onSimulateAlert`.
- Move inline SVG primitives to `src/components/icons/` only when they are reused across multiple pages.
- Keep the human-review wording in the UI even when automation is added. The app should surface evidence and suggestions, not make clinical decisions.

## CSS styling guidelines

### Design tokens

All visual decisions are centralized in `:root` in `src/styles.css`.

- **Ink:** `--ink` and `--ink-soft` for primary and supporting text.
- **Blue scale:** `--blue-950`, `--blue-900`, `--blue-700`, `--blue-600`, `--blue-100`, and `--blue-50` for the product identity, links, dark demo section, borders, and quiet surfaces.
- **Review states:** `--mint` / `--mint-ink` represent an up-to-date procedure; `--amber` / `--amber-ink` represent a review signal.
- **Lines and depth:** `--line`, `--line-strong`, and `--shadow` create a light clinical-tool feel without relying on heavy decoration.

Use tokens instead of new one-off colors. A new state should add a semantic token pair rather than reusing an unrelated status color.

### Typography

The page uses:

- `Manrope` for brand marks, large headlines, and compact card headings.
- `DM Sans` for body copy, labels, controls, and table content.
- `DM Mono` for uppercase metadata, dates, status labels, and section numbering.

Headlines use a strong negative letter-spacing and compact line-height. Supporting copy stays between roughly `0.67rem` and `1.05rem` so the page remains dense but readable. Use `line-height` between `1.45` and `1.8` for paragraphs and helper text.

### Layout rules

- The shared `.section-wrap` constrains content to `1160px` and uses `calc(100% - 64px)` gutters on wide screens.
- Sections use generous vertical whitespace rather than boxed containers everywhere.
- Prefer two-column editorial layouts for narrative sections and grid layouts for repeated items.
- Use `.section-intro` for a left-aligned title plus a short right-side explanation.
- Use `.detail-card` and `.email-preview` as the two primary surfaced cards. Both use a thin blue-gray border, `10px` radius, and the shared shadow.
- Keep interactive controls at least `41px` high and preserve visible `:focus-visible` outlines.

### Notification-preview styling

The email preview is intentionally recognizable but not a real mail client. Keep these layers distinct:

1. `.email-window-bar` establishes the inbox-like preview frame.
2. `.email-brand-row` identifies the product and shows the simulated unread state.
3. `.email-change-card` is the evidence anchor, using a left blue rule and quiet blue background.
4. `.email-procedure-row` connects the changed ticket back to the flagged procedure.
5. `.email-cta` is visually button-like but only triggers the local simulation feedback.
6. `.email-footnote` keeps the human-review and no-clinical-decisions boundary visible inside the message itself.

Do not style the preview to imply that a real email was sent. Preserve the `Simulated preview only` note, the modal disclaimer, and the local feedback message. The reusable modal is styled with `.modal-backdrop`, `.email-modal`, and `.email-modal-actions`.

### Responsive breakpoints

- At `max-width: 920px`, the hero and notification preview shift to a single column, the workflow becomes a two-column grid, and the table/detail layout stacks.
- At `max-width: 620px`, navigation hides, gutters reduce to `16px`, workflows become a vertical list, table owner columns hide, and the email preview padding and procedure-title width reduce.
- Add a new breakpoint only when content genuinely needs it. Prefer fluid sizing with `clamp()` and `minmax()` first.

### Accessibility rules

- Use semantic landmarks: `header`, `main`, `section`, `aside`, and `footer`.
- Keep icon-only visuals `aria-hidden="true"`; pair every action with visible text.
- Keep table rows as buttons so the selected procedure can be operated with keyboard input.
- Use `aria-live="polite"` on the detail card and `role="status"` on action feedback.
- Preserve text alternatives and do not rely on color alone for review status: each badge includes text plus a dot.
- Do not add claims, testimonials, logos, statistics, or clinical/compliance decisions to the concept demo.

## Local development

```bash
pnpm install
pnpm dev
pnpm build
```

The managed project runs Vite on port `3000`. The project has no backend, database, or email provider configured.

## New handoff artifacts

- `docs/FORGE_UI_KIT_PROCEDURE_REVIEW_SPEC.md` defines the Forge UI Kit table anatomy, data shape, states, events, accessibility, responsive behavior, and permission/error states.
- `docs/CLINIC_IT_FORGE_RISK_ASSESSMENT_CHECKLIST.md` provides a pre-pilot risk review for clinic IT administrators, including a pilot decision record.
- `/home/ubuntu/skills/forge-clinic-review-prototype/SKILL.md` captures the reusable build, documentation, and validation workflow.

The concept site remains client-only. A production implementation must add server-side authorization, tenant isolation, persistence, retention/deletion, event idempotency, notification controls, and any required privacy/security review.
