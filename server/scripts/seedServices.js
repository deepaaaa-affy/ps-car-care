// Sets the service list shown on the website (prices in AUD). Safe to run again at any time:
// - services below are added, or updated to match (matched by name)
// - every other service is hidden from the website. Old services are hidden, not deleted,
//   so past bookings that used them still show their service name.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Service = require('../models/Service');

// Same fix as server.js for PCs that can't look up "mongodb+srv://" addresses
if (process.env.DNS_SERVERS) {
  require('dns').setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean));
}

// [name, description, lowest price, highest price, price note, usual time]
const SERVICES = [
  ['Car PPF', 'Self-healing paint protection film.', 2500, 5000, '', '1 day'],
  ['Window tinting', 'Heat and UV film, fitted clean.', 500, 1000, '', '3 hrs'],
  ['Car polish', 'Machine polish for deep gloss.', 1000, 1500, '', '3 hrs'],
  ['Smart repair', 'Small dents, scuffs, chips and scratches fixed without a full respray.', 200, 1000, 'or depends on the damage', '2 hrs'],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const names = SERVICES.map((s) => s[0]);
  for (const [name, description, basePrice, maxPrice, priceNote, duration] of SERVICES) {
    await Service.findOneAndUpdate(
      { name },
      { name, description, basePrice, maxPrice, priceNote, duration, active: true },
      { upsert: true, runValidators: true }
    );
  }
  const hidden = await Service.updateMany({ name: { $nin: names }, active: true }, { active: false });
  console.log(`Website now shows ${SERVICES.length} services. Hid ${hidden.modifiedCount} old service(s).`);
  await mongoose.disconnect();
})();
