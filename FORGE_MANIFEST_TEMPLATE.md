# AuditTrail Clinic Forge manifest template

The deployable starting point is [`forge/manifest.yml`](../forge/manifest.yml). It is a concept template, not a production-ready Forge app. Before deployment, replace the placeholder `app.id`, add the referenced `src/index` handlers, bundle a `static/audittrail-ui` resource with `mark.svg`, and validate the file with the Forge CLI.

## What the template declares

The template has three product surfaces:

- A Jira issue-update trigger using `avi:jira:updated:issue`. The handler is expected to identify affected procedure mappings and create or refresh an idempotent review signal.
- A Jira issue panel where a reviewer can open the linked procedure trail.
- A Confluence content-byline item that gives a procedure page a review entry point.

The declared scopes are intentionally narrow for the concept: Jira work-item reads, Confluence content reads, and app storage for mappings and review history. The current website only simulates email, so the manifest does not declare an email provider or pretend that notifications are already deliverable.

The resource uses Custom UI conventions. The React website in `src/` is the concept reference; a real Forge bundle would need its own build output at `static/audittrail-ui` and a Forge-compatible resolver or bridge integration.

## Handler contract to implement later

`src/index.onJiraIssueUpdated(event, context)` should:

1. Read the Jira issue key and changed fields from the event.
2. Resolve procedure mappings without assuming every Jira issue has a linked Confluence page.
3. Create or update one review signal per issue/procedure pair, using a stable idempotency key.
4. Record the change summary and evidence references needed by the UI.
5. Queue a notification intent for the procedure owner only after the signal is stored.
6. Avoid editing Confluence procedure content automatically.

`src/index.handler` should serve the Jira issue panel and Confluence byline entry point. It should return only the data needed by the selected UI surface and should preserve the human-review boundary shown in the concept demo.

## Deployment notes

The template intentionally leaves real deployment work visible. A production implementation still needs the Forge CLI project scaffold, resolver code, a linked-procedure mapping strategy, data retention decisions, notification delivery, and tests for retries and duplicate events. Run the Forge validator after replacing the placeholder values; the template should not be treated as a guarantee that the concept can be deployed without those files.

## References

[1]: https://developer.atlassian.com/platform/forge/manifest-reference/ "Forge manifest reference"
[2]: https://developer.atlassian.com/platform/forge/manifest-reference/permissions/ "Forge permissions reference"
[3]: https://developer.atlassian.com/platform/forge/events-reference/product_events/ "Forge product events reference"
[4]: https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-issue-panel/ "Forge Jira issue panel module"
[5]: https://developer.atlassian.com/platform/forge/manifest-reference/modules/confluence-content-byline-item/ "Forge Confluence content byline item module"
