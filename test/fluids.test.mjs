import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const F = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("g is 9.8 everywhere", () => {
  assert.equal(F.G, 9.8);
  close(F.hydrostatic(1000, 1).gauge, 9800, 1e-9, "one metre of water at g = 9.8");
});

test("hydrostatic pressure: gauge and absolute", () => {
  const p = F.hydrostatic(1000, 2);
  close(p.gauge, 19600, 1e-9, "gauge pressure at 2 m of water");
  close(p.absolute, 19600 + 101325, 1e-9, "absolute adds the atmosphere");
  close(p.p0, 101325, 1e-9, "standard atmosphere");
  const shallow = F.hydrostatic(1000, 0);
  close(shallow.gauge, 0, 1e-12, "no depth, no gauge pressure");
});

test("hydrostatic pressure with a given g and surface pressure", () => {
  const p = F.hydrostatic(1030, 10, 9.81, 100000);
  close(p.gauge, 1030 * 9.81 * 10, 1e-9, "sea water at 10 m");
  close(p.absolute, 100000 + 1030 * 9.81 * 10, 1e-9, "absolute");
});

test("Archimedes: the upthrust on a submerged volume", () => {
  close(F.buoyancy(1000, 0.002), 19.6, 1e-9, "2 litres of water");
  close(F.buoyancy(1000, 0.001), 9.8, 1e-9, "1 litre of water");
});

test("apparent weight of a body under water", () => {
  const sink = F.apparentWeight(2, 1000, 0.001);
  close(sink.weight, 19.6, 1e-9, "weight in air");
  close(sink.buoyant, 9.8, 1e-9, "upthrust");
  close(sink.apparent, 9.8, 1e-9, "apparent weight");
  assert.equal(sink.floats, false, "2 kg in 1 litre of water sinks");

  const float = F.apparentWeight(0.5, 1000, 0.001);
  close(float.apparent, -4.9, 1e-9, "the upthrust exceeds the weight");
  assert.equal(float.floats, true, "half a kilogram in 1 litre floats");
});

test("continuity: the same flow through a narrower pipe moves faster", () => {
  const c = F.continuity(0.01, 2, 0.005);
  close(c.v2, 4, 1e-12, "halving the area doubles the speed");
  close(c.flowRate, 0.02, 1e-12, "volume flow rate");
  const same = F.continuity(0.01, 3, 0.01);
  close(same.v2, 3, 1e-12, "same area, same speed");
});

test("Bernoulli: faster fluid means lower pressure", () => {
  const b = F.bernoulli(1000, 200000, 1, 0, 3, 0);
  close(b.p2, 196000, 1e-9, "pressure falls where the speed rises");
  close(b.drop, 4000, 1e-9, "the drop");
  const level = F.bernoulli(1000, 200000, 2, 0, 2, 0);
  close(level.p2, 200000, 1e-9, "same speed and height, same pressure");
});

test("Bernoulli: height costs pressure", () => {
  const b = F.bernoulli(1000, 100000, 0, 0, 0, 5);
  close(b.p2, 100000 - 1000 * 9.8 * 5, 1e-9, "five metres up");
  const down = F.bernoulli(1000, 100000, 0, 5, 0, 0);
  close(down.p2, 100000 + 1000 * 9.8 * 5, 1e-9, "five metres down gains pressure");
});

test("density", () => {
  close(F.density(2, 0.001), 2000, 1e-9, "2 kg in a litre");
  close(F.density(1000, 1), 1000, 1e-9, "water");
});

test("refusals", () => {
  assert.throws(() => F.hydrostatic(0, 2), /أكبر من صفر/);
  assert.throws(() => F.hydrostatic(1000, -1), /موجبًا/);
  assert.throws(() => F.hydrostatic(1000, NaN), /مش رقم/);
  assert.throws(() => F.buoyancy(1000, 0), /أكبر من صفر/);
  assert.throws(() => F.continuity(0, 2, 1), /أكبر من صفر/);
  assert.throws(() => F.continuity(1, 2, 0), /أكبر من صفر/);
  assert.throws(() => F.density(1, 0), /أكبر من صفر/);
  assert.throws(() => F.bernoulli(0, 100000, 1, 0, 2, 0), /أكبر من صفر/);
});

test("Bernoulli conserves the total head in 300 seeded cases", () => {
  let seed = 60613;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 300; i += 1) {
    const rho = 800 + rnd() * 600;
    const p1 = 90000 + rnd() * 60000;
    const v1 = rnd() * 5, v2 = rnd() * 8;
    const h1 = rnd() * 5, h2 = rnd() * 5;
    const out = F.bernoulli(rho, p1, v1, h1, v2, h2);
    const head1 = p1 / (rho * 9.8) + (v1 * v1) / (2 * 9.8) + h1;
    const head2 = out.p2 / (rho * 9.8) + (v2 * v2) / (2 * 9.8) + h2;
    close(head1, head2, 1e-9, "total head is the same at both points");
  }
});
