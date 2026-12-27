# Where the response changes sign

[Open the four maps](dist/reversals.svg) · [Refined intervals](benchmarks/network/reversals.csv) · [Independent endpoint checks](benchmarks/network/independent-crossings.csv) · [All equations](NETWORK.md)

All numbers are synthetic. Each outcome is integrated over 24 model time units, using two pulses on [3,5) and [10,12), proportional energy allocation and no input noise. The results are conditional on the selected coefficients. The intervals indicate numerical resolution. They provide no biological confidence limits.

## Read the two kinds of sign change separately

**Interaction** asks how far the combined outcome lies above or below an additive prediction. For a given scenario, I = F(x,y) − F(x,y₀) − F(x₀,y) + F(x₀,y₀). The reference levels are the lower bounds of the axes. A positive interaction can coexist with a lower absolute burden. An interaction crossing does not imply a change in the sign of either individual effect.

**Scenario difference** compares two mechanisms at the same parameter values, Δ = Fₐ(x,y) − Fᵦ(x,y). Negative Δ indicates a smaller outcome in A. The coefficients of the molecular arrows keep their specified signs throughout. The sign changes below arise in the integrated response.

![Four sign maps](dist/reversals.svg)

## 1. Carbonyl input × glutathione inventory

[Run this map](dist/index.html#network/map/pool) · [Full grid](benchmarks/network/pool-grid.csv)

The endpoint is integrated oxidants in the shared GSH scenario. Oxidant input is fixed at 0.75. The reference is zero carbonyl pulse and GSH inventory 0.2. At inventory 1.6, increasing carbonyl input from 2 to 2.5 changes I from **−0.107 to +4.654**. The benefit of extra GSH for oxidant control becomes smaller than predicted by adding the two individual changes. More GSH also allows more carbonyl capture, temporarily tying up GSH.

| GSH inventory held fixed | Carbonyl input at the negative-to-positive crossing, approximately |
|---:|---:|
| 0.667 | 0.705 |
| 1.133 | 1.441 |
| 1.600 | 2.013 |
| 2.067 | 2.458 |
| 2.533 | 2.855 |
| 3.000 | All six sampled positive carbonyl inputs gave negative interactions |

The GSH 0.2 reference row is zero by definition. Increasing GSH inventory still reduces absolute integrated oxidants at many points with positive I. For example, at carbonyl input 2.5, increasing inventory from 1.133 to 1.6 lowers the oxidant integral from 31.760 to 24.734 even though both interactions are positive.

## 2. OGG1 × PARP1

[Run this map](dist/index.html#network/map/bases) · [Full grid](benchmarks/network/dna-grid.csv)

With direct signaling enabled and zero activity as the reference for each enzyme, the interaction for **oxidized bases** changes from −0.447 to +4.463 as OGG1 increases from 0.5 to 1 at PARP1 = 1.5.

| PARP1 held fixed | OGG1 at the negative-to-positive crossing, approximately |
|---:|---:|
| 0.5 | 0.958 |
| 1.0 | 0.935 |
| 1.5 | 0.555 |
| 2.0, 2.5 or 3.0 | All six sampled positive OGG1 levels gave positive interactions |

**The result depends on what counts as damage.** OGG1 transfers modeled lesions into a pool of intermediates. For integrated oxidized bases plus intermediates, I remained negative at all 36 positive-activity grid points in each scenario. At OGG1 = 1 and PARP1 = 1.5, the interactions were −30.252 in A and −33.395 in B. The strong negative intermediate contribution outweighs the positive oxidized-base contribution.

## 3. When does sharing GSH change the outcome?

[Run this map](dist/index.html#network/map/oxidants) · [Full grid](benchmarks/network/carbon-grid.csv)

A shares an inventory of 1. B partitions the same total equally between carbonyl capture and peroxide clearance. As carbonyl input rises, the difference in integrated oxidants crosses zero at approximately 1.901, 1.908, 1.923, 1.931, 1.949, 1.971 and 1.993 for oxidant inputs of 0, 0.5, 1, 1.5, 2, 2.5 and 3 respectively. Zero pulse amplitude still leaves endogenous oxidant sources.

| Carbonyl input | Oxidant input | Oxidants A | Oxidants B | Free carbonyls A | Free carbonyls B |
|---:|---:|---:|---:|---:|---:|
| 1 | 1.5 | 40.186 | 48.646 | 3.582 | 4.567 |
| 2 | 1.5 | 50.050 | 49.352 | 14.743 | 19.422 |
| 2.5 | 1.5 | 54.858 | 49.628 | 24.818 | 32.445 |

At high demand, sharing lowers free carbonyl exposure while raising oxidant exposure. Under this carbonyl × oxidant sweep, both oxidant interactions are positive at every interior sample. The ranking reversal comes from comparing resource policies. To reduce alternative couplings, use **Try controls → Load 3**. At (1,1), with adduction and adaptive regulation disabled and energy ample, the oxidant interaction is +2.544 in A and zero in B.

## 4. When does direct OGG1 signaling change the outcome?

[Run this map](dist/index.html#network/map/burden) · [Mechanism controls](benchmarks/network/controls.csv)

In A, an optional OGG1 engagement signal adds to PARP1 activation by repair intermediates. B retains intermediate signaling alone. At OGG1 values of 0.5, 1, 1.5, 2, 2.5 and 3, the difference in combined DNA burden crosses from negative to positive at PARP1 values of approximately **1.722, 1.124, 1.069, 1.061, 1.060 and 1.060**. Because direct engagement vanishes whenever either activity is zero, Δ equals Iₐ − Iᵦ here.

| OGG1 | PARP1 | Energy setting | DNA A | DNA B | Δ | NAD⁺ minimum A / B |
|---:|---:|---|---:|---:|---:|---:|
| 1 | 1 | Standard | 51.526 | 53.254 | −1.728 | 0.429 / 0.488 |
| 1 | 1.5 | Standard | 57.020 | 53.877 | +3.143 | 0.272 / 0.336 |
| 1 | 1.5 | Relaxed | 48.350 | 49.705 | −1.355 | 0.286 / 0.344 |

**Try controls** reproduces the three rows in order. In the second row peak unmet work is 0.362 in A and 0.141 in B. With the ceiling increased from 1.5 to 3 and work cost reduced from 1 to 0.1, neither scenario has unmet work. The favorable ranking returns despite lower NAD⁺ in A. This supports an allocation-dependent explanation within the model. It cannot identify the dominant mechanism in a cell.

## Numerical scope

The interactive maps list adjacent horizontal and vertical pairs of cells with opposite signs. Click either endpoint and choose **Load selected pair**. The offline analysis refines selected horizontal lines for both interaction maps and GSH sharing, and vertical lines for the direct signaling comparison. Ten bisections of a 0.5-wide interval give 0.00048828125-wide brackets. Values in the tables are rounded bracket midpoints. The CSV preserves both ends. Sampling can miss crossings between same-sign endpoints or between an axis and the first nonzero sample. No claim of uniqueness or a complete continuous boundary is made.
