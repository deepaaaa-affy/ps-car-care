// One login for everyone. The user's role (from the database) decides what they can open.
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { setSessionCookie, clearSessionCookie } = require('../utils/tokens');
const { attemptLogin, publicUser, validPassword, EMAIL, clean } = require('../utils/auth');
const { sha256 } = require('../utils/crypto');
const crypto = require('crypto');
const LoginCode = require('../models/LoginCode');
const google = require('../utils/google');
const { sendLoginCode, mailConfigured } = require('../utils/mailer');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts, try again later' },
});

router.post('/signup', limiter, async (req, res) => {
  const name = clean(req.body.name, 80);
  const email = String(req.body.email || '').toLowerCase().trim();
  const { password } = req.body;
  if (!name || !EMAIL.test(email)) return res.status(400).json({ message: 'Enter your name and a valid email' });
  if (!validPassword(password, 8)) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  if (await User.exists({ email })) return res.status(409).json({ message: 'That email is already registered' });
  // Role is always "customer" here, whatever the request body says.
  const user = await User.create({ name, email, role: 'customer', passwordHash: await bcrypt.hash(password, 12) });
  setSessionCookie(res, user);
  res.status(201).json({ user: publicUser(user) });
});

router.post('/login', limiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password required' });
  }
  const user = await attemptLogin(email, password);
  if (user === 'locked') return res.status(429).json({ message: 'Too many attempts, try again in 15 minutes' });
  if (!user) return res.status(401).json({ message: 'Invalid email or password' });
  setSessionCookie(res, user);
  res.json({ user: publicUser(user) });
});

// Invited staff choose their password here. The link token works once and expires after 48 hours.
router.post('/accept-invite', limiter, async (req, res) => {
  const { token, password } = req.body || {};
  if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) {
    return res.status(400).json({ message: 'This invite link is invalid or has expired. Ask an admin for a new one.' });
  }
  if (!validPassword(password, 10)) return res.status(400).json({ message: 'Password must be at least 10 characters' });
  const user = await User.findOne({
    inviteTokenHash: sha256(token),
    inviteExpires: { $gt: new Date() },
    role: 'admin',
    active: true,
  });
  if (!user) return res.status(400).json({ message: 'This invite link is invalid or has expired. Ask an admin for a new one.' });
  user.passwordHash = await bcrypt.hash(password, 12);
  user.inviteTokenHash = undefined;
  user.inviteExpires = undefined;
  user.failedLogins = 0;
  user.lockUntil = undefined;
  await user.save();
  res.json({ ok: true, email: user.email });
});

/* ---------- what the login box should offer ---------- */
router.get('/options', (req, res) => {
  res.json({
    googleClientId: google.clientId,
    // In development codes are printed in the server terminal, so the option still works without email set up.
    emailCode: mailConfigured || process.env.NODE_ENV !== 'production',
  });
});

/* ---------- customers: one-time code by email ---------- */
const CODE_MINUTES = 10;
const CODE_TRIES = 5;
const codeHash = (email, code) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET).update(`${email}:${code}`).digest('hex');
const STAFF_MSG = 'Staff accounts log in with email and password.';

router.post('/code/request', limiter, async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  if (!EMAIL.test(email)) return res.status(400).json({ message: 'Enter a valid email' });

  const user = await User.findOne({ email });
  if (user?.role === 'admin') return res.status(403).json({ message: STAFF_MSG });
  if (user && !user.active) return res.status(403).json({ message: 'This account is turned off. Please contact the shop.' });

  const recent = await LoginCode.findOne({ email, createdAt: { $gt: new Date(Date.now() - 60 * 1000) } });
  if (recent) return res.status(429).json({ message: 'A code was just sent. Wait a minute before asking for another.' });

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  await LoginCode.deleteMany({ email });
  await LoginCode.create({ email, codeHash: codeHash(email, code), expiresAt: new Date(Date.now() + CODE_MINUTES * 60 * 1000) });

  let sent = false;
  try {
    sent = await sendLoginCode(email, code);
  } catch (e) {
    console.error('Login code email failed:', e.message);
    await LoginCode.deleteMany({ email });
    return res.status(502).json({ message: "We couldn't send the email. Try again, or log in with a password." });
  }
  if (!sent) {
    if (process.env.NODE_ENV === 'production') {
      await LoginCode.deleteMany({ email });
      return res.status(503).json({ message: 'Email codes are not set up yet. Please use another way to log in.' });
    }
    console.log(`[dev] Login code for ${email}: ${code}`);
  }
  res.json({ ok: true, newAccount: !user });
});

router.post('/code/verify', limiter, async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const code = String(req.body?.code || '').replace(/\s/g, '');
  const wrong = () => res.status(400).json({ message: 'That code is wrong or has expired. Ask for a new one.' });
  if (!EMAIL.test(email) || !/^\d{6}$/.test(code)) return wrong();

  const entry = await LoginCode.findOne({ email, expiresAt: { $gt: new Date() } });
  if (!entry) return wrong();
  const a = Buffer.from(entry.codeHash, 'hex');
  const b = Buffer.from(codeHash(email, code), 'hex');
  if (!crypto.timingSafeEqual(a, b)) {
    entry.attempts += 1;
    if (entry.attempts >= CODE_TRIES) await entry.deleteOne(); // too many guesses: the code stops working
    else await entry.save();
    return wrong();
  }
  await entry.deleteOne(); // a code works only once

  let user = await User.findOne({ email });
  if (user?.role === 'admin') return res.status(403).json({ message: STAFF_MSG });
  if (user && !user.active) return res.status(403).json({ message: 'This account is turned off. Please contact the shop.' });
  const created = !user;
  if (!user) {
    const name = clean(req.body.name, 80) || email.split('@')[0];
    user = await User.create({ name, email, role: 'customer' });
  }
  user.lastLoginAt = new Date();
  user.failedLogins = 0;
  user.lockUntil = undefined;
  await user.save();
  setSessionCookie(res, user);
  res.status(created ? 201 : 200).json({ user: publicUser(user), created });
});

/* ---------- customers: Sign in / sign up with Google ---------- */
router.post('/google', limiter, async (req, res) => {
  if (!google.configured) return res.status(503).json({ message: 'Google sign-in is not set up yet' });
  let c;
  try {
    c = await google.verifyIdToken(req.body?.credential);
  } catch {
    return res.status(401).json({ message: 'Google sign-in failed. Please try again.' });
  }
  if (!c.email || c.email_verified !== true) {
    return res.status(401).json({ message: 'Your Google email is not verified.' });
  }
  const email = c.email.toLowerCase();

  let user = (await User.findOne({ googleId: c.sub })) || (await User.findOne({ email }));
  if (user?.role === 'admin') return res.status(403).json({ message: STAFF_MSG });
  if (user && !user.active) return res.status(403).json({ message: 'This account is turned off. Please contact the shop.' });
  const created = !user;
  if (!user) {
    user = new User({ name: clean(c.name, 80) || email.split('@')[0], email, role: 'customer', googleId: c.sub });
  } else if (!user.googleId) {
    user.googleId = c.sub; // existing customer (same verified email) now also uses Google
  }
  user.lastLoginAt = new Date();
  user.failedLogins = 0;
  user.lockUntil = undefined;
  await user.save();
  setSessionCookie(res, user);
  res.status(created ? 201 : 200).json({ user: publicUser(user), created });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

module.exports = router;
