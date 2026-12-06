import { getDomainMeta } from './domains';

function esc(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Opens a crisp, branded Kolab Engineer Proposal / Quote sheet ready to Save as PDF.
 */
export function openBrandedQuotePdf(lead) {
  if (!lead) return;
  const domainMeta = getDomainMeta(lead.domain);
  const quoteNo = `KLB-Q-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const today = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Proposal ${esc(quoteNo)} — ${esc(lead.clientName)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #f8fafc; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(15,23,42,0.06); }
    .header { background: linear-gradient(135deg, #042B5E 0%, #1d4ed8 100%); color: #fff; padding: 30px 36px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .brand { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
    .brand span { color: #fb923c; }
    .tagline { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.85; margin-top: 4px; }
    .meta { text-align: right; font-size: 12px; line-height: 1.6; }
    .body { padding: 30px 36px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; }
    .label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 6px; }
    .val { font-size: 14px; font-weight: 700; color: #0f172a; }
    .sub { font-size: 12px; color: #475569; margin-top: 2px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #042B5E; margin: 22px 0 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
    p { font-size: 13.5px; line-height: 1.7; color: #334155; white-space: pre-line; margin: 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    th { text-align: left; background: #f1f5f9; padding: 9px 12px; font-size: 11px; text-transform: uppercase; color: #475569; }
    td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b; }
    .terms { margin-top: 22px; background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 14px 16px; font-size: 12px; color: #0c4a6e; line-height: 1.65; }
    .footer { border-top: 1px solid #e2e8f0; padding: 18px 36px; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
    .actions { max-width: 820px; margin: 0 auto 16px; display: flex; justify-content: flex-end; gap: 10px; }
    .btn { background: #042B5E; color: #fff; border: 0; border-radius: 10px; padding: 10px 18px; font-weight: 700; font-size: 13px; cursor: pointer; }
    @media print {
      body { background: #fff; padding: 0; }
      .actions { display: none; }
      .sheet { box-shadow: none; border: 0; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">KOLAB <span>ENGINEER</span></div>
        <div class="tagline">Innovation for the nation</div>
      </div>
      <div class="meta">
        <div><strong>Project Proposal &amp; Estimate</strong></div>
        <div>Ref: ${esc(quoteNo)}</div>
        <div>Date: ${esc(today)}</div>
      </div>
    </div>

    <div class="body">
      <div class="grid">
        <div class="box">
          <div class="label">Prepared For</div>
          <div class="val">${esc(lead.clientName)}</div>
          <div class="sub">${esc(lead.clientEmail)}</div>
          ${lead.clientPhone ? `<div class="sub">${esc(lead.clientPhone)}</div>` : ''}
        </div>
        <div class="box">
          <div class="label">Project Summary</div>
          <div class="val">${esc(lead.projectTitle)}</div>
          <div class="sub">Discipline: ${esc(domainMeta.label)}</div>
          <div class="sub">Est. Budget: <strong>${esc(lead.budgetRange || 'To be finalized after scope call')}</strong> · Timeline: ${esc(lead.timeline || 'Flexible')}</div>
        </div>
      </div>

      <h2>Scope &amp; Requirements</h2>
      <p>${esc(lead.description)}</p>

      <h2>Proposed Delivery Milestones</h2>
      <table>
        <thead>
          <tr><th>Phase</th><th>Deliverable</th><th>Share</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>01. Discovery</strong></td><td>Technical architecture, scope lock &amp; clickable prototype / schematic</td><td>30% Kickoff</td></tr>
          <tr><td><strong>02. Core Build</strong></td><td>Working application, SEO implementation, or PCB/firmware staging build</td><td>40% Milestone</td></tr>
          <tr><td><strong>03. QA &amp; Handover</strong></td><td>Testing, deployment, documentation &amp; 100% source/Gerber handover</td><td>30% Delivery</td></tr>
        </tbody>
      </table>

      <div class="terms">
        <strong>Client Guarantees:</strong> 100% ownership of source code, PCB Gerbers, BOMs, and analytics accounts upon final handover. Strict confidentiality &amp; mutual NDA available on request. Live milestone tracking included via <em>kolabengineer.com/track</em>.
      </div>
    </div>

    <div class="footer">
      <span><strong>Kolab Engineer</strong> · Web, SEO &amp; Electronics Studio</span>
      <span>Call / WhatsApp: +91 70017 98477</span>
    </div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=920,height=760');
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}
