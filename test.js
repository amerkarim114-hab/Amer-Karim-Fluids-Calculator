const F = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// 10 m of water: about one extra atmosphere
let r = F.hydrostatic(1000, 10, 9.81, 101325);
close(r.gauge, 98100); close(r.absolute, 199425);
// depth doubles, gauge pressure doubles
close(F.hydrostatic(1000, 20).gauge, 2 * F.hydrostatic(1000, 10).gauge);

// buoyancy of 1 litre in water
close(F.buoyancy(1000, 0.001), 9.81);
// a 1 kg body of 1 litre: it just floats (buoyant force equals weight)
r = F.apparentWeight(1, 1000, 0.001);
close(r.buoyant, 9.81); close(r.apparent, 0, 1e-9); a.strictEqual(r.floats, true);
// a 2 kg body of 1 litre sinks, apparent weight is half its weight
r = F.apparentWeight(2, 1000, 0.001);
close(r.apparent, 2 * 9.81 - 9.81); a.strictEqual(r.floats, false);

// continuity: narrower pipe, faster flow, same flow rate
r = F.continuity(0.01, 2, 0.005);
close(r.v2, 4); close(r.flowRate, 0.02);

// Bernoulli in a horizontal pipe: faster flow means lower pressure
r = F.bernoulli(1000, 200000, 1, 0, 3, 0);
close(r.p2, 200000 + 500 * (1 - 9));
a.ok(r.p2 < 200000);
// same speed, higher point: pressure drops by rho g h
r = F.bernoulli(1000, 200000, 2, 0, 2, 5);
close(r.p2, 200000 - 1000 * 9.81 * 5);

// density
close(F.density(2, 0.001), 2000);

// validation
a.throws(() => F.hydrostatic(0, 1));
a.throws(() => F.hydrostatic(1000, -1));
a.throws(() => F.buoyancy(1000, 0));
a.throws(() => F.continuity(0.01, 1, 0));
a.throws(() => F.apparentWeight(0, 1000, 0.001));

// random: pressure is linear in depth, buoyancy is linear in volume, Bernoulli conserves the constant
let seed = 17;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 500; i++) {
  const rho = 500 + rnd() * 1500, h = 0.1 + rnd() * 100;
  close(F.hydrostatic(rho, 2 * h).gauge, 2 * F.hydrostatic(rho, h).gauge, 1e-6);
  const V = 1e-5 + rnd() * 0.1;
  close(F.buoyancy(rho, 2 * V), 2 * F.buoyancy(rho, V), 1e-9);
  const a1 = 1e-4 + rnd() * 0.1, v1 = 0.1 + rnd() * 5, a2 = 1e-4 + rnd() * 0.1;
  const c = F.continuity(a1, v1, a2);
  close(c.v2 * a2, c.flowRate, 1e-12);           // flow rate is conserved
  const p1 = 1e5 + rnd() * 4e5, v2 = 0.1 + rnd() * 5, h1 = rnd() * 10, h2 = rnd() * 10;
  const b = F.bernoulli(rho, p1, v1, h1, v2, h2);
  const constant = b.p2 + 0.5 * rho * v2 * v2 + rho * 9.81 * h2;
  const constant1 = p1 + 0.5 * rho * v1 * v1 + rho * 9.81 * h1;
  close(constant, constant1, 1e-6);
}
console.log('fluids tests passed (500 random cases)');
