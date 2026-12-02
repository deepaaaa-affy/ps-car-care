// Text for the service details and the FAQ. Edit freely: this file is only words and pictures.
// `scene` picks an illustration from components/Illustration.jsx.
// To show a real photo instead, put the image in client/public/img/ and set photo: '/img/your-photo.jpg'.

// Matched to the services in the database by words in the service name (first match wins).
export const SERVICE_INFO = [
  {
    match: ['ppf', 'protection film'],
    scene: 'ppf',
    intro: 'A clear, self-healing film over the paint that takes stone chips, light scratches and bird droppings so your paint doesn\'t.',
    includes: ['Paint decontamination and prep', 'Precision-cut film for your model', 'Edges wrapped and sealed', 'Final inspection in daylight lighting'],
    bestFor: 'New cars, highway driving and anyone who wants the paint to stay like new.',
    after: 'Avoid high-pressure washing for about a week while the film settles.',
  },
  {
    match: ['tint'],
    scene: 'tint',
    intro: 'Quality film that cuts heat and UV, keeps the cabin cooler and adds privacy, fitted within NSW legal limits.',
    includes: ['Window clean and prep', 'Heat and UV-rejecting film', 'Bubble-free, edge-to-edge fit', 'Tint shade options explained before we start'],
    bestFor: 'Hot Albury summers, kids in the back seat, and protecting your interior from fading.',
    after: 'Keep the windows up for a few days so the film can cure. Small haze clears on its own.',
  },
  {
    match: ['smart', 'repair'],
    scene: 'scratch',
    intro: 'Quick, local repairs for small dents, scuffs, chips and scratches, without repainting the whole panel.',
    includes: ['Damage check and honest quote', 'Dent, scuff or scratch repaired', 'Colour-matched touch-up where needed', 'Blend and polish'],
    bestFor: 'Car park dings, scraped bumpers, stone chips and key marks.',
    after: 'The price depends on the damage. Send a photo when you book and we\'ll give you an idea first.',
  },
  {
    match: ['polish'],
    scene: 'polish',
    intro: 'A machine polish that removes dullness and light swirls and brings back deep, mirror gloss.',
    includes: ['Wash and decontamination', 'Machine polish, one or more stages', 'Trim and glass finish', 'Gloss check under lights'],
    bestFor: 'Faded or dull paint, and getting the car ready to sell.',
    after: 'Add PPF to keep that gloss for longer.',
  },
];

export const serviceInfo = (name = '') => {
  const n = name.toLowerCase();
  return (
    SERVICE_INFO.find((s) => s.match.some((m) => n.includes(m))) || {
      scene: 'detail',
      intro: 'Careful, quality work on your car. Ask us anything before you book.',
      includes: [],
    }
  );
};

export const FAQS = [
  {
    q: 'Do I need to book, or can I just turn up?',
    a: 'Booking online is best: you pick a real time slot and your car is ready when we say. If you\'re nearby, call us on 0466 471 392 and we\'ll fit you in when we can.',
    scene: 'calendar',
  },
  {
    q: 'How long will my car take?',
    a: 'Each service shows its usual time on the menu. Tinting, polishing and most smart repairs take a few hours; PPF takes about a day. You can follow your car from "Approved" to "Ready for pickup" in My bookings.',
    scene: 'clock',
  },
  {
    q: 'How do I pay?',
    a: 'You pay at the shop when the job is done. The price you see online is an estimate. We confirm the final price after seeing the car, before any work starts.',
    scene: 'wallet',
  },
  {
    q: 'Can I wash my car straight after tint, PPF or a repair?',
    a: 'Give it a little time. After tinting, keep the windows up for a few days. After PPF, skip high-pressure washes for about a week. After a paint touch-up, no waxing for a few weeks. We\'ll tell you exactly what to do for your job.',
    scene: 'weather',
  },
  {
    q: 'What\'s the difference between polish and PPF?',
    a: 'Polish removes dullness and swirls to bring back gloss. PPF is a clear film that physically stops chips and scratches for years. Many people polish first, then protect the finish with PPF.',
    scene: 'layers',
  },
  {
    q: 'Does the price change for bigger cars?',
    a: 'Yes. Each service shows a price range: smaller cars sit at the lower end, and large or luxury vehicles, or jobs needing more work, at the higher end. We confirm the exact price after seeing your car, before any work starts.',
    scene: 'sizes',
  },
  {
    q: 'Where are you, and can I wait while you work?',
    a: 'We\'re in Albury, NSW. See the map in the Contact section for directions. For short jobs you\'re welcome to wait; for longer jobs most people drop the car off and pick it up when it\'s ready.',
    scene: 'pin',
  },
  {
    q: 'What if I need to change or cancel my booking?',
    a: 'Log in and open My bookings: you can cancel while a booking is still pending or approved. To change the time, cancel and book a new slot, or just give us a call.',
    scene: 'cancel',
  },
];
