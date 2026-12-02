export function sampleEmail(name) {
  return `${name.toLowerCase().replace(' ', '.')}@sampleclinic.test`;
}

export function getRecipients(procedure, stakeholders = []) {
  return stakeholders.length > 0
    ? stakeholders
    : [{ name: procedure.owner, role: 'Procedure owner', email: sampleEmail(procedure.owner) }];
}

export function getDispatchScenarios(recipients) {
  const failedRecipient = recipients[1]?.name ?? recipients[0]?.name ?? 'one stakeholder';
  const queuedRecipientCount = Math.max(recipients.length - 1, 0);

  return {
    success: {
      label: `Preview queued for all ${recipients.length} stakeholders. No email was sent.`,
      className: 'dispatch-success',
    },
    partial: {
      label: `Partial preview: ${queuedRecipientCount} of ${recipients.length} stakeholders queued. ${failedRecipient} could not be reached. No email was sent.`,
      className: 'dispatch-warning',
    },
    blocked: {
      label: 'Dispatch blocked: recipient verification is required. No email was sent.',
      className: 'dispatch-error',
    },
  };
}
