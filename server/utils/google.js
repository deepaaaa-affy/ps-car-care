// Checks a "Sign in with Google" ID token (a JWT signed by Google) without any extra npm package.
// Google's public keys are downloaded and cached; the signature, audience, issuer and expiry are all checked.
const crypto = require('crypto');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
let cache = { keys: null, until: 0 };

exports.configured = !!CLIENT_ID;
exports.clientId = CLIENT_ID || null;

async function googleKeys() {
  if (cache.keys && Date.now() < cache.until) return cache.keys;
  const res = await fetch(CERTS_URL);
  if (!res.ok) throw new Error('Could not load Google keys');
  const { keys } = await res.json();
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') || '')?.[1]) || 3600;
  cache = { keys, until: Date.now() + maxAge * 1000 };
  return keys;
}

const b64json = (s) => JSON.parse(Buffer.from(s, 'base64url').toString('utf8'));

// Returns the token's claims ({ sub, email, email_verified, name, ... }) or throws.
exports.verifyIdToken = async (token) => {
  if (!CLIENT_ID) throw new Error('Google sign-in is not set up');
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('Bad token');
  const [h, p, sig] = parts;
  const header = b64json(h);
  if (header.alg !== 'RS256') throw new Error('Bad token');

  let jwk = (await googleKeys()).find((k) => k.kid === header.kid);
  if (!jwk) {
    cache.until = 0; // Google rotated its keys: fetch them again once
    jwk = (await googleKeys()).find((k) => k.kid === header.kid);
  }
  if (!jwk) throw new Error('Bad token');

  const key = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const ok = crypto.verify('RSA-SHA256', Buffer.from(`${h}.${p}`), key, Buffer.from(sig, 'base64url'));
  if (!ok) throw new Error('Bad token');

  const c = b64json(p);
  const now = Math.floor(Date.now() / 1000);
  if (c.aud !== CLIENT_ID) throw new Error('Bad token');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(c.iss)) throw new Error('Bad token');
  if (!c.exp || c.exp < now - 60) throw new Error('Token expired');
  return c;
};
