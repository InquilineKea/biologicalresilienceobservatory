# Does restoring shared capacity beat faster repair?

[Interactive budget](dist/index.html#interventions/budget) · [Custom allocation](dist/index.html#interventions/allocate) · [Figure](dist/maintenance.svg) · [All comparisons](benchmarks/interventions/comparisons.csv) · [Crossings](benchmarks/interventions/crossings.csv) · [Methods](CONTROL_METHODS.md)

**Yes for cumulative damage in the reference experiment, with a substantial late cost.** At 60% reserve capacity with simultaneous carbonyl, oxidant and lesion pulses, equal spending across three resources reduced cumulative burden 6.45%. GLO1, the strongest individual enzyme-like intervention for that score, reduced it 1.98%. The main advantage came from the mitochondrial energy ceiling. NAD⁺ salvage alone yielded 0.49% and NADPH replenishment alone increased burden by 0.32%. These are outputs of a reduced, synthetic network. They do not establish biological efficacy.

![Fixed work and early depletion](dist/maintenance.svg)

## What is fixed

I chose an investment of 0.30 reference capacity units at equal prices. Four indivisible tokens give 715 allocations across ten targets. A separate equal-thirds allocation completes the comparison. Every strategy also has the same upper limit on realized maintenance work, 7.252 units, equal to work used by the untreated simulation. The intervention changes how quickly those units can be spent. An unspent balance is allowed. Once the balance is gone, paid maintenance stops. The two insults occupy times 3–5 and 10–12.

The primary score averages the percentage reductions in four separate areas under the curve through 24. They are DNA burden (oxidized bases plus repair intermediates), free carbonyls, oxidants and damaged protein. Positive numbers indicate improvement relative to a matched untreated run. Final reduction applies the same formula to the last sample alone.

| Fixed work, equal prices | Cumulative reduction | Final reduction | Work depleted at |
|---|---:|---:|---:|
| 75% mitochondrial supply + 25% GLO2 | 11.28% | −19.05% | 14.20 |
| Mitochondrial supply alone | 11.21% | −29.37% | 12.78 |
| NAD⁺, NADPH and mitochondrial supply equally | 6.45% | −16.31% | 17.55 |
| GLO1 + GLO2 equally | 2.43% | 8.63% | Unspent |
| 25% GLO1 + 75% GLO2 | 2.25% | 8.76% | Unspent |
| GLO1 alone | 1.98% | 5.41% | 23.95 |
| 25% downstream BER + 25% GLO1 + 50% GLO2 | 1.88% | 6.86% | Unspent |

**The result changes with the objective.** The 75/25 strategy lowers final DNA burden from 7.237 to 6.881 but increases final protein damage from 1.423 to 1.669. Final free carbonyls increase from 0.043 to 0.070. This small denominator magnifies the terminal percentage. The late protein cost remains visible in absolute units. A 25/75 GLO1/GLO2 allocation wins on final composite alone, while slightly worsening integrated DNA burden.

**If all four outcomes must hold up**, only 13 of 716 plans avoid worsening every integral and every corresponding endpoint. The strongest cumulative result in this subset is 25% BER completion, 25% GLO1 and 50% GLO2. It reduces integrated DNA burden 0.92%, carbonyls 4.96%, oxidants 0.43% and protein damage 1.22%. That rule is an exploratory screen imposed after inspecting the late tradeoff. The plan passed it on 30 of 32 [fresh paired seeds](benchmarks/interventions/held-out.csv). The mitochondrial-only, equal-third and 75/25 plans each passed on zero of those seeds. This is a statement about eight measurements through time 24, with no guarantee for longer horizons.

## When the direction changes

| Comparison with GLO1 alone | Equal thirds | Mitochondrial supply alone |
|---|---:|---:|
| Fraction of untreated work at crossover | 81.04% | 54.42% |
| Resource price relative to enzymes at crossover, total work fixed | 4.50× | 13.74× |
| Price at crossover, investment alone fixed | 4.88× | 14.65× |

Resources win on the higher-work or lower-price side of the reported brackets in the tested neighborhood. These crossings hold other settings fixed. They compare two locked strategies and do not establish global optima or uniqueness. In **Custom allocation**, choose 80% and 82% work allowance to straddle the equal-third crossing. The [bracket table](benchmarks/interventions/crossings.csv) includes both solver steps.

* **Pacing matters.** Limiting spending to the remaining allowance divided by remaining time gives 3.65% for mitochondrial supply, 3.56% for 75/25, 1.28% for equal thirds and 1.53% for GLO1. The matched untreated path also uses pacing. Under the alternative that boosts structural mitochondrial repair instead of supply, mitochondrial investment gives 2.25% and the equal enzyme pair gives 2.43%.
* **Co-stress matters.** With the carbonyl pulse removed and the oxidant and lesion inputs retained, mitochondrial supply scores −3.88%, equal thirds −0.48% and GLO1 3.23%. The baseline carbonyl source remains active. Removing the lesion pulse instead gives 21.44%, 13.50% and 3.13%, respectively. Each condition uses its own untreated work allowance and outcome denominators.
* **How much energy is allowed matters.** Fixing investment alone gives mitochondrial supply a 29.89% reduction as it spends 11.95 work units versus 7.25 untreated. Making internal work ten times cheaper under the cumulative rule eliminates the mitochondrial advantage in this case. That comparison helps locate the bottleneck in the equations.
* **Enzyme effects differ by endpoint.** Raising GLO1 cuts cumulative carbonyls 6.82% and raises oxidants 3.15%. BER completion cuts DNA burden 4.08% but improves the composite by only 0.47%. Raising OGG1 or PARP1 alone worsens the composite by 2.22% or 3.04%. These signs depend on GSH partition, downstream completion, NAD⁺ use and competition for paid work.

## How stable is the top split?

The 75/25 grid winner leads mitochondrial supply alone by 0.069 percentage points. It wins 18 of the first 32 paired noisy runs and 17 of 32 fresh runs. A 1%-increment refinement along just this edge peaks at 85/15 with 11.36% reduction. That split wins 25 of 32 fresh comparisons against mitochondrial supply alone. There is stronger evidence in these simulations for a mitochondrial-heavy region than for a precise split. Equal thirds beat GLO1 on both sets of 32 paired runs. The mean margin on the fresh set is 4.46 percentage points, with sample SD 0.35. The seed panels vary pulse noise only.

## Other fourth-session experiments

* [Withdrawal and rechallenge](dist/index.html#interventions/release) separates observation from hidden damage. Output masking produces apparent improvement of 1.47 at time 5 and zero latent benefit. After withdrawal at 8, the repeated challenge begins at 10. The fixed 48-run cohort exceeds the illustrative damage threshold in 32 untreated runs, 32 masked runs, 21 equal-resource runs and 7 mitochondrial runs. All deterministic default arms are censored for return by 24. A shorter recovery time cannot be inferred.
* [Interaction lab](dist/index.html#interventions/pair) compares two interventions over doses, order and delay and a third in a binary factorial. For simultaneous mitochondrial supply and BER completion at 0.30, total damage gives an additive residual of −0.637 and a product residual of −0.742. Starting mitochondrial supply first with start delay 4 gives 3.78 more units of damage area than reversing the order. The relative timing of forcing makes this an order experiment, not a pure Lie bracket estimate.
* [Schrödinger bridge](dist/index.html#interventions/bridge) uses the earlier scalar chain, with independent endpoints. In the default double well the bridge costs 13.17 nats and attains total variation below 10⁻¹⁰. Projecting its rows onto a bounded leftward channel yields terminal TV about 0.199. The exact bridge and reset share an endpoint and therefore the same post-release law. Conditional first return to the impaired region over 100 steps is about 0.058%. These probabilities belong to that chain only.

See [control methods](CONTROL_METHODS.md) for formulas, the action catalog, synthetic thresholds, references and rerun procedure. The [validation record](VALIDATION.md) covers cross-solver checks. The machine-readable data include failures, untreated references and all evaluated allocation rows.
