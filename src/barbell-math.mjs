/**
 * Zero-dependency strength math library:
 * - 7 published one-rep max (1RM) formulas + average
 * - RTS RPE/RIR percentage matrix (reps 1-10, RPE 6.5-10)
 * - Greedy minimum-plate barbell loader (lb & kg, custom bar/collars/inventory)
 * - Progressive barbell warm-up set generator (Standard, Quick, Wendler 5/3/1, 1RM Test)
 *
 * Companion library to https://1repmaxcalculator.app/
 */

export const FORMULAS = {
  epley: (w, r) => (r === 1 ? w : w * (1 + r / 30)),
  brzycki: (w, r) => (r === 1 ? w : (w * 36) / (37 - r)),
  lombardi: (w, r) => (r === 1 ? w : w * Math.pow(r, 0.1)),
  lander: (w, r) => (r === 1 ? w : (100 * w) / (101.3 - 2.67123 * r)),
  mayhew: (w, r) => (r === 1 ? w : (100 * w) / (52.2 + 41.9 * Math.exp(-0.055 * r))),
  oconner: (w, r) => (r === 1 ? w : w * (1 + 0.025 * r)),
  wathan: (w, r) => (r === 1 ? w : (100 * w) / (48.8 + 53.8 * Math.exp(-0.075 * r))),
};

export function estimateAllFormulas(weight, reps) {
  if (!(weight > 0) || !Number.isInteger(reps) || reps < 1 || reps > 20) {
    throw new RangeError("Expected positive weight and integer reps in [1, 20].");
  }
  const results = {};
  let sum = 0;
  const keys = Object.keys(FORMULAS);
  for (const key of keys) {
    const val = FORMULAS[key](weight, reps);
    results[key] = Number(val.toFixed(2));
    sum += val;
  }
  return {
    ...results,
    average: Number((sum / keys.length).toFixed(2)),
  };
}

// Standard Mike Tuchscherer / RTS RPE percentage table (% of 1RM)
export const RTS_RPE_TABLE = {
  10:   [100.0, 95.5, 92.2, 89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9],
  9.5:  [97.8,  93.9, 90.7, 87.8, 85.0, 82.4, 79.9, 77.4, 75.1, 72.3],
  9:    [95.5,  92.2, 89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9, 70.7],
  8.5:  [93.9,  90.7, 87.8, 85.0, 82.4, 79.9, 77.4, 75.1, 72.3, 69.4],
  8:    [92.2,  89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9, 70.7, 68.0],
  7.5:  [90.7,  87.8, 85.0, 82.4, 79.9, 77.4, 75.1, 72.3, 69.4, 66.7],
  7:    [89.2,  86.3, 83.7, 81.1, 78.6, 76.2, 73.9, 70.7, 68.0, 65.3],
  6.5:  [87.8,  85.0, 82.4, 79.9, 77.4, 75.1, 72.3, 69.4, 66.7, 64.0],
};

export function estimate1RMFromRPE(weight, reps, rpe) {
  const row = RTS_RPE_TABLE[rpe];
  if (!row || !Number.isInteger(reps) || reps < 1 || reps > 10) {
    throw new RangeError("Expected reps 1-10 and RPE 6.5-10 in 0.5 increments.");
  }
  const pct = row[reps - 1];
  return {
    percentOf1RM: pct,
    estimated1RM: Number((weight / (pct / 100)).toFixed(2)),
  };
}

export const DEFAULT_PLATES = {
  lb: [45, 35, 25, 10, 5, 2.5],
  kg: [25, 20, 15, 10, 5, 2.5, 1.25],
};

