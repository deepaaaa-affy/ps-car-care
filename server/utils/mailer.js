const nodemailer = require('nodemailer');

// Two ways to send email:
// 1. BREVO_API_KEY (recommended on Render's free plan, which blocks SMTP ports 25/465/587).
//    Brevo sends over normal HTTPS. Free: 300 emails a day. MAIL_FROM must be a sender you verified in Brevo.
// 2. SMTP_HOST etc. (works locally and on paid hosting).
// With neither, nothing is sent (the admin panel shows invite links; login codes are printed in the server log in development).
const BREVO = process.env.BREVO_API_KEY;
const smtp = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

const FROM = process.env.MAIL_FROM || process.env.SMTP_USER;
exports.mailConfigured = !!(BREVO || smtp);

async function send({ to, subject, text }) {
  if (BREVO) {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': BREVO, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { email: FROM, name: 'PS Car Care' }, to: [{ email: to }], subject, textContent: text }),
    });
    if (!res.ok) throw new Error('Brevo error ' + res.status + ': ' + (await res.text()).slice(0, 200));
    return true;
  }
  if (smtp) {
    await smtp.sendMail({ from: FROM, to, subject, text });
    return true;
  }
  return false;
}

// Sends a new staff member their set-password link. Returns true if an email was sent.
exports.sendInvite = (to, name, inviteUrl) =>
  send({
    to,
    subject: 'You have been added to PS Car Care admin',
    text:
      `Hi ${name},\n\nYou have been added as a staff admin at PS Car Care.\n\n` +
      `Open the link below to choose your password. It works once and expires in 48 hours.\n\n${inviteUrl}\n\n` +
      `Then log in on the normal website login page with ${to} and your new password.\n`,
  });

// Sends a customer their one-time login code. Returns true if an email was sent.
exports.sendLoginCode = (to, code) =>
  send({
    to,
    subject: `${code} is your PS Car Care login code`,
    text:
      `Your PS Car Care login code is:\n\n    ${code}\n\n` +
      `It works once and expires in 10 minutes.\n\n` +
      `If you didn't ask for this, you can ignore this email.\n`,
  });
