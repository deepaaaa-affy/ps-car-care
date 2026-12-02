// Gallery photos are stored on Cloudinary, because Render's free disk is wiped on every restart.
// Uses Cloudinary's upload API directly (signed requests), so no extra npm package is needed.
const crypto = require('crypto');

const CLOUD = process.env.CLOUDINARY_CLOUD_NAME;
const KEY = process.env.CLOUDINARY_API_KEY;
const SECRET = process.env.CLOUDINARY_API_SECRET;
const FOLDER = 'ps-car-care/gallery';

exports.configured = !!(CLOUD && KEY && SECRET);

// Cloudinary signature: parameters sorted by name, joined as a=1&b=2, then the API secret, SHA-1.
function sign(params) {
  const str = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(str + SECRET).digest('hex');
}
exports.sign = sign;

async function call(action, body) {
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/${action}`, { method: 'POST', body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error?.message || 'Photo service error'), { status: 502 });
  return data;
}

// Uploads one image (a multer memory file). Returns { url, publicId }.
exports.uploadImage = async (file) => {
  const params = { folder: FOLDER, timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  form.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname || 'photo');
  form.append('api_key', KEY);
  form.append('timestamp', params.timestamp);
  form.append('folder', FOLDER);
  form.append('signature', sign(params));
  const data = await call('upload', form);
  // Serve a resized, auto-format/quality version so the gallery loads fast on phones.
  const url = data.secure_url.replace('/upload/', '/upload/f_auto,q_auto,c_limit,w_1400/');
  return { url, publicId: data.public_id };
};

// Deletes an image. Failures are ignored: a leftover file on Cloudinary does no harm.
exports.deleteImage = async (publicId) => {
  if (!publicId) return;
  const params = { public_id: publicId, timestamp: Math.floor(Date.now() / 1000) };
  const form = new FormData();
  form.append('public_id', publicId);
  form.append('api_key', KEY);
  form.append('timestamp', params.timestamp);
  form.append('signature', sign(params));
  await call('destroy', form).catch(() => {});
};
