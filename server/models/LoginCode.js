const mongoose = require('mongoose');

// One-time email login codes for customers. Only a hash of the code is stored.
// MongoDB deletes each code automatically when it expires (TTL index on expiresAt).
const schema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('LoginCode', schema);
