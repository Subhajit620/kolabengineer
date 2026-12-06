import nodemailer from 'nodemailer';

const DOMAIN_LABELS = {
  it: 'Web & App Development',
  marketing: 'SEO & Digital Marketing',
  electronics: 'Electronics & PCB',
  iot: 'IoT & Embedded',
  robotics: 'Robotics & Control',
  ai: 'AI & Computer Vision',
  cad: 'CAD & Enclosures',
};

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || '';
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  const from = process.env.SMTP_FROM?.trim() || (user ? `Kolab Engineer <${user}>` : '');
  const adminEmail = (process.env.LEAD_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || user || '').trim();
  const webhookUrl = process.env.LEAD_WEBHOOK_URL?.trim() || '';
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

  const isPlaceholder =
    !host ||
    !user ||
    !pass ||
    user.includes('your-email') ||
    pass.includes('your-app-password');

  // Avoid sending to placeholder/default admin@kolabengineer.com when SMTP_USER is a real mailbox
  const effectiveAdminEmail =
    adminEmail.toLowerCase() === 'admin@kolabengineer.com' && user ? user : adminEmail;

  return {
    configured: !isPlaceholder,
    host,
    port,
    secure: port === 465 || process.env.SMTP_SECURE === 'true',
    user,
    pass,
    from,
    adminEmail: effectiveAdminEmail,
    webhookUrl,
    clientUrl,
  };
}

let cachedTransporter = null;
let cachedSignature = '';

function getTransporter(cfg) {
  const sig = `${cfg.host}:${cfg.port}:${cfg.secure}:${cfg.user}:${cfg.pass}`;
  if (cachedTransporter && cachedSignature === sig) return cachedTransporter;

  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });
  cachedSignature = sig;
  return cachedTransporter;
}

export function isEmailNotifierConfigured() {
  return getSmtpConfig().configured;
}

export function getNotifierStatus() {
  const cfg = getSmtpConfig();
  return {
    emailConfigured: cfg.configured,
    webhookConfigured: Boolean(cfg.webhookUrl),
    notifyEmail: cfg.adminEmail || '',
  };
}

