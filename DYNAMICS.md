# Reserve loss and combined damage · 3.0.0

[Open Dynamics](dist/index.html#dynamics/decline) · [Mechanism boundaries](dist/index.html#dynamics/boundaries) · [Combined exposure](dist/index.html#dynamics/combined) · [Numerical methods](DYNAMICS_METHODS.md)

The strongest change in these simulations came from lowering the mitochondrial energy ceiling. A second finding concerns interpretation. Damage can accumulate faster while the measured interaction becomes negative. Both results depend on the specified [network](NETWORK.md), coefficients and outcome definition. These are deterministic simulations with no human data, fitted enzyme kinetics or clinical thresholds.

![Reserve and damage curves](dist/decline.svg)

## Read the comparisons

The axes of the figure run from full to depleted capacity. The interactive slider shows the fraction retained, with 1 at the right. Each sample represents a new run at fixed capacity. Initial NAD⁺, NADPH, mitochondrial damage, GSH inventory and other initial states are held constant. These are comparisons between capacities, without a within-run aging clock.

* NAD⁺ reserve scales the salvage flux coefficient.
* NADPH availability is varied through the replenishment rate. The accessible stock can still change during a run.
* Mitochondrial reserve scales the baseline energy throughput ceiling of 1.5. Mitochondrial damage and NAD⁺ feedback still modulate that ceiling.
* The simultaneous decline scales all three together. The reduction of NADPH replenishment can also reduce its energy request. A delayed crossover does not imply a benefit from reducing NADPH.

All integrated outcomes cover 24 time units. The two rectangular pulses occupy [3,5) and [10,12). DNA burden counts oxidized bases and downstream intermediates equally. For direct signaling the response is the enabled burden minus the disabled burden. Both cases retain signaling by repair intermediates.

## The most informative fixed-activity experiment

Set OGG1 to 1, PARP1 to 0.2, the DNA pulse to 1.1 and the oxidant pulse to 0.55. Compare a low carbonyl pulse of 0.15 with a high pulse of 2. This is the upper row of the figure. The following values are differences in integrated DNA burden.

| Capacity retained | Low carbonyl | High carbonyl | High carbonyl, absolute burden with direct signaling |
|---:|---:|---:|---:|
| 100% | −2.082 | −2.101 | 72.909 |
| 80% | −2.062 | −2.081 | 73.016 |
| 65% | −0.699 | +0.761 | 83.363 |
| 60% | −0.561 | +0.409 | 90.041 |
| 50% | +0.420 | −0.026 | 99.039 |
| 40% | +0.040 | −0.105 | 104.995 |

At high carbonyl exposure, the direct term lowers DNA burden near full capacity, raises it between the detected crossings near **66.75% and 51.26%**, then lowers it slightly at severe depletion. At 40% the difference is only about 0.1% of total burden. Describing this as restoration would be misleading. At low exposure the single detected crossing is near **58.84%**. These calculations illustrate how even the direction of a mechanism comparison can depend on a second damage source.

[Sampled effects and energy shortfalls](benchmarks/dynamics/reserve-path.csv) · [Refined intervals and independent checks](benchmarks/dynamics/decline.json)

## Which capacity moves each boundary?

In the [boundary explorer](dist/index.html#dynamics/boundaries), choose a row and a fraction. Each cell reports the swept parameter at which a signed quantity changes sign. Each row below uses a different intervention on resource supply. Unchanged capacities stay at 100%.

| Capacity reduced to 60% | Carbonyl × GSH | OGG1 × PARP1 | Shared vs. split GSH | Direct signal, low carbonyl | Direct signal, high carbonyl |
|---|---:|---:|---:|---:|---:|
| None | 2.013 | 0.555 | 1.931 | 1.124 | 0.851 |
| NAD⁺ salvage | 1.986 | 0.524 | 2.085 | 0.970 | 0.689 |
| NADPH replenishment | 2.021 | 0.563 | 1.945 | 1.140 | 0.857 |
| Mitochondrial ceiling | 0.743 | 0.176 | 1.686 | 0.250 | 0.100 |
| All three | 0.585 | 0.150 | 1.715 | 0.224 | 0.079 |

1. **Carbonyl × GSH** sweeps carbonyl input. The outcome is the interaction for integrated oxidants at inventory 1.6 and oxidant input 0.75. The reference is inventory 0.2 and zero carbonyl pulse.
2. **OGG1 × PARP1** sweeps OGG1 activity. The outcome is the interaction for integrated oxidized bases at PARP1 = 1.5. Both reference activities are zero.
3. **Shared vs. split GSH** sweeps carbonyl input at oxidant input 1.5 and inventory 1. The outcome is integrated oxidants with shared access minus equal partition.
4. **Direct signal** sweeps PARP1 activity at OGG1 = 1 with the two carbonyl pulse settings above. The outcome is the change in combined DNA burden.

The first two columns measure departure from additivity, while the other three measure differences between mechanisms. Each comparison uses the session-two definitions. At 40% simultaneous retention the sampled oxidized-base interaction stays positive and the GSH sharing difference stays negative. No bracket was inferred from those points. The GSH inventory interaction still crosses near 0.084. The different signs are compatible because the experiments change different inputs.

[Checked boundaries across all settings](benchmarks/dynamics/verified-boundaries.csv) · [Initial brackets](benchmarks/dynamics/boundaries.csv) · [Solver comparison](benchmarks/dynamics/replication.csv)

## What happens when damage arrives together?

The lower row of the figure uses a higher PARP1 activity of 1.5, OGG1 of 1, carbonyl input of 2 and DNA input of 1.1. All four arms share oxidant input 0.55, so “neither” still has oxidation and endogenous damage. The interaction for any outcome F is

**I = F(both) − F(carbonyl only) − F(DNA only) + F(neither).**

| All capacities retained | Neither | Carbonyl only | DNA only | Both | DNA interaction | Oxidant interaction |
|---:|---:|---:|---:|---:|---:|---:|
| 100% | 6.52 | 8.12 | 55.86 | 70.44 | +12.99 | +6.23 |
| 80% | 6.63 | 14.31 | 78.21 | 87.32 | +1.43 | −7.97 |
| 60% | 19.35 | 27.52 | 92.91 | 98.54 | −2.54 | −7.72 |
| 40% | 31.46 | 35.31 | 103.46 | 106.70 | −0.61 | −3.13 |

At 60%, adding carbonyl exposure to the DNA pulse raises burden by 5.63. Adding it without the DNA pulse raises burden by 8.17. Their difference is −2.54. The joint outcome is still the worst of the four.

The oxidant interaction reverses near **87.88%** and the DNA interaction near **78.64%** with simultaneous decline. With only the mitochondrial ceiling declining, the corresponding values are **86.83%** and **77.16%**. At 60% capacity, reducing only salvage or only NADPH replenishment leaves the DNA interaction positive (+13.88 and +13.37 respectively). Reducing the mitochondrial ceiling alone makes it negative (−3.45).

Use **Combined damage → Mechanism** to reproduce the controls. At 60% simultaneous retention, reducing the work cost to 0.1 eliminates unmet work in all four arms, decreases joint burden from 98.54 to 53.97 and moves I from −2.54 to +1.06. Removing direct signaling while retaining the original work cost gives I = −3.34. The inversion therefore persists without the extra contact term in this example. The effects are consistent with shared throughput limitation. Multiple coupled rates change, so the experiment does not uniquely establish a causal pathway in a cell.

[All controls](benchmarks/dynamics/combined.csv) · [Dose surfaces](benchmarks/dynamics/joint-grid.csv) · [Threshold runs](benchmarks/dynamics/thresholds.json)

## Dynamical results

* [Local control](dist/index.html#dynamics/control) at t = 5, immediately after the first pulse, gives a two-unit maximum linearized gain of **1.071** at full capacity and **2.098** at 60% simultaneous capacity. The latter peaks at the horizon. The Jacobian, input/output response, ranks, most amplified direction and both Gramians follow the selected time and treatment. This is a frozen local calculation.
* [Transition paths](dist/index.html#dynamics/transition) compares reflected stochastic benchmarks. At x = 0.5, diffusivity 0.012 and targets 0.25 and 0.75, upper-first probability is 0.500 in the symmetric double well and 0.191 in the linear restoring model. The mean time to the upper set is 11.74 and 51.39 units, respectively. Those probabilities belong to the selected scalar models.
* [Early warnings](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#dynamics/warning) uses 384 training paths and 384 separate evaluation paths. The default evaluation contains 152 positives and 232 negatives. The two-channel network variability score has ROC area 0.760 with 46.7% recall and 13.4% false positives at the training cutoff. Lag-one correlation gives 0.731, 43.4% and 15.5%. These are descriptive results for this seed.

  **Most of those events are continuations, not onsets.** 75 of the 152 positive paths were already above 0.7 before the forecast window opened. Restricted to the 299 paths that had not yet crossed, network variability falls from 0.760 to 0.671 and lag-one correlation from 0.731 to 0.660. Across ten widely separated seeds the first-onset areas sit between about 0.55 and 0.69. The app now opens on a path whose first event begins inside the forecast window, rather than one that had already crossed.

  **A naive baseline belongs in the comparison.** "Recent high-state fraction", the share of the last window spent above 0.7, scores 0.739 overall, which beats most of the indicators, and it has the best Brier score of any method at 0.185. On first onsets it collapses to 0.522, close to chance. That contrast is the honest version of the result: the critical-slowing indicators are not better than looking at the recent level when the path is already impaired, and they are better than it when the question is whether a healthy path is about to break. The exercise still does not establish a universal precursor.

[Methods, limits and reproducibility](DYNAMICS_METHODS.md)
