// ETS-Data yolculuklarından tek değişkenli Random Forest tüketim modeli eğitir.
// Çalıştırma: node train_model.js
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'data', 'raw', 'ets_ev_trips.csv');
const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);
const records = [];
for (const line of lines.slice(1)) {
  const p = line.split(',').map(Number);
  const [energy, vehicle, distance, , , , , , , , , , duration] = p;
  // Speed column in this release has extreme values; use distance/time instead.
  const speed = distance / duration * 60;
  const consumption = energy / distance * 100;
  if ([energy, vehicle, distance, duration, speed, consumption].every(Number.isFinite)
      && energy > 0 && distance >= 1 && duration >= 2 && duration <= 300
      && speed >= 3 && speed <= 120 && consumption >= 2 && consumption <= 60) {
    records.push({ x: speed, y: consumption, vehicle });
  }
}

// Hold out whole vehicles: no trip from a test vehicle is used for fitting.
const ids = [...new Set(records.map(r => r.vehicle))].sort((a,b) => a-b);
const testIds = new Set(ids.filter((_, i) => i % 5 === 0));
const train = records.filter(r => !testIds.has(r.vehicle));
const test = records.filter(r => testIds.has(r.vehicle));
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const score = (predict) => {
  const errors = test.map(r => predict(r.x) - r.y);
  const mae = mean(errors.map(Math.abs));
  const rmse = Math.sqrt(mean(errors.map(e => e * e)));
  const avg = mean(test.map(r => r.y));
  const r2 = 1 - errors.reduce((s,e)=>s+e*e,0) / test.reduce((s,r)=>s+(r.y-avg)**2,0);
  return { mae, rmse, r2 };
};

// Baselines for a fair model selection on the same held-out vehicles.
const constant = mean(train.map(r => r.y));
const xbar = mean(train.map(r => r.x)), ybar = constant;
const slope = train.reduce((s,r)=>s+(r.x-xbar)*(r.y-ybar),0) / train.reduce((s,r)=>s+(r.x-xbar)**2,0);
const linear = x => ybar + slope * (x - xbar);

// A bagged CART forest. Randomized speed thresholds capture non-linear trends.
function growTree(sample, depth = 0) {
  const y = sample.map(r => r.y);
  const node = { value: mean(y) };
  if (depth >= 6 || sample.length < 48) return node;
  const sorted = sample.map(r => r.x).sort((a,b)=>a-b);
  let best = null;
  for (let q = 1; q < 20; q++) {
    const threshold = sorted[Math.floor(sorted.length * q / 20)];
    const left = sample.filter(r => r.x <= threshold), right = sample.filter(r => r.x > threshold);
    if (left.length < 20 || right.length < 20) continue;
    const lm = mean(left.map(r=>r.y)), rm = mean(right.map(r=>r.y));
    const loss = left.reduce((s,r)=>s+(r.y-lm)**2,0) + right.reduce((s,r)=>s+(r.y-rm)**2,0);
    if (!best || loss < best.loss) best = { threshold, left, right, loss };
  }
  if (!best) return node;
  node.threshold = best.threshold;
  node.left = growTree(best.left, depth + 1);
  node.right = growTree(best.right, depth + 1);
  return node;
}
function treePredict(node, x) {
  while (node.threshold !== undefined) node = x <= node.threshold ? node.left : node.right;
  return node.value;
}
// Deterministic PRNG makes the trained artifact reproducible.
let seed = 20261213;
function random() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }
const forest = [];
for (let t = 0; t < 120; t++) {
  const sample = Array.from({ length: train.length }, () => train[Math.floor(random() * train.length)]);
  forest.push(growTree(sample));
}
const forestPredict = x => mean(forest.map(tree => treePredict(tree, x)));
const results = {
  dataset: 'ETS-Data: Electric Vehicle Trip Energy Consumption Data',
  source: 'https://doi.org/10.26599/ETSD.2023.9190020',
  target: '100 * trip energy consumption (kWh) / trip distance (km)',
  feature: 'trip mean speed derived from trip distance / trip duration',
  rawRows: lines.length - 1,
  retainedRows: records.length,
  vehicles: ids.length,
  trainVehicles: ids.filter(id=>!testIds.has(id)).length,
  testVehicles: testIds.size,
  trainTrips: train.length,
  testTrips: test.length,
  trainingMeanConsumption: constant,
  filters: 'distance >= 1 km; duration 2..300 min; derived speed 3..120 km/h; consumption 2..60 kWh/100 km',
  metrics: { constant: score(()=>constant), linear: score(linear), randomForest: score(forestPredict) },
};
const best = Object.entries(results.metrics).sort((a,b)=>a[1].mae-b[1].mae)[0][0];
results.selectedModel = best;
if (best === 'randomForest') {
  fs.writeFileSync(path.join(__dirname, 'trained_model.json'), JSON.stringify({ feature: 'speed_kmh', target: 'consumption_kwh_100km', trees: forest }, null, 2));
}
fs.writeFileSync(path.join(__dirname, 'training_results.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
