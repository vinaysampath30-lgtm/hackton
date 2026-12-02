import { useEffect, useRef, useState } from 'react';
import { getDispatchScenarios, getRecipients, sampleEmail } from './notificationSimulation';

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 12 12 4M5 4h7v7" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="m4 9.2 3.2 3.1L14 5.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

function FlagIcon() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M5 15V3.2c2.3-1.2 4.5 1.3 7.8.1v7.3c-3.3 1.2-5.5-1.3-7.8-.1M5 15h-.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

function initials(name) {
  return name.split(' ').map((part) => part[0]).join('');
}

export default function EmailNotificationPreviewModal({ procedure, stakeholders = [], isOpen, onClose, onSimulateAlert }) {
  const panelRef = useRef(null);
  const [dispatchState, setDispatchState] = useState('idle');

  useEffect(() => {
    if (!isOpen) return undefined;
    setDispatchState('idle');
    panelRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !procedure) return null;

  const recipients = getRecipients(procedure, stakeholders);
  const dispatchScenarios = getDispatchScenarios(recipients);

  const simulateDispatch = (scenario) => {
    setDispatchState(scenario);
    onSimulateAlert?.(scenario);
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="email-modal" role="dialog" aria-modal="true" aria-labelledby="email-preview-title" tabIndex="-1" ref={panelRef}>
        <div className="email-modal-header">
          <div>
            <span className="modal-kicker">Simulated owner email</span>
            <h2 id="email-preview-title">Notification preview</h2>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Close email notification preview">×</button>
        </div>
        <p className="modal-disclaimer">Preview only. This concept does not send email or connect to a mail service.</p>
        <div className="recipient-list" aria-label={`Simulated recipients (${recipients.length})`}>
          <div className="recipient-list-heading"><span>Simulated recipients</span><strong>{recipients.length}</strong></div>
          <div className="recipient-list-items">
            {recipients.map((recipient) => (
              <span className="recipient-chip" key={recipient.email || recipient.name}>
                <strong>{recipient.name}</strong><small>{recipient.role}</small>
              </span>
            ))}
          </div>
        </div>
        <div className="email-preview email-preview-modal">
          <div className="email-window-bar"><span className="email-window-label"><span className="email-status-dot" /> owner inbox · preview</span><span className="email-window-date">just now</span></div>
          <div className="email-content">
            <div className="email-brand-row"><span className="email-brand-mark"><span /><span /><span /></span><span>AuditTrail <strong>Clinic</strong></span><span className="email-unread">UNREAD</span></div>
            <div className="email-subject-row"><span className="email-avatar">{initials(procedure.owner)}</span><span><strong>Review requested: {procedure.title}</strong><small>to {sampleEmail(procedure.owner)}</small></span></div>
            <div className="email-rule" />
            <p className="email-greeting">Hi {procedure.owner.split(' ')[0]},</p>
            <p className="email-body">A linked Jira ticket changed, and this procedure may be worth a quick look.</p>
            <div className="email-change-card"><span className="email-change-label">LINKED CHANGE</span><strong>{procedure.change}</strong><span>{procedure.changeTitle}</span><small>{procedure.changed}</small></div>
            <div className="email-procedure-row"><span className="email-procedure-icon"><FlagIcon /></span><span><small>PROCEDURE</small><strong>{procedure.title}</strong></span><span className="email-review-pill">Needs review</span></div>
            <button className="email-cta" type="button" onClick={() => simulateDispatch('success')}>Simulate alert <ArrowUpRight /></button>
            <p className="email-footnote">AuditTrail Clinic supports human review. It does not make clinical decisions.</p>
          </div>
        </div>
        <div className="dispatch-scenarios" aria-label="Local dispatch simulations">
          <span className="dispatch-scenarios-label">Test a local state</span>
          <div className="dispatch-scenario-buttons">
            <button type="button" className="button button-secondary" onClick={() => simulateDispatch('success')}>All queued</button>
            <button type="button" className="button button-secondary" onClick={() => simulateDispatch('partial')}>Partial failure</button>
            <button type="button" className="button button-secondary" onClick={() => simulateDispatch('blocked')}>Blocked</button>
          </div>
        </div>
        {dispatchState !== 'idle' && (
          <div className={`dispatch-notice ${dispatchScenarios[dispatchState].className}`} role="status">
            {dispatchState === 'success' ? <CheckIcon /> : <FlagIcon />}
            <span>{dispatchScenarios[dispatchState].label}</span>
          </div>
        )}
        <div className="email-modal-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>Close preview</button>
          <button className="button button-primary" type="button" onClick={() => simulateDispatch('success')}><CheckIcon /> Simulate alert to {recipients.length} stakeholders</button>
        </div>
      </div>
    </div>
  );
}
