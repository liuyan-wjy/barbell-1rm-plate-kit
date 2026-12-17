# barbell-1rm-plate-kit

Zero-dependency JavaScript (ESM) reference library, CSV benchmarks, and interactive static tool for barbell strength calculations — built as the open-source MIT companion to [1 Rep Max Calculator](https://1repmaxcalculator.app/).

- **Live Web App (Free, Zero-Login, Browser-Local)**: [1repmaxcalculator.app](https://1repmaxcalculator.app/)
- **Interactive GitHub Pages Reference**: [liuyan-wjy.github.io/barbell-1rm-plate-kit](https://liuyan-wjy.github.io/barbell-1rm-plate-kit/)

## What's Inside

1. **7 Published 1RM Equations (`src/barbell-math.mjs`)**
   Implements Epley, Brzycki, Lombardi, Lander, Mayhew et al., O'Conner et al., and Wathan side-by-side plus their unweighted 7-formula average (returning exact weight lifted at `reps === 1`).
2. **RTS RPE / RIR Load Matrix**
   Standard Mike Tuchscherer / RTS percentage table (`reps 1–10`, `RPE 6.5–10.0` in `0.5` steps) matching the full [RPE Calculator](https://1repmaxcalculator.app/rpe-calculator).
3. **Exact Minimum-Plate Barbell Loader**
   Computes exact plates per side via `(target - bar - collars) / 2` with configurable bar weights (`45/35/55/15 lb` or `20/15/25/10 kg`), IPF `5 kg` / `5 lb` collar pairs, and gym-specific plate inventories (e.g., gyms without `35 lb` plates). See the full visual & reverse counter on the [Barbell Plate Calculator](https://1repmaxcalculator.app/plate-calculator).
4. **Progressive Barbell Warm-Up Ramp Generator**
   Generates tapering warm-up sets with rest intervals and per-side plates across four protocols (`standard`, `quick`, `wendler531`, `maxTest`), deadlift floor-height adjustment (`135 lb / 60 kg` start), and optional easy-plate rounding. Interactive version: [Barbell Warm-Up Set Calculator](https://1repmaxcalculator.app/warmup-calculator).
5. **Reproducible CSV Reference Tables (`data/`)**
   - `data/1rm_seven_formula_comparison.csv`
   - `data/rpe_rir_load_percentage_matrix.csv`
   - `data/barbell_plate_loading_reference.csv`
   - `data/warmup_ramp_protocols.csv`

## Quick Usage

```js
import {
  estimateAllFormulas,
  estimate1RMFromRPE,
  solvePlatesPerSide,
  generateWarmupSets,
} from "./src/barbell-math.mjs";

console.log(estimateAllFormulas(225, 5));
// { epley: 262.5, brzycki: 253.13, ..., average: 259.98 }

console.log(solvePlatesPerSide(200, { unit: "kg", barWeight: 20, collarWeight: 5 }));
// { loadedWeight: 200, perSide: [{ plate: 25, count: 3 }, { plate: 10, count: 1 }, { plate: 2.5, count: 1 }] }

console.log(generateWarmupSets(365, { unit: "lb", protocol: "standard", deadliftFloor: true }));
```

Run the unit test suite (Node.js 20+, zero dependencies):

```bash
npm test
```

## Full Companion Calculators

- [1 Rep Max Calculator (7 Formulas)](https://1repmaxcalculator.app/) — compare Epley, Brzycki, Lombardi, Lander, Mayhew, O'Conner, and Wathan live
- [Strength Standards Calculator](https://1repmaxcalculator.app/strength-standards-calculator) — rank Back Squat, Bench Press, Deadlift, and Overhead Press from Beginner to Elite by bodyweight with lift symmetry & DOTS
- [Wendler 5/3/1 Calculator](https://1repmaxcalculator.app/531-calculator) — 4-week wave builder with 85%/90%/100% Training Max, BBB, FSL, 5's PRO, AMRAP Rep-PR estimator & printable 2×2 sheet
- [DOTS Powerlifting Score Calculator](https://1repmaxcalculator.app/dots-calculator) — official DOTS, IPF GL Points, Wilks, and reverse target-total solver
- [Smolov Jr 3-Week Calculator](https://1repmaxcalculator.app/smolov-jr-calculator) — 12-session bench & squat peaking cycle with custom weekly jumps and plates per side
- [Barbell Plate Calculator](https://1repmaxcalculator.app/plate-calculator) — forward plates-per-side + reverse plate counter + IPF/IWF color chart
- [Barbell Warm-Up Set Calculator](https://1repmaxcalculator.app/warmup-calculator) — progressive warm-up sets, rest timers, deadlift floor-height start
- [RPE & RIR Calculator](https://1repmaxcalculator.app/rpe-calculator) — convert reps @ RPE to estimated 1RM and target working loads
- [1RM Percentage Chart](https://1repmaxcalculator.app/1rm-percentage-chart) — printable 50%–100% training load matrix in lb & kg
- [Bench Press Max Calculator](https://1repmaxcalculator.app/bench-press-calculator) | [Squat Max Calculator](https://1repmaxcalculator.app/squat-max-calculator) | [Deadlift Max Calculator](https://1repmaxcalculator.app/deadlift-max-calculator)

## License

MIT — see [LICENSE](./LICENSE).
