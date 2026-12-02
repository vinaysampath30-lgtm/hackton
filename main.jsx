import { useState } from 'react';
import './styles.css';
import EmailNotificationPreviewModal from './components/EmailNotificationPreviewModal';

const proceduresSeed = [
  {
    id: 'specimen',
    title: 'Specimen intake handoff',
    area: 'Lab operations',
    owner: 'Maya Chen',
    status: 'current',
    updated: 'Reviewed 2 days ago',
    change: 'Jira change LAB-184',
    changeTitle: 'New barcode scanner flow for intake carts',
    changed: 'Completed 06 Nov 2026',
    evidence: '4 linked notes · 1 checklist',
  },
  {
    id: 'results',
    title: 'Result notification workflow',
    area: 'Clinical support',
    owner: 'Owen Patel',
    status: 'needs-review',
    updated: 'Flagged today',
    change: 'Jira change CLIN-72',
    changeTitle: 'Routing rule added for urgent result alerts',
    changed: 'Completed 18 Nov 2026',
    evidence: '2 linked notes · 1 comment',
  },
  {
    id: 'cold-chain',
    title: 'Cold-chain exception log',
    area: 'Quality desk',
    owner: 'Lena Ortiz',
    status: 'current',
    updated: 'Reviewed 5 days ago',
    change: 'Jira change OPS-39',
    changeTitle: 'Exception form now includes a handoff timestamp',
    changed: 'Completed 14 Nov 2026',
    evidence: '3 linked notes',
  },
  {
    id: 'calibration',
    title: 'Analyzer calibration check',
    area: 'Equipment',
    owner: 'Noah Williams',
    status: 'needs-review',
    updated: 'Flagged yesterday',
    change: 'Jira change EQP-116',
    changeTitle: 'Calibration cadence changed for analyzer group B',
    changed: 'Completed 17 Nov 2026',
    evidence: '5 linked notes · 2 comments',
  },
];

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 12 12 4M5 4h7v7" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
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

function LinkIcon() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M7.2 10.8 10.8 7.2M6 13l-1 .9a2.7 2.7 0 0 1-3.8-3.8l2.6-2.6a2.7 2.7 0 0 1 3.8 0M12 5l1-.9a2.7 2.7 0 0 1 3.8 3.8l-2.6 2.6a2.7 2.7 0 0 1-3.8 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <rect x="2.2" y="3.4" width="13.6" height="11.2" rx="2" fill="none" stroke="currentColor" strokeWidth="1.45" />
      <path d="m3.2 5 5.2 4.1a1 1 0 0 0 1.2 0L14.8 5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.45" />
    </svg>
  );
}

function StatusBadge({ status }) {
  const isCurrent = status === 'current';
  return (
    <span className={`status-badge ${isCurrent ? 'status-current' : 'status-review'}`}>
      <span className="status-dot" aria-hidden="true" />
      {isCurrent ? 'Up to date' : 'Needs review'}
    </span>
  );
}

function WorkflowStep({ number, icon, title, copy, last }) {
  return (
    <div className="workflow-step">
      <div className="step-rail">
        <div className="step-number">{number}</div>
        {!last && <div className="step-line" aria-hidden="true" />}
      </div>
      <div className="step-copy">
        <div className="step-icon">{icon}</div>
        <h3>{title}</h3>
        <p>{copy}</p>
      </div>
    </div>
  );
}

