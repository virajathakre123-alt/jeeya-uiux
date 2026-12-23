const nodemailer = require('nodemailer');

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const requestsByIp = new Map();

function sendJson(res, status, payload) {
  return res.status(status).setHeader('Cache-Control', 'no-store').json(payload);
}

function allowRequest(ip, now = Date.now()) {
  const active = (requestsByIp.get(ip) || []).filter((timestamp) => now - timestamp < WINDOW_MS);
  if (active.length >= MAX_REQUESTS_PER_WINDOW) {
    requestsByIp.set(ip, active);
    return false;
  }
  active.push(now);
  requestsByIp.set(ip, active);
  return true;
}

module.exports = async function contact(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { success: false, message: 'Method not allowed.' });
  }

  let body = req.body;
  try {
    if (typeof body === 'string') body = JSON.parse(body);
    if (!body || typeof body !== 'object' || Array.isArray(body) || Buffer.byteLength(JSON.stringify(body), 'utf8') > 10000) {
      return sendJson(res, 413, { success: false, message: 'Invalid request.' });
    }
  } catch {
    return sendJson(res, 400, { success: false, message: 'Invalid request.' });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const company = typeof body.company === 'string' ? body.company.trim() : '';
  if (company || !name || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 5000) {
    return sendJson(res, 400, { success: false, message: 'Please check your contact details and try again.' });
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  const ip = (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0].trim() : '') || 'unknown';
  if (!allowRequest(ip)) return sendJson(res, 429, { success: false, message: 'Please try again later.' });

  const user = process.env.GMAIL_USER;
  const password = process.env.GMAIL_APP_PASSWORD;
  const recipient = process.env.CONTACT_EMAIL;
  if (!user || !password || !recipient) {
    return sendJson(res, 503, { success: false, message: 'Contact email is temporarily unavailable.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass: password },
    });
    await transporter.sendMail({
      from: user,
      to: recipient,
      replyTo: email,
      subject: 'New Portfolio Enquiry — Jeeya',
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });
    return sendJson(res, 200, { success: true, ok: true });
  } catch {
    return sendJson(res, 502, { success: false, message: 'Message delivery failed. Please try again.' });
  }
};
