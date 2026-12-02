// Australian mobile numbers only (they're used for SMS reminders, and landlines can't get texts).
// Accepts 0412 345 678, 0412-345-678, (0412) 345 678, +61 412 345 678, 61412345678.
// Returns the number as "0412 345 678", or null if it isn't a valid Australian mobile.
exports.auMobile = (input) => {
  const digits = String(input || '').trim().replace(/[\s\-().]/g, '');
  const m = /^(?:\+?61|0)(4\d{8})$/.exec(digits);
  if (!m) return null;
  const n = '0' + m[1];
  return `${n.slice(0, 4)} ${n.slice(4, 7)} ${n.slice(7)}`;
};