function App() {
  const [procedures, setProcedures] = useState(proceduresSeed);
  const [selectedId, setSelectedId] = useState('results');
  const [notice, setNotice] = useState('');
  const [emailNotice, setEmailNotice] = useState('');
  const [isEmailPreviewOpen, setIsEmailPreviewOpen] = useState(false);
  const selected = procedures.find((procedure) => procedure.id === selectedId) ?? procedures[0];
  const notificationStakeholders = [
    { name: selected.owner, role: 'Procedure owner', email: `${selected.owner.toLowerCase().replace(' ', '.')}@sampleclinic.test` },
    { name: 'Priya Shah', role: 'Quality lead', email: 'priya.shah@sampleclinic.test' },
    { name: 'Marcus Lee', role: 'Operations reviewer', email: 'marcus.lee@sampleclinic.test' },
  ];

  const scrollToWorkflow = () => {
    document.getElementById('workflow')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateReview = (nextStatus) => {
    setProcedures((current) => current.map((procedure) => (
      procedure.id === selected.id
        ? {
          ...procedure,
          status: nextStatus,
          updated: nextStatus === 'current' ? 'Reviewed just now' : 'Marked for update just now',
        }
        : procedure
    )));
    setNotice(nextStatus === 'current' ? 'Review recorded locally.' : 'Procedure marked for an update locally.');
    window.setTimeout(() => setNotice(''), 3200);
  };

  const simulateEmail = (scenario = 'success') => {
    const messages = {
      success: `Preview queued for ${selected.owner} and 2 additional stakeholders. No email was sent.`,
      partial: `Partial preview: ${selected.owner} and 1 additional stakeholder queued; Priya Shah could not be reached. No email was sent.`,
      blocked: 'Dispatch blocked: recipient verification is required. No email was sent.',
    };
    setEmailNotice(messages[scenario] ?? messages.success);
    window.setTimeout(() => setEmailNotice(''), 3600);
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="AuditTrail Clinic home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>AuditTrail <strong>Clinic</strong></span>
        </a>
        <nav className="top-nav" aria-label="Primary navigation">
          <a href="#workflow">How it works</a>
          <a href="#demo">Interactive demo</a>
          <a href="#notifications">Owner email</a>
          <a href="#features">Planned features</a>
        </nav>
        <span className="concept-pill">Concept demo</span>
      </header>

      <main id="top">
        <section className="hero section-wrap">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> A calmer way to spot review work</div>
            <p className="hero-tagline">Spot outdated procedures before the audit does</p>
            <h1>Procedure pages should keep pace with <em>change.</em></h1>
            <p className="hero-lede">AuditTrail Clinic connects completed Jira changes with the Confluence procedures they may affect, so a person can decide what needs a closer look.</p>
            <div className="hero-actions">
              <button className="button button-primary" type="button" onClick={scrollToWorkflow}>See how it works <ArrowUpRight /></button>
              <a className="text-link" href="#demo">Explore the demo <Chevron /></a>
            </div>
            <p className="quiet-note"><span className="mini-check"><CheckIcon /></span> Built to support human review, not replace it.</p>
          </div>

          <div className="hero-visual" aria-label="Illustration of a flagged procedure review">
            <div className="visual-glow" />
            <div className="visual-window">
              <div className="window-bar"><span className="window-title"><span className="window-dot" /> review queue</span><span className="window-date">18 Nov 2026</span></div>
              <div className="visual-body">
                <div className="visual-label">PROCEDURE SIGNAL</div>
                <div className="visual-procedure"><span className="procedure-icon"><FlagIcon /></span><span><strong>Result notification workflow</strong><small>Clinical support · Owen Patel</small></span></div>
                <div className="visual-divider" />
                <div className="visual-change"><span className="change-line" /><span><small>LINKED CHANGE</small><strong>CLIN-72 · Routing rule added</strong></span></div>
                <div className="visual-footer"><span className="status-badge status-review"><span className="status-dot" /> Needs review</span><span className="visual-arrow"><ArrowUpRight /></span></div>
              </div>
            </div>
            <div className="visual-tag tag-top"><span className="tag-spark">✦</span> Evidence connected</div>
            <div className="visual-tag tag-bottom">Human decision <span className="tag-check"><CheckIcon /></span></div>
          </div>
        </section>

        <section className="signal-band" aria-label="Concept demo note">
          <div className="section-wrap signal-inner">
            <span className="signal-label">The gap it helps surface</span>
            <p>Work changes in one place. The procedure page that explains the work can quietly stay the same.</p>
            <span className="signal-arrow">↓</span>
          </div>
        </section>

        <section className="section-wrap problem-section">
          <div className="section-kicker">01 — The problem</div>
          <div className="problem-grid">
            <h2>Small changes can leave a <span>big question:</span> does the procedure still match?</h2>
            <div className="problem-copy"><p>When a workflow, routing rule, or equipment step changes in Jira, the related guidance may not be part of the same handoff.</p><p>AuditTrail Clinic is a concept for making that possible follow-up visible without pretending the answer is automatic.</p></div>
          </div>
        </section>

        <section className="section-wrap workflow-section" id="workflow">
          <div className="section-intro">
            <div><div className="section-kicker">02 — How it works</div><h2>From change signal<br /><span>to human review.</span></h2></div>
            <p>One focused trail from a completed change to the person who can confirm what should happen next.</p>
          </div>
          <div className="workflow-list">
            <WorkflowStep number="01" icon={<CheckIcon />} title="Jira change completed" copy="A linked change moves to done — a new rule, handoff, or step has landed." />
            <WorkflowStep number="02" icon={<FlagIcon />} title="Procedure flagged" copy="A related procedure is surfaced for a closer look, not silently rewritten." />
            <WorkflowStep number="03" icon={<LinkIcon />} title="Evidence shown" copy="The change, procedure, and supporting links sit together in one review view." />
            <WorkflowStep number="04" icon={<CheckIcon />} title="Person records a review" copy="A reviewer chooses the next step: it is current, or it needs an update." last />
          </div>
        </section>

        <section className="demo-section" id="demo">
          <div className="section-wrap">
            <div className="section-intro demo-intro">
              <div><div className="section-kicker">03 — Interactive demo</div><h2>A short list of <span>review signals.</span></h2></div>
              <p>Made-up sample procedures show the shape of the experience. Select a row to view the linked change.</p>
            </div>
            <div className="demo-layout">
              <div className="table-card">
                <div className="table-toolbar"><div><strong>Procedure review queue</strong><span>4 sample procedures</span></div><span className="toolbar-badge"><span className="status-dot" /> 2 need attention</span></div>
                <div className="procedure-table" role="table" aria-label="Sample procedures">
                  <div className="table-head" role="row"><span role="columnheader">Procedure</span><span role="columnheader">Owner</span><span role="columnheader">Status</span><span className="head-spacer" /></div>
                  {procedures.map((procedure) => (
                    <button className={`procedure-row ${selectedId === procedure.id ? 'is-selected' : ''}`} type="button" key={procedure.id} onClick={() => { setSelectedId(procedure.id); setNotice(''); }} role="row" aria-pressed={selectedId === procedure.id}>
                      <span className="procedure-name" role="cell"><span className={`row-icon ${procedure.status === 'current' ? 'row-icon-current' : 'row-icon-review'}`}>{procedure.status === 'current' ? <CheckIcon /> : <FlagIcon />}</span><span><strong>{procedure.title}</strong><small>{procedure.area} · {procedure.updated}</small></span></span>
                      <span className="procedure-owner" role="cell">{procedure.owner}</span>
                      <span role="cell"><StatusBadge status={procedure.status} /></span>
                      <span className="row-chevron" aria-hidden="true"><Chevron /></span>
                    </button>
                  ))}
                </div>
                <div className="table-note"><span className="info-mark">i</span> Sample data only. No clinical or compliance decision is made here.</div>
              </div>

              <aside className="detail-card" aria-live="polite">
                <div className="detail-heading"><span className="detail-kicker">Selected procedure</span><StatusBadge status={selected.status} /></div>
                <h3>{selected.title}</h3>
                <p className="detail-meta">{selected.area} <span>•</span> Owner: {selected.owner}</p>
                <div className="detail-block"><span className="detail-label">Linked change</span><a href="#demo" onClick={(event) => event.preventDefault()}><span className="link-icon"><LinkIcon /></span><span><strong>{selected.change}</strong><small>{selected.changeTitle}</small></span><ArrowUpRight /></a><p className="detail-date">{selected.changed}</p></div>
                <div className="detail-block evidence-block"><span className="detail-label">Evidence available</span><div className="evidence-row"><span className="evidence-avatars"><span>MC</span><span>OP</span><span>+</span></span><span>{selected.evidence}</span></div></div>
                <div className="detail-actions"><button type="button" className="button button-primary button-full" onClick={() => updateReview('current')}><CheckIcon /> Mark reviewed</button><button type="button" className="button button-secondary button-full" onClick={() => updateReview('needs-review')}><FlagIcon /> Needs update</button></div>
                {notice && <div className="action-notice" role="status"><CheckIcon /> {notice}</div>}
              </aside>
            </div>
          </div>
        </section>

        <section className="section-wrap notification-section" id="notifications">
          <div className="notification-layout">
            <div className="notification-copy">
              <div className="section-kicker">04 — Owner notification</div>
              <h2>A useful nudge, <span>with the trail attached.</span></h2>
              <p>When a linked Jira ticket changes, the planned experience can give a procedure owner enough context to decide whether to review the page.</p>
              <div className="notification-note"><span className="notification-note-icon"><MailIcon /></span><span><strong>Simulated preview only</strong><small>This concept does not send email or connect to a mail service.</small></span></div>
              <div className="notification-actions">
                <button className="button button-primary" type="button" onClick={simulateEmail}><MailIcon /> Simulate alert</button>
                <button className="button button-secondary" type="button" onClick={() => setIsEmailPreviewOpen(true)} aria-haspopup="dialog">Open preview</button>
              </div>
              {emailNotice && <div className="email-notice" role="status"><CheckIcon /> {emailNotice}</div>}
            </div>

            <div className="email-preview" aria-label="Simulated email notification preview">
              <div className="email-window-bar"><span className="email-window-label"><span className="email-status-dot" /> owner inbox · preview</span><span className="email-window-date">just now</span></div>
              <div className="email-content">
                <div className="email-brand-row"><span className="email-brand-mark"><span /><span /><span /></span><span>AuditTrail <strong>Clinic</strong></span><span className="email-unread">UNREAD</span></div>
                <div className="email-subject-row"><span className="email-avatar">{selected.owner.split(' ').map((part) => part[0]).join('')}</span><span><strong>Review requested: {selected.title}</strong><small>to {selected.owner.toLowerCase().replace(' ', '.')}@sampleclinic.test</small></span></div>
                <div className="email-rule" />
                <p className="email-greeting">Hi {selected.owner.split(' ')[0]},</p>
                <p className="email-body">A linked Jira ticket changed, and this procedure may be worth a quick look.</p>
                <div className="email-change-card"><span className="email-change-label">LINKED CHANGE</span><strong>{selected.change}</strong><span>{selected.changeTitle}</span><small>{selected.changed}</small></div>
                <div className="email-procedure-row"><span className="email-procedure-icon"><FlagIcon /></span><span><small>PROCEDURE</small><strong>{selected.title}</strong></span><span className="email-review-pill">Needs review</span></div>
                <button className="email-cta" type="button" onClick={() => setIsEmailPreviewOpen(true)} aria-haspopup="dialog">Open full preview <ArrowUpRight /></button>
                <p className="email-footnote">AuditTrail Clinic supports human review. It does not make clinical decisions.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section-wrap features-section" id="features">
          <div className="section-intro features-intro"><div><div className="section-kicker">05 — Planned features</div><h2>Useful context, without <span>extra noise.</span></h2></div><p>The planned shape stays focused: show the trail, summarize the change, keep the decision with a person.</p></div>
          <div className="feature-grid">
            <article className="feature-card"><div className="feature-number">01</div><div className="feature-icon feature-icon-link"><LinkIcon /></div><h3>Evidence links</h3><p>Bring the change, related notes, and procedure context into the same review moment.</p><a href="#demo" className="feature-link">See evidence <ArrowUpRight /></a></article>
            <article className="feature-card feature-card-featured"><div className="feature-number">02</div><div className="feature-icon feature-icon-spark">✦</div><h3>AI change summaries</h3><p>Offer a plain-language starting point for what moved, while leaving the interpretation to a reviewer.</p><a href="#demo" className="feature-link">Preview the flow <ArrowUpRight /></a></article>
            <article className="feature-card"><div className="feature-number">03</div><div className="feature-icon feature-icon-history"><span /><span /><span /></div><h3>Review history</h3><p>Keep a readable record of what was checked, when it was checked, and what happened next.</p><a href="#demo" className="feature-link">View the record <ArrowUpRight /></a></article>
          </div>
        </section>

        <section className="closing-section">
          <div className="section-wrap closing-inner"><div className="closing-mark"><span /><span /><span /></div><p>Clarity for the next review.<br /><strong>Room for human judgment.</strong></p><a className="button button-light" href="#top">Back to top <ArrowUpRight /></a></div>
        </section>
      </main>

      <footer className="site-footer"><div className="section-wrap footer-inner"><div className="footer-brand"><a className="brand" href="#top"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>AuditTrail <strong>Clinic</strong></span></a><span className="footer-concept">Concept demo</span></div><p>Supports human review and does not make clinical decisions.</p><span className="footer-year">Made-up sample data · 2026</span></div></footer>
      <EmailNotificationPreviewModal
        procedure={selected}
        stakeholders={notificationStakeholders}
        isOpen={isEmailPreviewOpen}
        onClose={() => setIsEmailPreviewOpen(false)}
        onSimulateAlert={simulateEmail}
      />
    </div>
  );
}

export default App;

import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')).render(<App />);
