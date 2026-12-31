# Calorie restriction and resistance during a shortage

**The question is whether an earlier shortage changes the response to an identical later challenge.** In the illustrative oxidant experiment, the previously restricted cell required an 18.1% stronger pulse to reach the same excess damage. At much lower supply, conditioning could reduce the increment caused by the pulse while increasing total damage.

[Open the experiment](dist/index.html#restriction/history) · [Threshold brackets](benchmarks/restriction/thresholds.csv) · [All comparisons](benchmarks/restriction/comparisons.csv) · [Reversal brackets](benchmarks/restriction/reversals.csv) · [Solver checks](benchmarks/restriction/verification.json)

![The nutrient response builds before the challenge and the conditioned cell accumulates less excess damage in the moderate case](dist/restriction.svg)

The [age and reserve dashboard](CALIBRATION.md) uses a separate calibration. Choose **Time courses** to reproduce this version 6 experiment with the original parameters.

## Run the falsification checks

1. Start with **Moderate restriction**. Inspect **Nutrient supply**. The two primary cells face identical supply from t = 0 onward. The preconditioned cell had ten earlier time units of reduced supply. Both receive external oxidant input 1.275 over t = 0–2. The full-supply reference receives the same pulse.
2. Switch to **Excess damage** and enable **Matched start**. This control resets all 15 molecular states of the preconditioned trajectory to the previously fed values at t = 0, preserving only the nutrient signal, defense and accounting history. A residual effect shows that a cleaner starting condition alone cannot account for the difference in this model.
3. Choose **No sensing**. This disables nutrient-specific signaling in every arm while leaving damage-driven compensation intact. The 17.7% advantage over sudden restriction changes to −0.07%. Alternatively set conditioning time to zero and observe exact agreement.
4. Choose **Deep shortage** and compare two readouts. The conditioned cell has 6.2% less peak excess but 12.1% more total damage area than a suddenly restricted cell. Relative to full supply, even the pulse peak is 16.6% worse. Examine **Unchallenged damage** to see the elevated baseline.
5. Try **Refeeding** to restore supply at the challenge, or add a full-supply gap before the challenge and then resume restriction. Set **Defense efficacy** to zero to retain the induction cost while eliminating its proposed biochemical benefit. Set **Growth suppression** to zero to prevent the tradeoff in requested growth work.
6. In the map, select a comparator and outcome, then click a cell. Changing the pulse source or strength, the response kinetics, or the reserves recomputes the map. The grid varies the preconditioning reduction and duration. If supply is set to follow the restriction it changes during the challenge too. To hold the later deprivation constant across the entire scan, choose a fixed availability from the supply menu.

## Results at the example settings

| History | Starting burden | Initial defense | Peak excess during pulse | Positive excess area | Total challenged area | 90% return after pulse |
|---|---:|---:|---:|---:|---:|---:|
| Full supply | 0.283 | 0 | 1.055 | 5.687 | 9.638 | 10.00 |
| Sudden shortage | 0.283 | 0 | 1.032 | 5.489 | 8.133 | 8.55 |
| Preconditioned | 0.148 | 0.464 | 0.849 | 2.660 | 4.603 | 4.40 |
| Matched start | 0.283 | 0.464 | 0.881 | 2.873 | 5.022 | 4.60 |
| Preconditioned, sensing off | 0.283 | 0 | 1.065 | 24.201 | 28.155 | Beyond window |

The earlier restriction lowered peak excess by 17.7% versus sudden restriction and 19.5% versus full supply. Restoring all 15 molecular states at the challenge left a 14.6% reduction versus sudden restriction. These are separate contrasts. Nonlinear feedback prevents identifying their difference as an additive mediation fraction.

The price was 25.7% less integrated growth work over the common 16-unit preparation window and 0.373 work units spent building defense before the pulse. In the threshold scan the pulse multipliers required for a peak excess of 1.0 were 0.8604 with preconditioning, 0.7283 with sudden shortage and 0.7126 at full supply. The fixed threshold is illustrative.

### Different stresses can reverse the ranking

The default pulse strength is 0.75. Each row uses the same source and amplitude within a comparison. The combined source has a different total dose from each single-source experiment.

| Pulse | Peak reduction vs sudden shortage at 20% restriction | Same contrast at 50% restriction | First total-area reversal vs full supply | First total-area reversal vs sudden shortage |
|---|---:|---:|---:|---:|
| Oxidants | +17.70% | +6.15% | 35.2% | 49.9% |
| Carbonyls | +11.74% | −6.30% | 49.9% | 49.9% |
| DNA lesions | +5.13% | +3.49% | 36.3% | 49.9% |
| Combined | +15.25% | +2.86% | 30.0% | 49.9% |

The modeled benefit on total area relative to full supply disappeared earlier under combined stress than under any single source. The very similar crossings near 50% against sudden shortage point to the shared supply constraint. They are properties of the specified equations. Changing the threshold, resource budget, time horizon or coefficients can move them.

The [reversal search](tests/restriction-boundaries.js) tested 0–90% reduction at 2.5-point spacing for the default strength and ten-unit history. For 22 detected sign changes it rechecked both endpoints and bisected nine times separately at steps 0.025 and 0.0125. The brackets agreed across these two step sizes. The scan may miss tangencies or extra reversals within one sampling interval. The map uses coarser five-point steps through 80% for interactive exploration. At the default setting, changing the comparator switches the total-area map from a 45–50% bracket to a 35–40% bracket.

### Heterogeneity check

The [96 paired synthetic cells](benchmarks/restriction/heterogeneity.csv) use fresh seeds 830000–830095 with the four parameter families in [the cohort generator](COHORT_METHODS.md). Mitochondrial, NADPH and NAD⁺ capacities are rescaled by 1/0.67 and capped at 1.2. Initial molecular damage, enzyme activities, pools, rates and feedback vary. The source remains an identical external oxidant pulse for every cell. Exposure parameters from the earlier cohort experiment are unused. Both levels reuse all 96 subjects.

| Restriction | Mean peak reduction vs sudden change | Lower peak excess | Mean total area reduction vs sudden change | Lower total area |
|---|---:|---:|---:|---:|
| 20% | +17.36% [15.68, 19.05] | 95/96 | +38.44% [32.47, 43.50] | 83/96 |
| 50% | +13.42% [11.16, 15.81] | 96/96 | −38.07% [−48.61, −26.73] | 25/96 |

Intervals resample the 96 paired individual percentages with replacement 2,000 times using seed 39106. They describe variation under the chosen synthetic generator. They exclude uncertainty about the mechanisms and coefficients. These exploratory settings were chosen after inspecting model behavior.

## Model specification

This experiment extends the [15-state network](NETWORK.md) using the proportional solver in [cohort.js](src/cohort.js). Supply represents a dimensionless proxy for usable energy with other nutrient requirements assumed adequate. The original shortage probe in Paradox lab still represents direct reserve drawdown. The constant work cap of the policy trial is absent here. An instantaneous ceiling, nutrient-dependent costs and integrated work ledgers expose the tradeoff.

At restriction fraction r, the nutrient sensor S approaches r/(0.18 + r) with time constant 0.8. In the sensing-off experiment its target is zero. For mitochondrial capacity M, mitochondrial damage m and NAD⁺ fraction n, the currently available work rate is

`W = 1.5 M (1 − r) (1 + 0.65 n) / [1.65 (1 + 1.4 m)]`.

Growth receives `G = min(0.80 W, 0.35 (1 − 0.85 S q))`, where q controls the strength of growth suppression. Defense induction is `I = min((1 − D) S / τ, (W − G)/0.45)`. Defense obeys `dD/dt = I − D/8`. The network receives at most `W − G − 0.45 I`. Each step checks the cumulative energy ledger and the GSH inventory. No term reduces the applied stress dose.

Let z be defense times the chosen efficacy. The model adds 0.15 z to NAD⁺ salvage and scales NADPH supply by 1 + 0.55 z − 0.60 r. BER completion, carbonyl capture, GSH release, GSH reductase and GPx capacities scale by 1 + k z with k equal to 0.42, 0.32, 0.68, 0.90 and 1.35 respectively. OGG1 and PARP1 retain their original coupling. The response strengths, costs and times are explicit modeling assumptions. None are inferred from dietary measurements.

All histories start at t = −16. Restriction begins at −(duration + gap), ends at −gap and can resume at the pulse. The primary histories have identical supply from t = 0 through 14. Pulse inputs in oxidant, carbonyl and lesion order are (0.85,0,0), (0,0.85,0), (0,0,0.85) or (0.55,0.70,0.55), multiplied by strength over two units. The trajectory integrates with fixed-step RK4 at 0.05. Each history branches into challenged and quiet paths at time zero. Plot samples are 0.1 apart. The metrics use all integration steps.

- **Burden** sums oxidants, free carbonyls, oxidized bases, repair intermediates and damaged protein. The model assigns each unit equal weight.
- **Pulse resistance** reports 100 × (1 − conditioned peak / reference peak) for the largest positive difference between challenged and corresponding unchallenged burden over 0–2. A zero reference yields an undefined percentage.
- **Excess area** integrates positive paired excess through time 14. **Total area** integrates the raw challenged burden over the same window. A high unchallenged burden can hide impairment when examining excess alone.
- **90% return** is time after the pulse until excess remains at or below 10% of its full-window maximum through time 14. Runs without observed return are censored.
- **Pulse tolerance** scans strengths 0–2 at intervals of 0.125, then bisects the first sampled upcrossing of 1.0 peak excess twelve times. It reports no crossing when there is none on that grid. The stronger threshold is conditional on this endpoint and model.

## Damage-driven induction

The defense program can also be driven by the cell's own damage load, which is
what makes a protective pre-dose possible. The sensed load is the damage sum the
model already scores, and it adds to the nutrient signal rather than replacing it:
`target = min(1, r/(half+r) + hormesis*load/(hormesisHalf+load))`. The gain
`hormesis` defaults to 0, so this term contributes nothing to any published
number; `hormesisHalf` defaults to 0.6 and is assumed. The induction cost and the
applied pulse are unchanged, so a pre-dose spends energy and lands in full.
`bash tests/hormesis.sh` runs the pre-dose grid with the term off and on, refits
the mouse doses at both, and fails if a pre-dose protects with it off or if
switching it on does not improve the held-out doses. See
[the calibration report](CALIBRATION.md#does-a-mild-dose-first-protect).

## Evidence and limits

The direction of the hypothesis is motivated by [stress resistance in fibroblasts cultured with serum from people practicing long-term calorie restriction](https://pubmed.ncbi.nlm.nih.gov/23912304/) and [short-term dietary preconditioning in mice](https://pubmed.ncbi.nlm.nih.gov/19878145/). [AMPK and NADPH maintenance under energetic stress in tumor cells](https://pubmed.ncbi.nlm.nih.gov/22660331/) motivates a possible redox mechanism. These are different experimental systems. A serum transfer experiment differs from directly restricting nutrients in culture. The simulation omits endocrine regulation, tissue context, protein and micronutrient deficiencies, and any mapping from model time or supply to a human diet. It provides no dietary recommendation or prediction of lifespan.

## Reproduction

Open the standalone HTML locally. Run `bash tests/restriction.sh` in a working copy on macOS to regenerate the experiment, including [independent midpoint checks](python-reference/restriction.py), then rebuild the application. Run `python3 -IS build.py` to rebuild the app alone. The browser uses a local worker for the map and threshold scan. **Export** provides the live JSON record and trajectory and sweep CSVs.

The [data directory](benchmarks/restriction) contains compressed raw trial summaries, five example trajectory sets with matched controls, a flat trajectory table, every contrast, paired uncertainty summaries, threshold scans, sign-change brackets, failure records and numerical verification. The 1,016 comparisons include deterministic parameter scans and solver refinements. Only the heterogeneity check samples distinct virtual cells.
