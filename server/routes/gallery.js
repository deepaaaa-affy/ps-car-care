// Public: the before/after pairs shown on the Gallery section.
const router = require('express').Router();
const GalleryItem = require('../models/GalleryItem');

router.get('/', async (req, res) => {
  const items = await GalleryItem.find().select('title before.url after.url createdAt').sort('-createdAt').limit(50);
  res.json(items);
});

module.exports = router;
