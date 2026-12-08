import nodemailer from 'nodemailer';

/**
 * Contact-form email service (Vercel serverless function: POST /api/contact).
 *
 * SMTP settings for the Candrix Gmail sender are set below. The one secret, the Gmail
 * App Password, is NOT stored in code: add SMTP_PASS in the hosting platform's
 * environment variables (Vercel: Project → Settings → Environment Variables).
 * Any of the other values can also be overridden there if they ever change.
 */
const SMTP = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: (process.env.SMTP_SECURE || 'false') === 'true', // false = STARTTLS on 587
  user: process.env.SMTP_USER || 'cxndy.mee@gmail.com',
  pass: process.env.SMTP_PASS, // Gmail App Password: set on the hosting platform only
  from: process.env.SMTP_FROM || 'cxndy.mee@gmail.com',
};

// Who receives the enquiries.
const TO = (process.env.CONTACT_TO || 'subashinioffcl@gmail.com,marirajoffcl@gmail.com')
  .split(',').map((s) => s.trim()).filter(Boolean);

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clip = (s, n) => String(s ?? '').trim().slice(0, n);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let transporter;
const getTransporter = () =>
  (transporter ||= nodemailer.createTransport({
    host: SMTP.host,
    port: SMTP.port,
    secure: SMTP.secure,
    auth: { user: SMTP.user, pass: SMTP.pass },
  }));

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  if (!SMTP.pass) {
    console.error('contact: SMTP_PASS is not set on the hosting platform');
    return res.status(500).json({ ok: false, error: 'Email is not configured yet' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body ||= {};

  // honeypot: real visitors never fill the hidden "website" field
  if (body.website) return res.status(200).json({ ok: true });

  const name = clip(body.name, 120);
  const org = clip(body.org, 160);
  const email = clip(body.email, 200);
  const phone = clip(body.phone, 40);
  const service = clip(body.service, 120);
  const message = clip(body.message, 5000);

  if (!name || !message || !EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, a valid email and a message.' });
  }

  const rows = [['Name', name], ['Organisation', org || '-'], ['Email', email], ['Phone', phone || '-'], ['Service', service || '-']];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}`;
  const html = `
    <div style="font-family:Arial,sans-serif;color:#303C37;max-width:600px">
      <h2 style="margin:0 0 12px;color:#303C37">New enquiry from the Candrix website</h2>
      <table style="border-collapse:collapse;margin-bottom:16px">
        ${rows.map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:#8a6d45">${k}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join('')}
      </table>
      <div style="white-space:pre-wrap;padding:14px;background:#f6f1e8;border-left:3px solid #CBA97C">${esc(message)}</div>
    </div>`;

  try {
    await getTransporter().sendMail({
      from: `"Candrix Website" <${SMTP.from}>`,
      to: TO,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `Enquiry: ${service || 'General'} (${name})`,
      text,
      html,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('contact: send failed', err?.message);
    return res.status(502).json({ ok: false, error: 'Could not send right now' });
  }
}
