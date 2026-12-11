import test from "node:test";
import assert from "node:assert/strict";
import {
  estimateAllFormulas,
  estimate1RMFromRPE,
  solvePlatesPerSide,
  generateWarmupSets,
} from "../src/barbell-math.mjs";

test("1 rep returns exact weight across all 7 formulas", () => {
  const res = estimateAllFormulas(315, 1);
  for (const [key, val] of Object.entries(res)) {
    assert.equal(val, 315, `formula ${key} should return exact weight at 1 rep`);
  }
});

test("225 lb x 5 matches documented worked example", () => {
  const res = estimateAllFormulas(225, 5);
  assert.equal(res.epley, 262.5);
  assert.equal(res.brzycki, 253.13);
  assert.ok(res.average > 258 && res.average < 262, `average=${res.average}`);
});

test("RTS RPE lookup: 5 reps @ RPE 8 equals 81.1% of 1RM", () => {
  const res = estimate1RMFromRPE(162.2, 5, 8);
  assert.equal(res.percentOf1RM, 81.1);
  assert.equal(res.estimated1RM, 200);
});

test("Minimum-plate solver handles standard 315 lb and custom inventory without 35s", () => {
  const std = solvePlatesPerSide(315, { unit: "lb", barWeight: 45 });
  assert.deepEqual(std.perSide, [{ plate: 45, count: 3 }]);
  assert.equal(std.loadedWeight, 315);

  const no35 = solvePlatesPerSide(205, {
    unit: "lb",
    barWeight: 45,
    plates: [45, 25, 10, 5, 2.5],
  });
  assert.deepEqual(no35.perSide, [
    { plate: 45, count: 1 },
    { plate: 25, count: 1 },
    { plate: 10, count: 1 },
  ]);
  assert.equal(no35.loadedWeight, 205);
});

test("IPF 5 kg collars subtract cleanly before per-side division", () => {
  const ipf = solvePlatesPerSide(200, { unit: "kg", barWeight: 20, collarWeight: 5 });
  // (200 - 25) / 2 = 87.5 kg per side => 3x25 + 1x10 + 1x2.5
  assert.equal(ipf.loadedWeight, 200);
  assert.deepEqual(ipf.perSide, [
    { plate: 25, count: 3 },
    { plate: 10, count: 1 },
    { plate: 2.5, count: 1 },
  ]);
});

test("Deadlift warm-up starts at 135 lb floor height instead of empty 45 lb bar", () => {
  const sets = generateWarmupSets(365, {
    unit: "lb",
    protocol: "standard",
    deadliftFloor: true,
    easyPlateRounding: true,
  });
  assert.equal(sets[0].weight, 135);
  assert.equal(sets.length, 5);
  assert.ok(sets[4].weight >= 320 && sets[4].weight <= 335);
});

test("Warm-up weights always equal what the listed plates load", () => {
  const sets = generateWarmupSets(225, { unit: "lb", protocol: "maxTest", plates: [45] });
  for (const s of sets) {
    const perSide = s.platesPerSide.reduce((a, p) => a + p.plate * p.count, 0);
    assert.equal(s.weight, 45 + perSide * 2, `${s.label} label must match plates`);
  }
  assert.equal(sets[3].requestedWeight, 185);
  assert.equal(sets[3].weight, 135);
});

test("Exact solver beats greedy when a smaller plate set fits better", () => {
  const r = solvePlatesPerSide(175, { unit: "lb", barWeight: 45, plates: [45, 35, 25] });
  assert.equal(r.loadedWeight, 165);
  assert.deepEqual(r.perSide, [
    { plate: 35, count: 1 },
    { plate: 25, count: 1 },
  ]);
});
