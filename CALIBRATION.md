# Calorie restriction, DNA repair and the cost of sustaining a defense

[Open the offline study](dist/index.html#restriction) · [Assay inputs](benchmarks/calibration/repair-input.json) · [Injury and reserve measurements](benchmarks/calibration/measurements.json) · [All crossings](benchmarks/calibration/repair-crossings.csv) · [Repair and damage](benchmarks/calibration/repair-effects.csv)

> **Read this first.** The three window limits below are the middle of wide ranges,
> not cutoffs. Energy supply, not the DNA repair link, is what moves them. The
> restriction benefit is fitted rather than emergent, and hormesis is a switch that
> is off. Each of those four statements is quantified further down.

**A cell can have more repair capacity and still accumulate more damage.** At 35% sustained energy reduction, the older profile with a weaker induced response starts the challenge with 6.6% more nuclear base excision repair (BER) capacity. It completes 42.4% less BER over the following 14 model units and accumulates 24.7% more damage than its full-supply control. Restoring supply when stress starts changes the result to 4.0% more completed BER and 11.9% less damage. These are predictions of the model.

![Upper limits of protection and damage at 35% under two alternative repair models](dist/calibration.svg)

## What the experiments measured

[Stuart et al. (2004), Figures 5 and 2](https://doi.org/10.1096/fj.03-0890fje) measured uracil-initiated BER synthesis in extracts from C57BL/6 mice after chronic restriction to 60% of control intake. In kidney, nuclear activity increased by approximately 42% (P < 0.05). The authors describe roughly 30% lower mitochondrial repair in kidney and brain. We use the latter as an approximate alternative scenario. These measurements capture activity with supplied substrate. They cannot tell us how many lesions a living cell actually clears. [A review of the compartment differences](https://pmc.ncbi.nlm.nih.gov/articles/PMC2526234/) provides additional context.

The simulator has **one** DNA compartment. The default nuclear and alternate mitochondrial settings each apply a different assay to the same downstream BER step. Adding their effects together would require separate lesion pools and data on their relative contributions. The nuclear kidney estimate also exceeds the reported liver nuclear change of about 26% by 16 percentage points. The liver result was nonsignificant. We do not assume a universal repair benefit or infer specific increases in OGG1 or PARP1.

### How the assay affects the network

First we fit the strength of the induced defense program to injury outcomes as described below. Then we hold those gains fixed and set a separate coefficient for each repair assay.

* At restriction fraction `r`, the nutrient signal approaches `S = r / (0.18 + r)`. With sufficient funding, defense capacity follows `dD/dt = (1 − D) S / 4 − D / 8`. Thus `D* = 2 S / (1 + 2 S)`, approximately 0.580 at 40%.
* For each measured fold change `F`, set `b = ln(F) / (2.06 D*)`. Capacity relative to full supply is `exp(b g D)`, with current defense gain `g`. The two coefficients are +0.294 and −0.299. The original kidney injury fit alone uses `1 + 0.42 g D`. A 56-unit reference simulation reproduces 1.420 and 0.700 within 0.00002.
* A work ledger charges for growth, building defense and molecular maintenance. We integrate the funded BER completion rate after challenge onset. Fewer completed repairs can arise from fewer substrates, insufficient work, or both. Comparing this count alone cannot establish loss of resistance.

The single long-term dose determines one coefficient per assay by construction. The log-linear shape, seven-unit onset trajectory and coupling to the age-dependent gain are assumptions. The assay supplies no direct age-specific dose curve. We impute no errors for these approximate folds. [Computed assay checks and errors](benchmarks/calibration/repair-results.json)

## Where the protective window ends

Each pair starts at the same reserves and receives the same external pulse. Seven conditioning units precede two units of exposure. The primary outcome integrates the sum of oxidants, free carbonyls, oxidized DNA, DNA repair intermediates and damaged protein over 14 units from onset. Protection means a positive value of `100 × (1 − restricted burden / full-supply burden)`. Its upper limit is the crossing back through zero. This score counts damage already present at onset and excludes the area before onset. Peak excess and pulse-attributable area use separate unstressed controls and answer different questions.

| Scenario during sustained oxidant stress | Nuclear upper limit | Mitochondrial upper limit | Nuclear capacity at 35% | Nuclear total burden at 35% |
|---|---:|---:|---:|---:|
| Young reference | 42.3% | 36.9% | 1.332× | 67.8% lower |
| NAD⁺ ceiling at 70% alone | 35.6% | 29.9% | 1.332× | 16.0% lower |
| NADPH ceiling at 70% alone | 41.9% | 36.5% | 1.332× | 67.4% lower |
| Mitochondrial work at 87.2% alone | 38.7% | 32.2% | 1.332× | 20.1% lower |
| Older reserves, young gain | 36.0% | 33.9% | 1.332× | 11.4% lower |
| Intermediate reserves and gain | 26.0% | 21.2% | 1.145× | 48.8% higher |
| Older reserves and weaker gain | 23.3% | 20.5% | 1.066× | 24.7% higher |
| Older, weaker gain and NADPH at 70% | 23.1% | 20.3% | 1.066× | 25.0% higher |
| All three reserves at 70%, young gain | 16.2% | 15.6% | 1.332× | 85.0% higher |

### Mitochondria per milligram or per gram of tissue

The respiration paper gives oxygen consumption per milligram of mitochondrial
protein, and the ratio 0.872 used above is that. The same paper's Table 1 also
reports mitochondrial yield falling from 16.8 to 12.3 mg per gram of kidney
(P = 0.0002). If the model's mitochondrial term stands for the work available to
a gram of tissue rather than to a fixed mass of mitochondria, the right scale is
0.872 x 0.732 = **0.638**, and the two scenarios **Mitochondria counted per gram
of tissue** and **Older reserves, mitochondria per gram** carry it through.

Under the per-gram scale the older profiles keep almost no protective window:
the limit falls from 36.1% to about 3.7% with the young gain, and disappears
entirely with the fitted older gain.

**Treat that as a boundary case, not as a finding.** Three things qualify it.
The full-supply control is itself close to collapse at that setting, with a
burden of 77.2 against 27.7 at the per-milligram scale and 9.6 in the young
reference, so both arms are deep in a regime the model was never fitted in. The
limit is not smooth through that region: between mitochondrial scales of 0.66
and 0.65 the control's burden jumps from 41.9 to 65.0, and the limit moves
non-monotonically before reaching zero near 0.63. And which scale is correct is
a modelling question the experiment does not answer, since nothing in the data
says whether the term means a fixed mass of mitochondria or a fixed mass of
tissue. The honest summary is that the older-animal result depends on an
unforced choice of units, and that under one of the two choices it goes away.

**Where the choice of assay matters most.** At 35% reduction with older reserves and young gain, the nuclear scenario predicts 11.4% less damage. The mitochondrial scenario predicts 5.1% more. Even a conclusion about the direction of protection can depend on which DNA compartment represents the cell.

**Challenge and recovery matter.** The nuclear limits for young, older reserves alone and older with weaker gain are 38.3%, 36.2% and 26.0% under combined oxidant, carbonyl and DNA stress. Restoring full supply at oxidant onset gives 50.9%, 36.8% and 35.3%. The size of the effect at a particular dose can vary even when two windows end close together. Each profile has a different baseline. A more fragile control can make relative improvement look larger.

### What age means in this model

* [McReynolds et al., Figure S1B](https://pmc.ncbi.nlm.nih.gov/articles/PMC8678178/) gives an estimated old-to-young mouse kidney NAD⁺ ratio near 0.71 (25 vs 3 months). We use 0.70 for the pool ceiling. Figure 1E supplies no significant kidney NADPH loss. Keeping NADPH at 100% is the primary assumption. Lowering it to 70% is a sensitivity test.
* [Rat renal mitochondrial respiration, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC3759985/) gives 187.5 vs 215 at high ADP with glutamate and malate (24 vs 6 months). Their ratio, 0.872, approximates maximum work. The experiment did not measure in vivo spare capacity.
* The older scenario combines these separate rodent studies. The intermediate case uses arithmetic midpoints for reserves. Salvage and NADPH renewal stay fixed unless changed explicitly. The slider for each pool controls its ceiling, independent of its renewal rate. The [three-dimensional grid](benchmarks/calibration/reserve-cube.csv) holds gain at 2.06 and uses the injury fit alone.

The weak NADPH sensitivity here applies to this particular glutathione cycle, work allocation and range. It gives no general biological ranking of cofactors. No profile represents a human age or a recommended dietary intake.

## How we fitted the induced response

### Dose response in mice

[Robertson et al. (2015), Figure 1B and 1F](https://pmc.ncbi.nlm.nih.gov/articles/PMC4516761/) tested seven days of restriction before renal ischemia and reperfusion, followed by refeeding. We digitized serum urea area through day 3 relative to the control (8–13 animals per group). We use published group summaries throughout. The [measurement record](benchmarks/calibration/measurements.json) contains source URLs, image hashes, bar and error cap coordinates and scale assumptions.

| Energy reduction | Observed urea area, % of control | Fitted proxy, % of control | Omitted-dose prediction |
|---:|---:|---:|---:|
| 0% | 100.0 | 100.0 | Reference |
| 10% | 75.7 | 65.1 | 65.1 |
| 20% | 64.4 | 57.4 | 57.1 |
| 30% | 55.0 | 54.0 | 54.0 |
| 40% | 61.7 | 52.2 | 51.3 |
| 50% | 52.7 | 57.3 | 75.6 |

**Calories were not the only thing restricted.** The mouse study used a complete
diet reduced as a whole, so protein intake fell in proportion to energy. The same
paper reports that protein restriction contributes independently and additively to
the protection, with leptin partly mediating it. This model has a single supply
term and attributes the entire effect to energy. Every gain fitted here therefore
absorbs a protein contribution of unknown size, and no statement about "energy
reduction" in this report separates the two.

The simulated proxy integrates daily damage at times 0, 1, 2 and 3 by the trapezoid rule, relative to the matching unrestricted control. A fixed oxidant input of 0.75 × 0.85 for two time units represents the challenge. The model contains no kidney clearance or urea metabolism. Treating one model unit as one day for this comparison is an assumption.

We searched gains from 0 to 4 at 0.02 spacing. Generalized least squares on log ratios uses independent arm variances estimated as `(SEM_pixels² + 1) / height_pixels²` with a shared control variance in every covariance entry. The extra pixel represents annotation uncertainty. The preferred gain is **2.06**. Across the five treated groups the root mean squared error fell from 22.7 to 7.4 percentage points. Omitting each dose in turn raises it to 12.6 points. The 50% omission misses by 22.8 points. The model also misses the observed rebound at 40%. The high-dose shape is poorly constrained. Substituting half or two model units per day gives gains of 3.68 and 1.56. [Per-dose results](benchmarks/calibration/mouse.csv) · [Sensitivity fits](benchmarks/calibration/fit.json)

### Age fit and held-out study in rats

[Andrianova et al. (2018), Figure 1](https://www.mdpi.com/2073-4409/7/10/178) measured blood urea nitrogen (BUN) 48 hours after injury. For 35% restriction over four weeks, we used the 12-month and 20–23-month contrasts. A single older gain fits log ratios of damage at time 2 to BUN ratios, weighted by uncertainty from both arms. We interpolate model log ratios and search at 0.01 resolution. The fitted older gain is **0.46**, with an intermediate gain of **0.973** from the geometric mean of 2.06 and 0.46. These effective gains can absorb differences in animal species, injury or experimental design.

The young 2018 dose labels conflict in the paper. The Results give 33.6 mM at 25%
and 18.6 mM at 35% against 55.1 mM in controls; Figure 1A switches them. Earlier
releases called this unresolvable and dropped both readings.

**The paper resolves it itself.** It states that only 35% was tested in adult and
old rats, because that dose showed higher efficiency in young rats. That is only
consistent with the Results text, where 35% is the stronger dose. Both readings
stay on record, neither enters the fit, and the text reading is now scored as a
held-out check, with this result:

| Restored 2018 young contrast | Observed | Model | Miss |
|---|---:|---:|---:|
| 25% restriction | 39.0% saved | 45.5% | 6.5 points |
| 35% restriction | 66.2% saved | 47.3% | 19.0 points |

The 35% point is missed by about nineteen points, outside the interval implied by
the reported standard errors, and in the direction of the model being too
pessimistic about young animals. Excluding it made the transfer error look better
than it is. We use the text for the older control SEM; using its shorter plotted
error bar moves the gain to 0.49.

The [2020 study, Figure 2B](https://www.aging-us.com/article/103960/text) was held out of both fits. We assumed full supply after injury. This study used four weeks of restriction for young rats and eight weeks for old rats, complicating age comparisons. The research group overlaps with the 2018 study.

| Study and use | Age in months | Control → restricted BUN, mM | Observed reduction | Reserves alone | With fitted response |
|---|---|---:|---:|---:|---:|
| 2018 fit | 12 | 71.3 → 53.2 | 25.4% | 47.3% | 27.8% |
| 2018 fit | 20–23 | 59.4 → ≈46.9 | 21.0% | 47.6% | 16.0% |
| 2020 held out | 3–4 | 56.9 → 27.0 | 52.5% | 47.3% | 47.3% |
| 2020 held out | 21–24 | ≈66.9 → ≈61.3 | 8.4% | 47.6% | 16.0% |

The old-group differences did not establish significant protection. On the **two** held-out contrasts, the injury model's error fell from 28.0 to 6.6 percentage points when the gain could decline with age. Thus the specified reserve changes alone left too much protection in the old group. This sparse check cannot identify why responsiveness weakened. [All contrasts and SEMs](benchmarks/calibration/rat-comparison.csv)

We then applied each BER link without refitting either gain. The nuclear version gives 7.4 points of mouse error and 6.5 on the held-out rats. The mitochondrial alternative gives 12.2 and 8.0. Matching either repair assay is an in-sample constraint. Neither kidney injury series measures DNA repair.

### The repair link is not what sets the window

A fourth setting, **No repair change**, holds the repair step at its unrestricted
rate. Comparing all four on the young reference under sustained oxidant stress:

| DNA repair assumption | Young window limit | Mouse RMSE | Held-out rat RMSE |
|---|---:|---:|---:|
| Kidney injury fit alone | 42.8% | 7.4 | 6.6 |
| Nuclear assay (published default) | 42.3% | 7.4 | 6.5 |
| No repair change at all | 39.8% | 8.5 | 7.0 |
| Mitochondrial assay | 36.9% | 12.2 | 8.0 |

Every repair assumption on offer, including deleting the link, moves the limit
within a span of about six points. The constants-level resampling below moves it
by more than twenty. The repair assay decides which mechanism story the page
tells; energy supply decides the number.

### How well does the machinery earn its place?

Two one-parameter curves were fitted to the same five doses, with the same
generalized least squares loss and the same leave-one-out treatment:

| Model | Free parameters | Loss | RMSE | Leave-one-out RMSE |
|---|---:|---:|---:|---:|
| Saturating curve, exp(-a S) with S = r/(r+0.18) | 1 | 0.54 | 3.4 | 4.4 |
| The fifteen-state simulator | 1 fitted gain, ~20 assumed | 3.02 | 7.4 | 12.6 |
| The same benefit at every dose | 1 | 4.06 | 8.2 | 10.4 |

The one-line curve fits better in sample and predicts a held-out dose roughly
three times more accurately. The dose response in these data is real and the
simulator reproduces its shape, but the data do not support the machinery, and
they do not support the sharp drop-off the simulator puts at high doses. The
simulator earns its place by connecting the dose response to reserves, work and
repair, which the curve cannot do; it does not earn it on predictive accuracy.
[Baseline fits](benchmarks/calibration/fit.json)

## Uncertainty and reproducibility

### Sampling uncertainty in the fitted gains

Two thousand normal draws of the aggregate log contrasts use seed 37015, one shared mouse control per draw and refitting of both gains. Under the **injury fit alone**, central 95% ranges for the sustained oxidant window are 38.5–45.8% (young), 35.2–36.5% (older reserves) and 16.5–34.8% (older with weaker response). These ranges cover gain sampling uncertainty only. They exclude uncertainty in the assay links, scoring weights, interventions, reserves and species transfer. [Draws](benchmarks/calibration/parameter-draws.csv) · [Window ranges](benchmarks/calibration/uncertainty.json)

### Uncertainty in the constants nobody measured

The interval above moves one number. Most of this model is constants that were
chosen rather than measured: 16 shape constants in the restriction model and 59 rate
coefficients inside the network. `tests/robustness.js` multiplies each by
independent lognormal noise of 25%, refits both gains against the same rodent
data, recomputes the three limits, and keeps only the draws whose refit still
fits the mouse dose series (loss below the chi-square 0.95 point, 9.49). Nothing
in `src/` is edited: the harness rewrites the two source files in memory and
fails loudly if an expression it expects has moved.

| What moves | Draws kept | Young | Older reserves | Older + weaker response |
|---|---:|---:|---:|---:|
| Fitted gains only (above) | 2000 | 38.5–45.8% | 35.2–36.5% | 16.5–34.8% |
| Restriction constants | 182 of 400 | 38.7–48.5% | 22.6–41.2% | 0.0–36.5% |
| Restriction and network constants | 133 of 400 | 33.4–57.9% | 19.1–47.4% | 3.7–40.5% |

Central 95% ranges over the kept draws. The published numbers sit near the middle
of each.

**What survives and what does not.** Across the draws that still fit the data,
the ordering young ≥ older reserves ≥ older with weaker response holds in
93% of them, and the weakest profile is harmed at 35% reduction in 90%.
Those two statements are robust. The published claim that older reserves alone
still gain at 35% is not: it is positive in 55% of draws, which is a coin toss,
and it should not be quoted as a result.

The 25% spread is a stated assumption, not a measurement. It is wide enough to
cover the kind of error a hand-chosen rate constant carries and narrow enough
that most draws still fit. Draws are run at the same 0.05 time step as the
primary pipeline; the nominal limits recomputed through this harness agree with
the main pipeline to 0.02 points. [Every draw](benchmarks/calibration/robustness.csv) · [Summary](benchmarks/calibration/robustness.json)

## Does a mild dose first protect?

[Open the view](dist/index.html#restriction) · [Full record](benchmarks/calibration/hormesis.json) · `bash tests/hormesis.sh`

The audit of version 7.0.0 found no hormesis anywhere in the model, and that is
still true of every published number. The reason is structural rather than
accidental: the defense program was driven by the nutrient signal alone, so
nothing a stress did could switch it on. A pre-dose could only add damage.

### The switch

One term was added. The damage the model already scores drives the same defense
program that hunger drives, added to the nutrient signal and capped at one:

```
load   = oxidants + carbonyls + DNA burden + protein damage
sensed = hormesis * load / (hormesisHalf + load)
target = min(1, nutrient signal + sensed)
```

No new state and no second definition of damage. Two new constants:

| Constant | Role | Status | Value | Interval |
| --- | --- | --- | --- | --- |
| `hormesis` | gain on the damage sensor | fitted | 0.10 | 0.00 to 0.60 |
| `hormesisHalf` | load sensed at half | assumed | 0.6 | not identified; 0.3, 0.6 and 1.2 fit alike |

Both default to zero and 0.6, which means off. The defense keeps its build cost of
0.45, and the applied dose is never discounted, so a pre-dose still spends energy
and still lands in full. Protection has to beat its own price to appear.

### What the switch does

With it off, no pre-dose at any gap protects. The best cell in the whole grid saves
0.003%, in percent of the damage its unprimed twin accumulated after the challenge:

| Pre-dose, then the full challenge | 5% | 10% | 20% | 40% | 75% |
| --- | --- | --- | --- | --- | --- |
| oxidant then oxidant, gap 1 | -2.53 | -5.25 | -11.20 | -29.58 | -154.63 |
| oxidant then oxidant, gap 3 | -1.42 | -2.97 | -6.46 | -14.95 | -95.28 |
| oxidant then oxidant, gap 6 | -0.60 | -1.27 | -2.82 | -6.78 | -16.53 |
| oxidant then oxidant, gap 12 | -0.09 | -0.20 | -0.47 | -1.22 | -3.28 |
| carbonyl then carbonyl, gap 1 | -0.33 | -0.68 | -1.51 | -3.84 | -12.12 |
| carbonyl then carbonyl, gap 3 | -0.15 | -0.31 | -0.68 | -1.67 | -4.71 |
| carbonyl then carbonyl, gap 6 | -0.05 | -0.10 | -0.23 | -0.60 | -1.80 |
| carbonyl then carbonyl, gap 12 | -0.00 | -0.01 | -0.02 | -0.06 | -0.24 |
| lesion then lesion, gap 1 | -1.98 | -4.94 | -15.08 | -99.45 | -252.81 |
| lesion then lesion, gap 3 | -0.90 | -2.14 | -5.86 | -25.93 | -197.57 |
| lesion then lesion, gap 6 | -0.39 | -0.84 | -2.07 | -6.49 | -40.31 |
| lesion then lesion, gap 12 | -0.07 | -0.14 | -0.33 | -0.85 | -2.90 |
| oxidant then lesion, gap 1 | -3.19 | -8.17 | -30.40 | -165.82 | -311.85 |
| oxidant then lesion, gap 3 | -1.60 | -3.86 | -11.26 | -81.73 | -245.16 |
| oxidant then lesion, gap 6 | -0.62 | -1.38 | -3.54 | -11.95 | -100.30 |
| oxidant then lesion, gap 12 | -0.10 | -0.21 | -0.49 | -1.32 | -4.25 |

With it at the fitted gain, protection appears, and only when the gap allows the
program to build. Too soon and the doses add:

| Pre-dose, then the full challenge | 5% | 10% | 20% | 40% | 75% |
| --- | --- | --- | --- | --- | --- |
| oxidant then oxidant, gap 1 | -1.73 | -3.66 | -8.16 | -19.54 | -90.48 |
| oxidant then oxidant, gap 3 | -0.49 | -1.09 | -2.64 | -7.34 | -22.51 |
| oxidant then oxidant, gap 6 | +0.17 | +0.30 | +0.42 | +0.05 | -2.85 |
| oxidant then oxidant, gap 12 | +0.24 | +0.48 | +0.95 | +1.81 | +3.04 |
| carbonyl then carbonyl, gap 1 | -0.14 | -0.29 | -0.69 | -1.95 | -7.29 |
| carbonyl then carbonyl, gap 3 | +0.03 | +0.05 | +0.06 | -0.03 | -0.87 |
| carbonyl then carbonyl, gap 6 | +0.08 | +0.16 | +0.32 | +0.60 | +0.97 |
| carbonyl then carbonyl, gap 12 | +0.05 | +0.09 | +0.19 | +0.40 | +0.83 |
| lesion then lesion, gap 1 | -1.25 | -2.74 | -6.52 | -20.53 | -167.85 |
| lesion then lesion, gap 3 | -0.30 | -0.67 | -1.67 | -5.01 | -32.00 |
| lesion then lesion, gap 6 | +0.08 | +0.13 | +0.15 | -0.22 | -2.56 |
| lesion then lesion, gap 12 | +0.14 | +0.28 | +0.55 | +1.06 | +1.82 |
| oxidant then lesion, gap 1 | -1.78 | -3.74 | -8.15 | -32.59 | -289.40 |
| oxidant then lesion, gap 3 | -0.60 | -1.31 | -3.04 | -7.89 | -66.47 |
| oxidant then lesion, gap 6 | +0.04 | +0.04 | -0.08 | -0.85 | -4.18 |
| oxidant then lesion, gap 12 | +0.17 | +0.33 | +0.65 | +1.21 | +1.94 |

### What the data say

The five mouse restriction doses were refitted with the switch on, searching the
response gain again each time so the comparison is like for like.

| Setting | Response gain | Loss | Dose error | One dose held out |
| --- | --- | --- | --- | --- |
| Off, as published | 2.07 | 3.02 | 7.44 pp | 12.53 pp |
| Fitted, 0.10 | 1.62 | 1.33 | 4.81 pp | 6.05 pp |
| One-parameter saturating curve | — | 0.54 | 3.38 pp | 4.42 pp |
| Constant benefit at every dose | — | 4.06 | 8.22 pp | 10.37 pp |

Switching it on improves the fit and more than halves the held-out error, from
12.5 to 6.0 percentage points. That matters, because the held-out dose test was
the weakest part of this calibration. The simulator still loses to a
one-parameter saturating curve, but the gap narrows from roughly threefold to
under a half.

It is not proof. A gain of zero sits inside the 95% interval, which runs from
0.00 to 0.60: the loss falls by 1.69 and 3.84 would be needed to exclude zero. The
honest statement is that the mouse doses permit this mechanism and fit slightly
better with it, not that they require it.

No preconditioning dose series was fitted. The closest published design found was
a mouse kidney study with three durations of brief ischemia before a 30-minute
clamp, which reports its group means only in a figure, with five animals a group
and one fixed gap. That is too thin to carry a fit at the standard the mouse and
rat digitizations here meet, so the grids above are the model's own behaviour and
not a match to an experiment.

### What it costs the restriction result

| | Window limit, young | Older | Older, weaker response | Saved at 35%, older |
| --- | --- | --- | --- | --- |
| Off | 42.9% | 35.4% | 23.8% | +12.9% |
| Fitted gain | 41.0% | 35.3% | 22.1% | +0.8% |

The three window limits move by about two points, which is well inside the spread
the assumed constants already produce. The older animal's benefit at 35% is the
casualty: it falls to about zero. That follows from the mechanism. If damage
already drives the defense, an old animal is running much of that program
already, so eating less switches on little that is not already on, while still
costing energy. It is a testable prediction and it points the opposite way from
the fitted age response, which is worth saying plainly.

### What this model does not contain

* **Hormesis, unless it is switched on.** With the switch at zero, the setting
  every number here uses, a mild stress before a larger one never protects, across
  pre-doses from 0.05 to 0.75, gaps of 1 to 12 model units, oxidant, carbonyl and
  lesion inputs, and matched or crossed stress types. The best case over the whole
  grid saves 0.003%, which is no case at all. The section below describes the switch
  and what the data say about it.
* **An emergent restriction benefit.** The benefit comes from the
  nutrient-triggered defense program, whose strength was fitted to the mouse
  doses. With that gain at zero, unchallenged restriction of 10 to 35% changes
  total burden by less than 0.2%. The test suite checks this, so the statement
  cannot quietly stop being true.

Run `bash tests/calibration.sh` in a working copy on macOS. The pipeline uses the system JavaScript interpreter, Python standard library and gzip. It starts with the two measurement records, regenerates the fits, sweeps, diagnostics, graphic and standalone HTML. No downloads are needed. Running `python3 -IS build.py` alone reuses the archived outputs.

* [Injury checks](benchmarks/calibration/verification.json) cover 404 scans of 29 points, including 128 reserve combinations and 140 sensitivity scans. An [independent midpoint implementation](python-reference/calibration.py) replays 36 original-model trajectories. The gain draws add 494 distinct searches.
* [Repair checks](tests/repair-report.py) compare four versions across nine profiles, two feeding schedules and four challenges, for 288 scans of 29 points. This includes 72 repeated injury-model curves. We locate sign changes on a 0–70% grid spaced by 2.5 points and refine each bracket with eight bisections. Halving the RK4 time step from 0.05 to 0.025 moves these limits by at most 0.010 percentage points. Grid searches can miss narrower intervals. Numerical precision does not measure biological uncertainty.
* The first diagnostic assumed every run completed some repair. In **180 of 6,264** grid records, no work remained for maintenance after onset. These records all involve sustained reductions of at least 55% and worse total damage. We retained them and now verify that zero completion coincides with vanishing funded work. The priority given to growth and induction is a modeling choice.
* In the [data directory](benchmarks/calibration), stress codes 0–3 denote oxidants, carbonyls, DNA lesions and all three together. The compressed repair records include raw burdens, controls, funded work, capacity, completed BER, pulse dose and signed brackets. The CSV column `pct_total_saved` is positive when damage falls. Each `cut` is a fraction and `total_limit_pct` is in percent.
