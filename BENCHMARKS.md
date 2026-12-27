# Numerical results · v3.0.0

See [DYNAMICS](DYNAMICS.md) for session three. This file preserves the original comparisons.

All results below describe dimensionless simulations. The settings were chosen to expose different responses. They cannot support a biological effect size.

## Network

[Reversal analysis](REVERSALS.md) · [Figure](dist/reversals.svg) · [All refined brackets](benchmarks/network/reversals.csv)

Three 7 × 7 grids cover carbonyl input × oxidant input, OGG1 × PARP1, and carbonyl input × GSH inventory. A and B completed all 147 pairs. The first two grids are in [sweeps.json](benchmarks/network/sweeps.json), with [the additional inventory grid](benchmarks/network/pool-grid.json) stored separately. The matching CSVs are [carbon](benchmarks/network/carbon-grid.csv), [DNA](benchmarks/network/dna-grid.csv) and [inventory](benchmarks/network/pool-grid.csv). Each includes 31 outcomes, trapezoidal integrals, integral interactions, peaks, minima and final values. Grids index y first and x second, in increasing order. The display puts high y at the top.

* **sweep-states.json.gz** and **pool-states.json.gz** contain all 294 state trajectories in benchmarks/network. Each has 961 rows at spacing .025 and the first 15 coordinates in [checks.json](benchmarks/network/checks.json) order.
* [controls.csv](benchmarks/network/controls.csv) summarizes 48 comparison trajectories. **contrasts.json.gz** contains their full arrays, input configurations and half-step integrals. The isolation flag indicates lower work cost and higher energy supply. For carbonyls it also removes adduction and adaptive regulation.
* [guides.json](benchmarks/network/guides.json) stores all six interactive examples with paired summaries. The [carbon A](benchmarks/network/carbon-A.json) and [DNA A](benchmarks/network/dna-A.json) records reproduce the 1,1 controls. Import them as A. Their B files record the comparison settings independently.
* **crossings.json** and **interaction-crossings.json** preserve the inputs and numerical summaries of the bisection trials. The [independent check](benchmarks/network/independent-crossings.csv) uses a second solver. All use the parameters in the network source unless overridden by the corresponding test.

## Simulator opening comparison

Use [opening.json](benchmarks/opening.json) with **Export → Import JSON**. The rectangular pulse has amplitude 0.9 and runs from 3 to 4. The horizon is 24, σ is 0.1, correlation is 0.25, seed is 4217 and step is 0.025. Each group has 64 matched challenged and unforced pairs.

| Quantity | A | B |
| --- | ---: | ---: |
| Initial reserve | 0.92 | 0.12 |
| Representative peak deviation | 0.813 | 1.193 |
| Representative 90% return after pulse | 3.525 | Censored |
| Representative integrated deviation | 2.238 | 15.659 |
| Within ±0.05 of own reference throughout t = 23 to 24 | 64/64 | 10/64 |
| Marginal 95% Wilson interval | 94.3–100% | 8.7–26.4% |
| Solver failures | 0 | 0 |

At equal reserve 0.92 the seeded responses coincide. The distinct criteria matter. Twelve B paths achieved a sustained 90% relative recovery at some point, while ten met the absolute final-window criterion. Counts are not evidence of an irreversible transition.

## Repair model sweep

[Summary CSV](benchmarks/sweep.csv) · [Raw paths with configuration](benchmarks/sweep.json.gz)

The sweep crosses βr ∈ {0.5, 1, 1.2, 1.6}, γₓ ∈ {1.5, 2, 2.32, 2.4} and amplitude ∈ {0.65, 0.8, 0.9, 1, 1.2}. For each of the 80 conditions two reserve values use the same seed. Both returned in 45 conditions, A alone in 25, B alone in zero, and neither in 10. These frequencies describe this chosen grid and realization only. An unobserved return may reflect slow recovery or sustained dysfunction. Longer follow-up, independent seeds and equilibrium analysis are required to classify attractors.

## Paradox lab

The highest integrated dysfunction changes with the protocol. The values below use the same initial four organisms for each probe.

| Probe | A | B | C | D | Largest |
| --- | ---: | ---: | ---: | ---: | --- |
| Single shock | 0.712 | 2.215 | 1.687 | 21.388 | D |
| Pulse train | 0.597 | 1.918 | 0.852 | 2.302 | D |
| Resource shortage | 0.179 | 0.667 | 14.097 | 0.515 | C |
| Brief probe | 0.067 | 0.192 | 0.067 | 0.171 | B |

Halving the integration step from 0.01 to 0.005 preserved each worst-group assignment. The comparison is deterministic and has no sampling interval. Ranks may change with the outcome definition.

## Audit files

* [Full test record](benchmarks/results.json) includes guided configurations, representative outcomes, spectral results, ensemble summaries, paradox results at two resolutions and a deliberately unstable run.
* [Opening raw paths](benchmarks/opening.json.gz) includes X, unforced Y and sensor obs for every member. The code's Y field denotes the control path. The observation is stored separately.
* [Independent absolute differences](benchmarks/python-errors.json) records the Python comparison values.