function toWhatsAppLink(phone, clientName, projectTitle) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  if (digits.length < 7) return '';
  const text = `Hi ${clientName || ''}, thanks for reaching out to Kolab Engineer about "${projectTitle || 'your project'}". When is a good time to connect?`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function buildAdminAlertHtml(lead, cfg) {
  const serviceLabel = DOMAIN_LABELS[lead.domain] || 'Engineering Project';
  const waLink = toWhatsAppLink(lead.clientPhone, lead.clientName, lead.projectTitle);
  const mailLink = `mailto:${encodeURIComponent(lead.clientEmail)}?subject=${encodeURIComponent(`Re: ${lead.projectTitle} — Kolab Engineer`)}`;
  const crmLink = `${cfg.clientUrl}/admin/dashboard#inquiries`;

  const rows = [
    ['Client Name', lead.clientName],
    ['Email', lead.clientEmail],
    lead.clientPhone ? ['Phone / WhatsApp', lead.clientPhone] : null,
    ['Service', serviceLabel],
    lead.budgetRange ? ['Estimated Budget', lead.budgetRange] : null,
    lead.timeline ? ['Timeline', lead.timeline] : null,
    lead.sourcePage ? ['Source Page', lead.sourcePage] : null,
  ].filter(Boolean);

  const tableRows = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;font-weight:600;width:150px;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:600;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join('');

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f8fafc;padding:24px;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#042B5E 0%,#1d4ed8 100%);padding:22px 26px;color:#ffffff;">
          <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#fdba74;">New Lead Received · Kolab Engineer</p>
          <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;">${escapeHtml(lead.projectTitle)}</h1>
        </div>
        <div style="padding:22px 26px;">
          <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
            ${tableRows}
          </table>

          <div style="margin-top:18px;padding:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
            <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#64748b;">Project Brief</p>
            <p style="margin:0;font-size:14px;line-height:1.65;color:#1e293b;white-space:pre-line;">${escapeHtml(lead.description)}</p>
          </div>

          <div style="margin-top:22px;">
            <a href="${mailLink}" style="display:inline-block;padding:11px 18px;background:#042B5E;color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;margin-right:8px;margin-bottom:8px;">Reply via Email</a>
            ${
              waLink
                ? `<a href="${waLink}" style="display:inline-block;padding:11px 18px;background:#059669;color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;margin-right:8px;margin-bottom:8px;">Chat on WhatsApp</a>`
                : ''
            }
            <a href="${escapeHtml(crmLink)}" style="display:inline-block;padding:11px 18px;background:#f1f5f9;color:#0f172a;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;margin-bottom:8px;">Open Leads CRM</a>
          </div>
        </div>
      </div>
    </div>`;
}

function buildClientAutoReplyHtml(lead, cfg) {
  const firstName = String(lead.clientName || 'there').trim().split(/\s+/)[0];
  const serviceLabel = DOMAIN_LABELS[lead.domain] || 'your project';

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f8fafc;padding:24px;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#042B5E 0%,#1d4ed8 100%);padding:24px 26px;color:#ffffff;">
          <p style="margin:0;font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;">KOLAB <span style="color:#fb923c;">ENGINEER</span></p>
          <h1 style="margin:8px 0 0;font-size:21px;line-height:1.3;">Thanks, ${escapeHtml(firstName)} — we received your request!</h1>
        </div>
        <div style="padding:24px 26px;color:#334155;font-size:14px;line-height:1.65;">
          <p style="margin:0 0 14px;">
            Thank you for connecting with <strong>Kolab Engineer</strong> regarding <strong>${escapeHtml(lead.projectTitle)}</strong> (${escapeHtml(serviceLabel)}).
          </p>
          <p style="margin:0 0 16px;">
            An engineer from our team is reviewing your brief directly — no automated sales scripts or middlemen.
          </p>

          <div style="padding:16px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;margin-bottom:18px;">
            <p style="margin:0 0 8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#0369a1;">What happens next</p>
            <ol style="margin:0;padding-left:18px;color:#0f172a;font-size:13px;line-height:1.7;">
              <li><strong>Within 24 hours:</strong> We review your goals and technical requirements.</li>
              <li><strong>Clear plan &amp; estimate:</strong> We reply directly to this email${lead.clientPhone ? ' (or reach out on WhatsApp)' : ''} with scope, timeline, and honest pricing.</li>
              <li><strong>Zero obligation:</strong> Have sketches, links, or specs? Simply reply directly to this email to share them.</li>
            </ol>
          </div>

          <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
            <p style="margin:0 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;">Your Submitted Summary</p>
            <p style="margin:0;font-size:13px;color:#334155;white-space:pre-line;">${escapeHtml(lead.description)}</p>
          </div>

          <p style="margin:20px 0 0;font-size:13px;color:#64748b;">
            Warm regards,<br/>
            <strong style="color:#042B5E;">Kolab Engineer Team</strong> · Innovation for the nation<br/>
            <a href="${escapeHtml(cfg.clientUrl)}" style="color:#2563eb;text-decoration:none;">${escapeHtml(cfg.clientUrl)}</a>
          </p>
        </div>
      </div>
    </div>`;
}

async function dispatchWebhook(lead, cfg) {
  if (!cfg.webhookUrl) return { sent: false };
  try {
    const serviceLabel = DOMAIN_LABELS[lead.domain] || lead.domain || 'Project';
    const summaryText = `New Lead on Kolab Engineer\n• Name: ${lead.clientName}\n• Email: ${lead.clientEmail}${lead.clientPhone ? `\n• Phone/WA: ${lead.clientPhone}` : ''}\n• Service: ${serviceLabel}${lead.budgetRange ? `\n• Budget: ${lead.budgetRange}` : ''}\n• Source: ${lead.sourcePage || '/contact'}\n• Brief: ${lead.description}`;
    const res = await fetch(cfg.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: summaryText,
        content: summaryText,
        lead: {
          name: lead.clientName,
          email: lead.clientEmail,
          phone: lead.clientPhone || '',
          service: serviceLabel,
          title: lead.projectTitle,
          budget: lead.budgetRange || '',
          timeline: lead.timeline || '',
          sourcePage: lead.sourcePage || '/contact',
          description: lead.description,
        },
      }),
    });
    return { sent: res.ok };
  } catch (err) {
    console.warn('[LeadNotifier] Webhook failed:', err.message);
    return { sent: false, error: err.message };
  }
}

/**
 * Fires instant admin lead notification email, client confirmation auto-reply,
 * and optional webhook asynchronously without blocking HTTP responses.
 */
