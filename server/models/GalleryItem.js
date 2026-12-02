const mongoose = require('mongoose');

const photo = { url: { type: String, required: true }, publicId: String };

// One before/after pair shown on the public Gallery.
module.exports = mongoose.model(
  'GalleryItem',
  new mongoose.Schema(
    {
      title: { type: String, trim: true, maxlength: 80, default: '' },
      before: photo,
      after: photo,
      uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);
