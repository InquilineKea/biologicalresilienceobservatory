# Validation

## Restriction, repair and reserve · 7.0.0

[Calibration methods](CALIBRATION.md) distinguish fitting, dose omission, cross-study transfer and model projections. The [injury fit checks](benchmarks/calibration/verification.json) include 59 JavaScript checks, 340 scans and 112 refined crossings. The [independent Python replay](benchmarks/calibration/independent.json) checks 36 cases of the original injury model. The [assay checks](benchmarks/calibration/repair-results.json) compare long-run repair with both targets, repeat 72 original curves and check both integration steps in 216 scans. An exact zero in post-pulse BER is accepted only during sustained restriction with vanishing funded maintenance and worse damage. The [raw brackets](benchmarks/calibration/repair-crossings.csv) preserve both step sizes. Rebuild via `bash tests/calibration.sh` on macOS.

## Nutrient history · 6.0.0

The [conditioning tests](tests/restriction-check.js) perform 36 checks. They cover equal delivered pulse, identical primary post-onset supply, zero dose, zero duration, sensor ablation, a matched molecular start, energy accounting, and agreement with the original molecular network. The [full report](benchmarks/restriction/verification.json) records 1,016 comparisons and zero failures. Peak-resistance changes were under 0.002 percentage points over 24 comparison settings when refining the step from 0.05 to 0.0125. The [Python midpoint replay](benchmarks/restriction/independent.json) agreed on 40 trajectories to within 0.000003 units on pulse peaks and 0.0002 on integrated outcomes. The threshold search changed by at most 0.000031 in pulse multiplier when the step was halved. All 22 coarse sign changes were bracketed at two finer steps.

Browser checks covered preset changes, refeeding, the nutrient sensor, combined load, sweep cell selection, changing the map comparator, the aligned defense chart, the threshold calculation, export panel and previous workspaces. See [the protocol](RESTRICTION.md) for operational definitions. These are software and numerical checks. There is no fit to human data.

## Session five

A fresh run in a separate working copy reproduced all 22 files under `benchmarks/cohorts` plus `dist/cohorts.svg` and `dist/index.html`. The two secondary endpoint tables were checked separately with `tests/endpoints5.py`. The release uses the training stream emitted directly by `tests/fit5.js`. Its parsed data matched the earlier corrected export, whose JSON keys were in a different order. The 24 released files match this rebuild byte for byte on the verification machine. Different gzip implementations can encode identical data differently.

The [trial](COHORTS.md) contains 768 matched episodes across 384 held-out organisms, with 29 policy or diagnostic rows per episode. The [report script](tests/report5.py) asserts complete pairs, distinct training IDs, unique episode IDs, finite scores, matched charges and a common work ceiling. [Failed evaluation cases](benchmarks/cohorts/failures.json) were empty. The [negative control](tests/negative5.js) checks 48 decisions for future leakage. Replacing future pulses and undelivered readings preserved decisions through the cutoff.

The [kernel checks](benchmarks/cohorts/kernel.json) found maximum absolute errors of 4.27 × 10⁻¹⁴ against the earlier solver and 2.23 × 10⁻¹⁶ in heterogeneous derivatives, rounded upward. The [independent midpoint solver](python-reference/cohort.py) reproduced the actions on 16 cases. The [refinement table](benchmarks/cohorts/refinement.csv) contains 288 paired comparisons across two step sizes. The maximum change in the normalized score was below 0.008 percentage points.

The [inference checks](tests/infer5.js) include exact linear filtering, particle and ensemble tolerances, posterior normalization, known noiseless parameters, an uninformative initial measurement, 20 measurement plans and the selection identity. [Independent checks](benchmarks/cohorts/independent.json) repeat the Gaussian update, design determinant and posterior weights. Browser checks covered five cohort views, custom multipliers and the meter comparison. The native file download dialog remains unverified. The tests address numerical implementation. Parameters and policies have no empirical calibration.

## Session four

The [allocation tests](tests/report4.py) checked 5,056 comparison rows, including repeated controls and sensitivity cases, with no failed rows, plus the [fresh comparisons](benchmarks/interventions/held-out.csv). Every cumulative panel checked the integrated allowance. The original simulator passed 110 JavaScript checks and 37 Python comparisons, the network suite passed 164 checks and the dynamics suite passed 61. Previous negative examples remain in the archive.

An independent [midpoint implementation](python-reference/investment.py) at Δt 0.0025 checked 25 cases against RK4. Maximum absolute area discrepancy was below 0.00005 and maximum composite disagreement was below 0.0001 percentage points. Halving the RK4 step changed the eight selected primary scores by at most 0.00023 percentage points. Where two step sizes yielded adjacent crossing brackets, the report rounds to the precision supported by both. See [independent results](benchmarks/interventions/independent.json).

The protocol suite checked identical latent paths for readout-only changes, untreated burden replication, simultaneous order identity, variance partition and Shapley efficiency. Bridge tests cover a known two-state case and 12 chain/horizon combinations, stochastic support, row normalization, endpoint tolerance, current conservation and primal/dual KL. Independent transport matrix fitting agreed within 10⁻⁷ nats. The sample paths and the finite horizon cannot validate the biological interpretation.

