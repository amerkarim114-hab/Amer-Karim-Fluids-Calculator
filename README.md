<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Pressure and Fluids Calculator

Fluids for secondary-school physics: hydrostatic pressure, Archimedes and apparent weight, continuity, and Bernoulli.

## What it does

- **Pressure in a liquid:** `p = p0 + rho g h`, in pascals and in atmospheres.
- **Archimedes:** the real weight, the buoyant force, the apparent weight under the liquid, whether the body floats or sinks, and the density of the body compared with the liquid.
- **Continuity and Bernoulli:** the speed in a narrower section and the flow rate, then the pressure at the second point from `p + 0.5 rho v² + rho g h = constant`.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the physics: hydrostatics, buoyancy, continuity, Bernoulli |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

Checks 10 m of water giving about one extra atmosphere, pressure doubling with depth, the buoyant force on one litre, a body that just floats and one that sinks, continuity in a narrower pipe, Bernoulli for a faster flow and for a higher point, density, and the validation errors. Then 500 random cases check that pressure is linear in depth, buoyancy is linear in volume, the flow rate is conserved, and Bernoulli's constant is the same at both points.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Fluids-Calculator/

## Author

Amer Karim. Unofficial student tool.
