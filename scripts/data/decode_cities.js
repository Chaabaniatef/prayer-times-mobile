// Décode cities.pbf (all-the-cities, données GeoNames) en JSON.
// Usage : npm i --no-save pbf all-the-cities && node scripts/data/decode_cities.js node_modules/all-the-cities/cities.pbf /tmp/all.json
const Pbf = require('pbf');
const fs = require('fs');
const pbf = new Pbf(fs.readFileSync(process.argv[2]));
const out = []; let lastLat = 0, lastLon = 0;
function read(tag, c, p) {
  if (tag === 1) c.id = p.readSVarint(); else if (tag === 2) c.name = p.readString();
  else if (tag === 3) c.country = p.readString(); else if (tag === 4) c.alt = p.readString();
  else if (tag === 5) p.readString(); else if (tag === 6) p.readString();
  else if (tag === 7) c.fc = p.readString(); else if (tag === 8) c.admin = p.readString();
  else if (tag === 9) c.pop = p.readVarint();
  else if (tag === 10) { lastLon += p.readSVarint(); c.lng = lastLon / 1e5; }
  else if (tag === 11) { lastLat += p.readSVarint(); c.lat = lastLat / 1e5; }
}
while (pbf.pos < pbf.length) out.push(pbf.readMessage(read, { id: 0, name: '', alt: '', country: '', fc: '', admin: '', pop: 0, lat: 0, lng: 0 }));
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log(out.length);