export async function sendLeadNotifications(lead) {
  const cfg = getSmtpConfig();
  const result = { adminEmailSent: false, clientAutoReplySent: false, webhookSent: false };

  // 1. Optional Webhook (Discord / Slack / Make / Zapier)
  if (cfg.webhookUrl) {
    const wh = await dispatchWebhook(lead, cfg);
    result.webhookSent = wh.sent;
  }

  // 2. SMTP Emails (Admin Alert + Client Auto-Reply)
  if (!cfg.configured) {
    console.log(
      `[LeadNotifier] New lead saved from ${lead.clientName} <${lead.clientEmail}>. Configure SMTP_HOST/SMTP_USER/SMTP_PASS in server/.env to enable instant email alerts & client auto-reply.`
    );
    return result;
  }

  try {
    const transporter = getTransporter(cfg);
    const serviceLabel = DOMAIN_LABELS[lead.domain] || 'Project';

    const jobs = [];

    if (cfg.adminEmail) {
      jobs.push(
        transporter
          .sendMail({
            from: cfg.from,
            to: cfg.adminEmail,
            replyTo: lead.clientEmail,
            subject: `[New Lead] ${lead.clientName} — ${lead.projectTitle}`,
            text: `New lead on Kolab Engineer\n\nName: ${lead.clientName}\nEmail: ${lead.clientEmail}\nPhone/WhatsApp: ${lead.clientPhone || 'Not provided'}\nService: ${serviceLabel}\nBudget: ${lead.budgetRange || 'Not specified'}\nTimeline: ${lead.timeline || 'Flexible'}\nSource: ${lead.sourcePage || '/contact'}\n\nBrief:\n${lead.description}\n\nOpen CRM: ${cfg.clientUrl}/admin/dashboard#inquiries`,
            html: buildAdminAlertHtml(lead, cfg),
          })
          .then(() => {
            result.adminEmailSent = true;
          })
          .catch((err) => {
            console.warn('[LeadNotifier] Admin alert email failed:', err.message);
          })
      );
    }

    if (lead.clientEmail) {
      jobs.push(
        transporter
          .sendMail({
            from: cfg.from,
            to: lead.clientEmail,
            replyTo: cfg.adminEmail || cfg.user,
            subject: `We received your request — Kolab Engineer`,
            text: `Hi ${lead.clientName},\n\nThanks for connecting with Kolab Engineer regarding "${lead.projectTitle}".\n\nAn engineer from our team is reviewing your brief and will reply within 24 hours with a clear plan and estimate.\n\nHave extra files or links? Just reply directly to this email.\n\n— Kolab Engineer Team\n${cfg.clientUrl}`,
            html: buildClientAutoReplyHtml(lead, cfg),
          })
          .then(() => {
            result.clientAutoReplySent = true;
          })
          .catch((err) => {
            console.warn('[LeadNotifier] Client auto-reply failed:', err.message);
          })
      );
    }

    await Promise.all(jobs);
    if (result.adminEmailSent || result.clientAutoReplySent) {
      console.log(
        `[LeadNotifier] Dispatched emails for ${lead.clientEmail} (adminAlert=${result.adminEmailSent}, clientReply=${result.clientAutoReplySent})`
      );
    }
  } catch (err) {
    console.warn('[LeadNotifier] Email transport error:', err.message);
  }

  return result;
}

/**
 * Admin-triggered test email to verify SMTP credentials directly from the dashboard.
 */
export async function sendTestLeadNotification(overrideEmail = '') {
  const cfg = getSmtpConfig();
  if (!cfg.configured) {
    return {
      ok: false,
      message: 'SMTP is not configured yet. Add SMTP_HOST, SMTP_USER, and SMTP_PASS in server/.env and restart the server.',
    };
  }

  const recipient = (overrideEmail || cfg.adminEmail || cfg.user).trim();
  const transporter = getTransporter(cfg);

  const sampleLead = {
    clientName: 'Test Lead (SMTP Check)',
    clientEmail: recipient,
    clientPhone: '+91 70017 98477',
    projectTitle: 'Instant Lead Alert Test',
    domain: 'it',
    budgetRange: '$1,500 – $5,000',
    timeline: 'Within 1 month',
    sourcePage: '/admin/dashboard',
    description:
      'Your Kolab Engineer instant lead notifications and client auto-reply emails are configured and working properly!',
  };

  await transporter.sendMail({
    from: cfg.from,
    to: recipient,
    subject: '[Test] Kolab Engineer Lead Alerts Are Active',
    text: 'Success! Your Kolab Engineer SMTP settings are working. New leads will now trigger instant admin alerts and client auto-reply confirmations.',
    html: buildAdminAlertHtml(sampleLead, cfg),
  });

  return {
    ok: true,
    recipient,
    message: `Test alert sent to ${recipient}`,
  };
}
