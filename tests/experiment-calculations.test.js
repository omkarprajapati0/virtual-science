import test from "node:test";
import assert from "node:assert/strict";
import { calculateCurrent } from "../src/experiments/ohmsLaw.js";
import { calculateRefractionAngle } from "../src/experiments/refraction.js";
import { calculatePeriod } from "../src/experiments/simplePendulum.js";
import { calculateTitrationPh } from "../src/experiments/titration.js";

test("pendulum period follows T = 2π√(L/g)", () => {
  assert.ok(Math.abs(calculatePeriod(1) - 2.006) < 0.001);
});

test("Ohm's law calculates current and guards zero resistance", () => {
  assert.equal(calculateCurrent(12, 6), 2);
  assert.equal(calculateCurrent(12, 0), 0);
});

test("refraction through glass bends light toward the normal", () => {
  const result = calculateRefractionAngle(45);
  assert.ok(result > 0 && result < 45);
});

test("titration reports neutral pH at the equivalence point", () => {
  assert.equal(calculateTitrationPh(25), 7);
});
