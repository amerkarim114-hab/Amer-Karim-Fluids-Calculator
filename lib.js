// Amer Karim Pressure and Fluids Calculator (no DOM, SI units)
(function (root) {
  'use strict';
  var G = 9.81;

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }

  function hydrostatic(rho, h, g, p0) {
    rho = pos(rho, 'الكثافة'); h = real(h, 'العمق');
    if (h < 0) throw new Error('العمق لازم يكون موجبًا');
    g = g === undefined || g === '' ? G : pos(g, 'g');
    p0 = p0 === undefined || p0 === '' ? 101325 : real(p0, 'p0');
    var p = rho * g * h;
    return { gauge: p, absolute: p0 + p, p0: p0, g: g };
  }

  function buoyancy(rhoFluid, volume, g) {
    rhoFluid = pos(rhoFluid, 'كثافة السائل'); volume = pos(volume, 'الحجم');
    g = g === undefined || g === '' ? G : pos(g, 'g');
    return rhoFluid * g * volume;
  }

  // Apparent weight of a body of mass m and volume V fully under a fluid
  function apparentWeight(m, rhoFluid, volume, g) {
    m = pos(m, 'الكتلة');
    g = g === undefined || g === '' ? G : pos(g, 'g');
    var w = m * g;
    var b = buoyancy(rhoFluid, volume, g);
    return { weight: w, buoyant: b, apparent: w - b, floats: b >= w };
  }

  function continuity(a1, v1, a2) {
    a1 = pos(a1, 'A1'); v1 = pos(v1, 'v1'); a2 = pos(a2, 'A2');
    return { v2: a1 * v1 / a2, flowRate: a1 * v1 };
  }

  function bernoulli(rho, p1, v1, h1, v2, h2, g) {
    rho = pos(rho, 'الكثافة'); p1 = real(p1, 'p1');
    v1 = real(v1, 'v1'); v2 = real(v2, 'v2');
    h1 = real(h1, 'h1'); h2 = real(h2, 'h2');
    g = g === undefined || g === '' ? G : pos(g, 'g');
    var p2 = p1 + 0.5 * rho * (v1 * v1 - v2 * v2) + rho * g * (h1 - h2);
    return { p2: p2, drop: p1 - p2 };
  }

  function density(m, volume) { return pos(m, 'm') / pos(volume, 'V'); }

  var api = {
    G: G, hydrostatic: hydrostatic, buoyancy: buoyancy, apparentWeight: apparentWeight,
    continuity: continuity, bernoulli: bernoulli, density: density
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FluidCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
