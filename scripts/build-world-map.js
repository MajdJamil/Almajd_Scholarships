// التشغيل (مرة وحدة، خارج الريبو): npm i world-atlas@2 topojson-client@3 d3-geo@3 ثم node scripts/build-world-map.js assets/world-map.js
// يولّد assets/world-map.js من بيانات Natural Earth (world-atlas 110m) — يُشغَّل مرة وحدة، والناتج ثابت.
const fs = require('fs');
const topo = require('world-atlas/countries-110m.json');
const { feature } = require('topojson-client');
const { geoNaturalEarth1, geoPath } = require('d3-geo');
const out = process.argv[2];
const W = 1000, H = 500;
const land = feature(topo, topo.objects.countries).features.filter(f => f.id !== '010'); // بدون القطب الجنوبي
const proj = geoNaturalEarth1().fitExtent([[4, 4], [W - 4, H - 4]], { type: 'FeatureCollection', features: land });
const path = geoPath(proj);
const round = s => s.replace(/(\d+\.\d)\d+/g, '$1');
const paths = land.map(f => `<path data-iso="${f.id}" d="${round(path(f))}"/>`).join('');
const P = (lon, lat) => proj([lon, lat]).map(v => Math.round(v * 10) / 10);
const points = {
  '792': P(35, 39), '348': P(19.5, 47.2), '826': P(-2, 53), '276': P(10.4, 51.2), '642': P(25, 45.9), '702': P(103.8, 1.35),
  '036': P(134, -25), '250': P(2.5, 46.6), '752': P(16, 62), '840': P(-98, 39), '682': P(45, 24), '784': P(54.3, 24),
  '634': P(51.2, 25.3), '156': P(104, 35), '392': P(138, 36.5), '410': P(127.8, 36.3), '158': P(121, 23.7), '554': P(172.5, -41.5),
  '124': P(-106, 57), '096': P(114.7, 4.5), '458': P(102, 4), '756': P(8.2, 46.8), '380': P(12.5, 42.8), '818': P(30, 26.5),
  '422': P(35.9, 33.9), '528': P(5.3, 52.1), '643': P(45, 56)
};
const box = (lon1, lat1, lon2, lat2) => {
  const pts = []; for (let lo = lon1; lo <= lon2; lo += (lon2 - lon1) / 8) for (let la = lat1; la <= lat2; la += (lat2 - lat1) / 8) pts.push(proj([lo, la]));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y].map(v => Math.round(v));
};
const regions = { world: [0, 0, W, H], europe: box(-12, 35, 36, 66), mena: box(22, 10, 62, 43), asia: box(92, -48, 180, 46), americas: box(-135, 15, -50, 65) };
fs.writeFileSync(out, `// مُولَّد مرة وحدة من بيانات Natural Earth عبر world-atlas (ملكية عامة) — خريطة العالم لقسم «خريطة المنح الحية»\nwindow.ALMAJD_MAP = ${JSON.stringify({ w: W, h: H, paths, points, regions })};\n`);
console.log('ok', (fs.statSync(out).size / 1024).toFixed(1) + 'KB', regions);