Browser checks covered all five intervention views, changing the scoring objective, paced spending and the bridge JSON text. The native file download dialog remains unverified. The offline HTML and all raw data are directly packaged.

For v3, see [Dynamical methods](DYNAMICS_METHODS.md), [independent operator checks](benchmarks/dynamics/operator-checks.json) and the [disputed interval](benchmarks/dynamics/refinement.csv). The original Simulator and Network regression checks were rerun with the new build.

The test commands in [README](README.md) build the static app, run numerical assertions using the system JavaScript runtime and compare the resulting numbers against a separate Python implementation. No imported numerical library or external executable from another project is required.

## Molecular network

The [network suite](tests/network-check.js) passed 164 JavaScript assertions. For each of 15 processes it checks zero activity, doubled time multiplier, external forcing and conversion of grants to flux. All 11 feedback coefficients affect the tested rates or budget. The suite tests five allocation rules at four supply levels, transfer identities, nonnegative accessible pools, seeded replay, paired draws, invalid inputs, interaction arithmetic and unavailable corners. A deliberately extreme off-grid configuration left the state domain and is preserved in [checks.json](benchmarks/network/checks.json).

For the two preset pairs, the largest sampled energy excess was 3.34 × 10⁻¹⁶ or less. The largest GSH accounting residual was below 2.23 × 10⁻¹⁶. The maximum change across 31 observables at matched times on halving the step was below 2.27 × 10⁻⁶. The largest change in any of the 48 control paths’ integrals was below 0.000164.

An [independent midpoint implementation](python-reference/midpoint_model.py) with step .0025 checked all 15 states at matched sample times on [16 deterministic paths](benchmarks/network/reference-errors.json). The largest absolute discrepancy was below 1.24 × 10⁻⁶. The comparison covers the proportional policy and selected presets. An initial discrepancy in the Python cargo signaling threshold was corrected to match the specified .35. All 294 grid paths were also checked by recomputing state integrals and comparing final states against each archived summary.

The [interval search](tests/reversals.sh) found matching brackets for all 21 selected sign changes at RK4 steps .025 and .0125. A separate [midpoint check](python-reference/check_crossings.py) evaluated 94 distinct paths, recomputing contrasts from finer samples at both ends of all 21 brackets. Every endpoint agreed in sign. The largest absolute contrast difference from RK4 at .0125 was below 5.66 × 10⁻⁶. See [raw comparisons](benchmarks/network/independent-crossings.csv). Grid tests establish numerical consistency within the specified model. They do not establish empirical validity or rule out additional crossings.

## Simulator

The Simulator suite passed 110 JavaScript assertions and 37 Python comparisons. This count includes replay and completion tests for each preset group, so it does not represent 147 independent mathematical properties. Full outputs are in [benchmarks](BENCHMARKS.md).

| Check | Observed result or threshold |
| --- | --- |
| OU | Pulse response within 10⁻⁸. The pooled zero-mean second moment was 0.52165 versus 0.5 and lag-one-time-unit normalized correlation 0.36269 versus 0.36788. The test pools 70 paths after burn-in. Samples within each path are correlated. |
| Cubic and fold | Three cubic roots, consistency of the potential curvature and Jacobian, and fold scaling at three positive distances passed. |
| Shear | Eigenvalues stay fixed at −1. Peak singular gain agrees with the equal-rate analytic maximum within 0.0002. Both finite-time Gramians agree with analytical moments within 0.000003. |
| Five-state model | Python midpoint integration at h = 0.001 and JS RK4 at h = 0.025 agreed within 1.52 × 10⁻⁷ across all five coordinates at integer times 1 through 24 for deterministic A. Python permutation determinants checked reported eigenvalues at both initial states and A at t = 6. |
| Failures and boundaries | An intentionally aggressive cubic Euler run fails at 18.55 and is excluded. Frozen variables remain fixed. Insufficient observed recovery is censored. Overlapping pulse integrals and malformed inputs are checked. |
| Reproducibility | JSON round trips reproduced every guided representative path in the same runtime. Python independently counted returns in all 128 raw opening pairs. The browser reproduced those counts. |

Same-runtime replay uses exactly the same seed, step, schedule and method. Last-bit differences in transcendental functions are possible across runtimes. For smooth deterministic reference cases, compare states to 10⁻⁶ and return times to one integration step. No uniform cross-platform trajectory tolerance is asserted for noisy near-threshold paths. Repeat with more seeds and smaller steps before interpreting a sensitive result.

Confidence intervals describe binomial variation conditional on the assumed model. They omit model uncertainty, parameter fitting, discretization bias and any selection introduced by numerical failure. A deterministic setting gives duplicate paths. A nominal Wilson interval in such a setting does not measure uncertainty about an unknown biological parameter. Shared innovations correlate groups. The tests do not validate any living organism.