export function solvePlatesPerSide(targetWeight, options = {}) {
  const unit = options.unit === "kg" ? "kg" : "lb";
  const barWeight = options.barWeight ?? (unit === "kg" ? 20 : 45);
  const collarWeight = options.collarWeight ?? 0;
  const available = [...(options.plates ?? DEFAULT_PLATES[unit])].sort((a, b) => b - a);
  const baseWeight = barWeight + collarWeight;

  if (targetWeight <= baseWeight) {
    return {
      unit,
      barWeight,
      collarWeight,
      perSide: [],
      loadedWeight: baseWeight,
      remainder: Number((targetWeight - baseWeight).toFixed(2)),
    };
  }

  // Exact minimum-plate search in 0.05-unit steps (handles 1.25 / 0.5 plates).
  // Finds the heaviest per-side load that does not exceed the target, using the
  // fewest plates; ties prefer larger plates. A greedy pass can undershoot
  // (e.g. 175 lb with 45/35/25 plates: greedy 135, exact 165).
  const SCALE = 20;
  const sideUnits = Math.floor(((targetWeight - baseWeight) / 2) * SCALE + 1e-6);
  const units = available.map((p) => Math.round(p * SCALE)).filter((u) => u > 0);
  const INF = Number.MAX_SAFE_INTEGER;
  const dp = new Array(sideUnits + 1).fill(INF);
  dp[0] = 0;
  for (let v = 1; v <= sideUnits; v++) {
    for (const u of units) {
      if (u <= v && dp[v - u] + 1 < dp[v]) dp[v] = dp[v - u] + 1;
    }
  }
  let best = sideUnits;
  while (best > 0 && dp[best] === INF) best--;
  const counts = new Map();
  let cur = best;
  while (cur > 0) {
    const idx = units.findIndex((u) => u <= cur && dp[cur - u] === dp[cur] - 1);
    const plate = available[idx];
    counts.set(plate, (counts.get(plate) ?? 0) + 1);
    cur -= units[idx];
  }
  const perSide = available
    .filter((p) => counts.has(p))
    .map((plate) => ({ plate, count: counts.get(plate) }));
  const perSideSum = perSide.reduce((acc, item) => acc + item.plate * item.count, 0);
  const loadedWeight = Number((baseWeight + perSideSum * 2).toFixed(2));
  return {
    unit,
    barWeight,
    collarWeight,
    perSide,
    loadedWeight,
    remainder: Number((targetWeight - loadedWeight).toFixed(2)),
  };
}

export function roundToStep(value, step) {
  return Math.round(value / step) * step;
}

export const WARMUP_PROTOCOLS = {
  standard: [
    { label: "Empty Bar", pct: 0, reps: "8-10", restSec: 60 },
    { label: "Set 2", pct: 0.45, reps: "5", restSec: 60 },
    { label: "Set 3", pct: 0.65, reps: "3", restSec: 90 },
    { label: "Set 4", pct: 0.80, reps: "2", restSec: 120 },
    { label: "Set 5", pct: 0.90, reps: "1", restSec: 150 },
  ],
  quick: [
    { label: "Empty Bar", pct: 0, reps: "8", restSec: 45 },
    { label: "Set 2", pct: 0.55, reps: "4", restSec: 60 },
    { label: "Set 3", pct: 0.80, reps: "2", restSec: 90 },
  ],
  wendler531: [
    { label: "5/3/1 Warm-Up 1", pct: 0.40, reps: "5", restSec: 60 },
    { label: "5/3/1 Warm-Up 2", pct: 0.50, reps: "5", restSec: 60 },
    { label: "5/3/1 Warm-Up 3", pct: 0.60, reps: "3", restSec: 90 },
  ],
  maxTest: [
    { label: "Empty Bar", pct: 0, reps: "8", restSec: 60 },
    { label: "Set 2", pct: 0.50, reps: "5", restSec: 90 },
    { label: "Set 3", pct: 0.70, reps: "3", restSec: 120 },
    { label: "Set 4", pct: 0.82, reps: "1", restSec: 180 },
    { label: "Opener", pct: 0.92, reps: "1", restSec: 240 },
  ],
};

export function generateWarmupSets(workingWeight, options = {}) {
  const unit = options.unit === "kg" ? "kg" : "lb";
  const protocolKey = options.protocol ?? "standard";
  const steps = WARMUP_PROTOCOLS[protocolKey];
  if (!steps) throw new Error(`Unknown protocol: ${protocolKey}`);

  const barWeight = options.barWeight ?? (unit === "kg" ? 20 : 45);
  const deadliftFloor = options.deadliftFloor
    ? (unit === "kg" ? 60 : 135)
    : barWeight;
  const stepIncrement = options.easyPlateRounding
    ? (unit === "kg" ? 5 : 10)
    : (unit === "kg" ? 2.5 : 5);

  return steps.map((s) => {
    const weight = s.pct === 0
      ? deadliftFloor
      : Math.max(deadliftFloor, roundToStep(workingWeight * s.pct, stepIncrement));
    const platePlan = solvePlatesPerSide(weight, { unit, barWeight, plates: options.plates });
    // Report the weight the listed plates actually load, so a set is never
    // labelled heavier than its plates (e.g. 185 lb with only 45s = 135 lb).
    return {
      label: s.label,
      percent: Math.round(s.pct * 100),
      weight: platePlan.loadedWeight,
      requestedWeight: weight,
      reps: s.reps,
      restSec: s.restSec,
      platesPerSide: platePlan.perSide,
    };
  });
}
