// Google rating and reviews for the Reviews section.
// Works in three levels, depending on what is set in .env:
//   nothing set           -> only a "find us on Google" link (Google search for the shop)
//   GOOGLE_PLACE_ID        -> direct "Write a review" and "Read all reviews" links
//   + GOOGLE_PLACES_API_KEY -> also the live star rating, review count and up to 5 latest reviews
// The live data is fetched from Google at most once every 6 hours, to stay inside Google's free monthly usage.
const router = require('express').Router();

const PLACE_ID = process.env.GOOGLE_PLACE_ID || '';
const KEY = process.env.GOOGLE_PLACES_API_KEY || '';
const SEARCH = 'https://www.google.com/search?q=' + encodeURIComponent('PS Car Care Albury reviews');
const CACHE_MS = 6 * 60 * 60 * 1000;

const links = {
  // GOOGLE_REVIEW_URL: the owner's own "Ask for reviews" link from Google Business Profile, if you have it (most reliable)
  write:
    process.env.GOOGLE_REVIEW_URL ||
    (PLACE_ID ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(PLACE_ID)}` : SEARCH),
  read: PLACE_ID
    ? `https://www.google.com/maps/search/?api=1&query=PS%20Car%20Care&query_place_id=${encodeURIComponent(PLACE_ID)}`
    : SEARCH,
};

let cache = { data: null, until: 0 };

async function fromGoogle() {
  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(PLACE_ID)}`, {
    headers: {
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri',
    },
  });
  if (!res.ok) throw new Error('Google Places error ' + res.status);
  const p = await res.json();
  return {
    rating: p.rating ?? null,
    count: p.userRatingCount ?? 0,
    mapsUri: p.googleMapsUri || null,
    reviews: (p.reviews || []).slice(0, 5).map((r) => ({
      rating: r.rating,
      text: r.text?.text || r.originalText?.text || '',
      when: r.relativePublishTimeDescription || '',
      author: r.authorAttribution?.displayName || 'Google user',
      authorUri: r.authorAttribution?.uri || null,
      photo: r.authorAttribution?.photoUri || null,
    })),
  };
}

router.get('/', async (req, res) => {
  const base = { links, live: false, rating: null, count: 0, reviews: [] };
  if (!PLACE_ID || !KEY) return res.json(base);

  if (Date.now() > cache.until) {
    try {
      cache = { data: await fromGoogle(), until: Date.now() + CACHE_MS };
    } catch (e) {
      console.error('Reviews:', e.message);
      // Keep showing the last good data if there is any, and wait 15 minutes before asking Google again
      // (also when nothing has loaded yet, so a broken key doesn't call Google on every page view).
      cache.until = Date.now() + 15 * 60 * 1000;
    }
  }
  const d = cache.data;
  if (!d) return res.json(base);
  res.json({
    ...base,
    live: true,
    rating: d.rating,
    count: d.count,
    reviews: d.reviews,
    links: { ...links, read: d.mapsUri || links.read },
  });
});

module.exports = router;
