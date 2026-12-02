import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getDispatchScenarios, getRecipients, sampleEmail } from '../src/components/notificationSimulation.js';

const procedure = { owner: 'Owen Patel' };

// No optional stakeholder list should still produce one valid procedure-owner recipient.
test('falls back to the procedure owner when stakeholders are omitted', () => {
  const recipients = getRecipients(procedure);
  assert.equal(recipients.length, 1);
  assert.deepEqual(recipients[0], {
    name: 'Owen Patel',
    role: 'Procedure owner',
    email: 'owen.patel@sampleclinic.test',
  });
});

test('treats an explicit empty stakeholder array like an omitted list', () => {
  const recipients = getRecipients(procedure, []);
  assert.equal(recipients.length, 1);
  assert.equal(recipients[0].name, 'Owen Patel');
});

test('counts one supplied stakeholder without creating a negative partial count', () => {
  const recipients = getRecipients(procedure, [{ name: 'Maya Chen', role: 'Owner', email: 'maya@example.test' }]);
  const scenarios = getDispatchScenarios(recipients);
  assert.match(scenarios.success.label, /all 1 stakeholders/);
  assert.match(scenarios.partial.label, /0 of 1 stakeholders queued/);
  assert.match(scenarios.partial.label, /Maya Chen could not be reached/);
});

test('counts two supplied stakeholders and identifies the second recipient as failed', () => {
  const recipients = getRecipients(procedure, [
    { name: 'Maya Chen', role: 'Owner', email: 'maya@example.test' },
    { name: 'Priya Shah', role: 'Quality lead', email: 'priya@example.test' },
  ]);
  const scenarios = getDispatchScenarios(recipients);
  assert.match(scenarios.success.label, /all 2 stakeholders/);
  assert.match(scenarios.partial.label, /1 of 2 stakeholders queued/);
  assert.match(scenarios.partial.label, /Priya Shah could not be reached/);
});

test('scales success and partial counts for a larger stakeholder list', () => {
  const recipients = Array.from({ length: 25 }, (_, index) => ({
    name: `Reviewer ${index + 1}`,
    role: 'Reviewer',
    email: `reviewer-${index + 1}@example.test`,
  }));
  const scenarios = getDispatchScenarios(recipients);
  assert.match(scenarios.success.label, /all 25 stakeholders/);
  assert.match(scenarios.partial.label, /24 of 25 stakeholders queued/);
  assert.match(scenarios.partial.label, /Reviewer 2 could not be reached/);
});

test('keeps the blocked state independent of recipient count', () => {
  const scenarios = getDispatchScenarios([{ name: 'Only reviewer' }]);
  assert.equal(scenarios.blocked.label, 'Dispatch blocked: recipient verification is required. No email was sent.');
  assert.equal(scenarios.blocked.className, 'dispatch-error');
});

test('preserves the existing fictional email convention for names with one space', () => {
  assert.equal(sampleEmail('Marcus Lee'), 'marcus.lee@sampleclinic.test');
});
