import assert from "node:assert/strict";
import test from "node:test";
import { electronicsPracticals, sciencePracticals } from "../src/data/activityCatalog.js";
import { getIndicatorColor } from "../src/experiments/titration.js";
import { engineeringProjects } from "../src/data/engineeringProjects.js";

const activity = (id) => sciencePracticals.find((item) => item.id === id);

test("physics practical calculations respond to their variables", () => {
  assert.equal(activity("projectile-motion").calculate({ speed: 20, angle: 45 }).value, "40.8");
  assert.equal(activity("hookes-law").calculate({ force: 10, constant: 50 }).value, "0.200");
  assert.equal(activity("lens-formula").calculate({ focalLength: 10, objectDistance: 40 }).value, "13.3");
  assert.equal(activity("wave-on-string").calculate({ frequency: 8, wavelength: 0.8 }).value, "6.4");
  assert.equal(activity("specific-heat").calculate({ mass: 0.5, temperatureChange: 30 }).value, "62790");
});

test("chemistry practical calculations produce consistent observations", () => {
  assert.equal(activity("boyles-law").calculate({ initialPressure: 100, volume: 50 }).value, "200");
  assert.equal(activity("reaction-rate").calculate({ concentration: 0.8, temperature: 40 }).value, "3.2");
  assert.equal(activity("electrolysis").calculate({ voltage: 6, time: 8 }).value, "4.0");
  assert.equal(activity("filtration").calculate({ particleSize: 45, poreSize: 20 }).value, "Successful");
  assert.equal(activity("filtration").calculate({ particleSize: 10, poreSize: 20 }).value, "Incomplete");
  assert.equal(activity("ph-indicator").calculate({ acid: 25, base: 25 }).value, "7.0");
});

test("phenolphthalein colour distinguishes before, at, and after endpoint", () => {
  assert.notEqual(getIndicatorColor(20), getIndicatorColor(25));
  assert.notEqual(getIndicatorColor(25), getIndicatorColor(30));
});

test("instrument-based electronics experiments calculate expected outputs", () => {
  const electronics = (id) => electronicsPracticals.find((item) => item.id === id);
  assert.equal(electronics("resistor-networks").calculate({ mode: 0, voltage: 6, r1: 40, r2: 60 }).value, "60.0");
  assert.equal(electronics("resistor-networks").calculate({ mode: 1, voltage: 6, r1: 40, r2: 60 }).value, "250.0");
  assert.equal(electronics("diode-characteristics").calculate({ voltage: 0.5, resistance: 1000 }).value, "0.00");
  assert.equal(electronics("diode-characteristics").calculate({ voltage: 1.5, resistance: 1000 }).value, "0.80");
  assert.equal(electronics("capacitor-charging").calculate({ supply: 9, resistance: 10, capacitance: 50, time: 0.5 }).value, "5.69");
  assert.equal(electronics("logic-gates").calculate({ gate: 0, inputA: 1, inputB: 1 }).value, 1);
  assert.equal(electronics("logic-gates").calculate({ gate: 3, inputA: 1, inputB: 1 }).value, 0);
  assert.equal(electronics("transistor-switch").calculate({ inputVoltage: 0, baseResistance: 10 }).active, false);
  assert.equal(electronics("transistor-switch").calculate({ inputVoltage: 5, baseResistance: 10 }).active, true);
});

test("engineering department projects calculate consistent results", () => {
  const project = (id) => engineeringProjects.find((item) => item.id === id);
  assert.equal(project("am-modulation").calculate({ messageFrequency: 3, modulationIndex: 60 }).value, "6");
  assert.equal(project("wireless-link-budget").calculate({ txPower: 20, distance: 2, frequency: 900, antennaGain: 6 }).active, true);
  assert.equal(project("gear-train").calculate({ inputRpm: 600, driverTeeth: 20, drivenTeeth: 50 }).value, "240");
  assert.equal(project("hydraulic-lift").calculate({ inputForce: 100, smallArea: 5, largeArea: 80 }).value, "1600");
  assert.deepEqual(project("binary-search").calculate({ size: 15, target: 11 }).trace, [8, 12, 10, 11]);
  assert.equal(project("cpu-scheduling").calculate({ algorithm: 0, p1: 6, p2: 3, p3: 8 }).value, "5.00");
  assert.equal(project("beam-deflection").calculate({ load: 5, length: 3, elasticity: 200 }).value, "2.81");
  assert.equal(project("water-tank-flow").calculate({ head: 1.5, diameter: 20 }).value, "1.70");
});

test("every added engineering department has at least five working projects", () => {
  for (const department of ["Telecommunication", "Mechanical", "Computer Science", "Civil"]) {
    const projects = engineeringProjects.filter((item) => item.department === department);
    assert.equal(projects.length, 5, `${department} should have five projects`);
    for (const item of projects) {
      const defaults = Object.fromEntries(item.controls.map((control) => [control.key, control.initial]));
      const result = item.calculate(defaults);
      assert.ok(result.label && result.value !== undefined && result.insight, `${item.title} should return a complete observation`);
    }
  }
});

test("new engineering simulations use their stated formulas", () => {
  const project = (id) => engineeringProjects.find((item) => item.id === id);
  assert.equal(project("fm-modulation").calculate({ messageFrequency: 5, deviation: 25 }).value, "60");
  assert.equal(project("sampling-theorem").calculate({ signalFrequency: 10, sampleFrequency: 15 }).value, "Aliased");
  assert.equal(project("antenna-radiation").calculate({ angle: 90, power: 10 }).value, "10.00");
  assert.equal(project("spring-mass").calculate({ mass: 2, stiffness: 200 }).value, "1.59");
  assert.equal(project("four-stroke-engine").calculate({ rpm: 1800, torque: 60 }).value, "11.31");
  assert.equal(project("heat-exchanger").calculate({ hot: 100, cold: 25, effectiveness: 70 }).value, "105.0");
  assert.equal(project("sorting-visualizer").calculate({ algorithm: 0, size: 30 }).value, 435);
  assert.equal(project("network-routing").calculate({ ab: 7, bd: 8, direct: 22 }).value, 15);
  assert.equal(project("truss-analysis").calculate({ load: 40, angle: 90 }).value, "20.00");
  assert.equal(project("concrete-mix").calculate({ cement: 350, water: 175 }).value, "55.0");
  assert.equal(project("surveying-level").calculate({ benchmark: 100, backsight: 1.5, foresight: 2.1 }).value, "99.40");
});
