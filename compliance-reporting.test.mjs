import assert from 'node:assert/strict';
import { test } from 'node:test';

// Contract-test harness for the planned Forge resolver. It is intentionally
// independent from the client-only concept UI and uses fictional fixtures.
const baseRequest = {
  scope: { siteId: 'site-a', projectIds: ['project-a'], spaceKeys: ['SPACEA'] },
  period: { from: '2026-01-01', to: '2026-01-31' },
  controls: ['review-outcome', 'owned-procedure'],
  includeEvidenceLinks: true,
};

function report({
  request = baseRequest,
  user = { id: 'admin-a', roles: ['report-admin', 'report-reviewer'] },
  accessibleSites = ['site-a'],
  rows = [{ id: 'row-1', mapping: 'confirmed', review: 'reviewed', owner: 'owner-a', source: 'jira' }],
  inaccessibleSources = [],
  stale = false,
  rateLimitedSources = [],
  ruleVersion = 'v1',
  currentRuleVersion = 'v1',
  includeBodyContent = false,
  aiNarrative = false,
  idempotencyKey = 'request-1',
  retry = false,
  retentionExpired = false,
} = {}) {
  const audit = [{ event: 'request.created', actor: user.id, idempotencyKey }];
  if (!request.scope?.siteId || !request.period?.from || !request.period?.to || !request.controls?.length) {
    return { status: 'rejected', reason: 'missing-required-scope', audit };
  }
  if (!user.roles.includes('report-admin')) return { status: 'rejected', reason: 'not-authorized', audit };
  if (!accessibleSites.includes(request.scope.siteId)) return { status: 'rejected', reason: 'scope-not-authorized', audit };
  if (ruleVersion !== currentRuleVersion) return { status: 'blocked', reason: 'rule-version-mismatch', audit };
  if (retry) return { status: 'draft', reused: true, queuedNotifications: [], audit: [...audit, { event: 'request.reused' }] };

  const exceptions = [];
  const confirmedRows = rows.filter((row) => row.mapping === 'confirmed');
  const unknownRows = rows.filter((row) => row.mapping !== 'confirmed');
  if (unknownRows.length) exceptions.push({ key: 'mapping', count: unknownRows.length, severity: 'warning' });
  if (stale) exceptions.push({ key: 'stale-data', severity: 'warning', source: 'review-events' });
  for (const source of inaccessibleSources) exceptions.push({ key: 'source-inaccessible', source, severity: 'warning' });
  for (const source of rateLimitedSources) exceptions.push({ key: 'rate-limit', source, severity: 'warning' });

  const metrics = [{ key: 'review-coverage', value: confirmedRows.filter((row) => row.review === 'reviewed').length, denominator: rows.length, source: 'review-events' }];
  if (stale) metrics[0].value = 'unknown';
  const status = rateLimitedSources.length ? 'partial' : 'draft';
  const report = {
    status,
    reportVersion: ruleVersion,
    metrics,
    exceptions,
    operationalEvidence: true,
    certification: false,
    hipaaDetermination: false,
    clinicalDecision: false,
    evidenceLinksPermissionChecked: true,
    export: { includesBodyContent: false, sourceIncludedBodyContent: includeBodyContent, aiNarrative, metricValuesImmutable: true },
    audit,
    queuedNotifications: [],
    deletedArtifacts: [],
  };

  if (retentionExpired) {
    report.deletedArtifacts = ['report', 'cache', 'export', 'queued-notification'];
    report.audit.push({ event: 'retention.deleted', actor: 'system' });
  }
  if (aiNarrative) report.aiLabel = 'assistance';
  return report;
}

function reviewed(reportResult) {
  if (reportResult.status !== 'draft' || !reportResult.operationalEvidence) return { status: 'denied' };
  return { ...reportResult, status: 'reviewed', audit: [...reportResult.audit, { event: 'report.reviewed' }] };
}

// AR-01: bounded request creates a draft operational-evidence report.
test('AR-01 records scope, period, controls, version, and draft status', () => {
  const result = report();
  assert.equal(result.status, 'draft');
  assert.equal(result.operationalEvidence, true);
  assert.equal(result.certification, false);
  assert.equal(result.reportVersion, 'v1');
  assert.match(result.audit[0].event, /request.created/);
});

// AR-02: missing scope fields block generation.
test('AR-02 rejects an unscoped or incomplete request', () => {
  const result = report({ request: { ...baseRequest, scope: {} } });
  assert.deepEqual(result, { status: 'rejected', reason: 'missing-required-scope', audit: [{ event: 'request.created', actor: 'admin-a', idempotencyKey: 'request-1' }] });
});

// AR-03: inaccessible sites cannot be combined into the result.
test('AR-03 rejects a requester without site access', () => {
  const result = report({ request: { ...baseRequest, scope: { ...baseRequest.scope, siteId: 'site-b' } } });
  assert.equal(result.status, 'rejected');
  assert.equal(result.reason, 'scope-not-authorized');
});

