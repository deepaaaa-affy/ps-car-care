import { api } from './api';

// Google rating, reviews and review links from the API. Fetched once per page load and shared
// by the Reviews section and the "Rate your visit" button in My bookings.
let req;
export const loadReviews = () =>
  (req ||= api('/reviews').catch(() => {
    req = null;
    const search = 'https://www.google.com/search?q=' + encodeURIComponent('PS Car Care Albury reviews');
    return { live: false, rating: null, count: 0, reviews: [], links: { write: search, read: search } };
  }));