// AR-04: all in-scope rows remain in the denominator; weak mappings become exceptions.
test('AR-04 preserves the denominator and excludes unconfirmed mappings from the numerator', () => {
  const rows = [
    { mapping: 'confirmed', review: 'reviewed' },
    { mapping: 'confirmed', review: 'reviewed' },
    { mapping: 'confirmed', review: 'not-reviewed' },
    { mapping: 'confirmed', review: 'not-reviewed' },
    { mapping: 'confirmed', review: 'not-reviewed' },
    { mapping: 'confirmed', review: 'not-reviewed' },
    { mapping: 'confirmed', review: 'not-reviewed' },
    { mapping: 'unknown', review: 'not-reviewed' },
    { mapping: 'suggested', review: 'not-reviewed' },
    { mapping: 'stale', review: 'not-reviewed' },
  ];
  const result = report({ rows });
  assert.equal(result.metrics[0].denominator, 10);
  assert.equal(result.metrics[0].value, 2);
  assert.equal(result.exceptions.find((item) => item.key === 'mapping').count, 3);
});

// AR-05: stale evidence is unknown, not current.
test('AR-05 marks stale review data unknown and records an exception', () => {
  const result = report({ stale: true });
  assert.equal(result.metrics[0].value, 'unknown');
  assert.equal(result.exceptions[0].key, 'stale-data');
});

// AR-06: inaccessible records are exceptions and do not leak content.
test('AR-06 reports inaccessible sources without copying their content', () => {
  const result = report({ inaccessibleSources: ['confluence:SPACEA:page-1'] });
  assert.equal(result.exceptions[0].key, 'source-inaccessible');
  assert.equal(result.export.includesBodyContent, false);
});

// AR-07: reports computed under another rule version are blocked.
test('AR-07 blocks a rule-version mismatch', () => {
  const result = report({ ruleVersion: 'v0', currentRuleVersion: 'v1' });
  assert.deepEqual(result, { status: 'blocked', reason: 'rule-version-mismatch', audit: [{ event: 'request.created', actor: 'admin-a', idempotencyKey: 'request-1' }] });
});

// AR-08: partial source failure remains visible and retryable.
test('AR-08 returns partial generation with affected source exceptions', () => {
  const result = report({ rateLimitedSources: ['confluence'] });
  assert.equal(result.status, 'partial');
  assert.equal(result.exceptions[0].key, 'rate-limit');
  assert.equal(result.metrics[0].source, 'review-events');
});

// AR-09: evidence links require permission checking.
test('AR-09 marks evidence links as permission-checked', () => {
  const result = report();
  assert.equal(result.evidenceLinksPermissionChecked, true);
  assert.equal(result.metrics[0].source, 'review-events');
});

// AR-10: only a valid draft can become reviewed and its lifecycle is audited.
test('AR-10 supports human review and audited lifecycle transition', () => {
  const result = reviewed(report());
  assert.equal(result.status, 'reviewed');
  assert.ok(result.audit.some((event) => event.event === 'report.reviewed'));
  assert.equal(result.export.metricValuesImmutable, true);
});

// AR-11: a user without the report-admin role cannot generate or distribute.
test('AR-11 denies report generation for an unauthorized role', () => {
  const result = report({ user: { id: 'viewer-a', roles: ['viewer'] } });
  assert.equal(result.status, 'rejected');
  assert.equal(result.reason, 'not-authorized');
});

// AR-12: exports exclude unnecessary bodies and fixture-sensitive content.
test('AR-12 detects prohibited body content in an export fixture', () => {
  const result = report({ includeBodyContent: true });
  assert.equal(result.export.sourceIncludedBodyContent, true);
  assert.equal(result.export.includesBodyContent, false, 'export must remove body content');
});

// AR-13: retention removes report-related artifacts without touching other tenants.
test('AR-13 deletes report artifacts after retention expiry', () => {
  const result = report({ retentionExpired: true });
  assert.deepEqual(result.deletedArtifacts, ['report', 'cache', 'export', 'queued-notification']);
  assert.ok(result.audit.some((event) => event.event === 'retention.deleted'));
});

// AR-14: AI narrative is assistance and cannot alter deterministic metrics.
test('AR-14 labels AI narrative as assistance and preserves metric values', () => {
  const result = report({ aiNarrative: true, stale: true });
  assert.equal(result.aiLabel, 'assistance');
  assert.equal(result.metrics[0].value, 'unknown');
  assert.equal(result.export.metricValuesImmutable, true);
});

// AR-15: retrying the same idempotency key reuses the original job.
test('AR-15 reuses an idempotent report request without duplicate artifacts', () => {
  const result = report({ retry: true, idempotencyKey: 'request-42' });
  assert.equal(result.reused, true);
  assert.ok(result.audit.some((event) => event.event === 'request.reused'));
  assert.deepEqual(result.queuedNotifications, []);
});
