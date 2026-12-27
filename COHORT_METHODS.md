# Cohorts, inference and experimental design

[Results](COHORTS.md) · [Network rates](NETWORK.md) · [Earlier work model](CONTROL_METHODS.md) · [Core solver](src/cohort.js) · [Validation](VALIDATION.md)

## One synthetic trial

The simulator tracks the same 15 states as the molecular network and integrates cumulative granted work as a sixteenth variable. Investment shares are nonnegative and sum to one. Every four time units the active policy divides 0.30 added capacity across NAD⁺ salvage, NADPH supply, mitochondrial supply, OGG1, BER completion, GLO1, GLO2, glutathione reductase, GPx and PARP1, in that order. The first three are additive capacity changes. The last seven multiply their rate by one plus the assigned increment. These cost conventions are model choices. Unused capacity cannot be saved for a later block.

The untreated comparator has zero added capacity and shares the same ceiling. The absolute cap of 7.252 is known at entry and is independent of the organism's untreated future. The instantaneous grant is the minimum of demand, available mitochondrial supply and remaining work divided by the integration step. All funded processes receive the same fraction of their requested work. The integrator uses fixed-step RK4 with a shared within-step cap, trapezoid area integration and pool and domain checks. Step sizes are 0.10 during training, 0.05 for evaluation and 0.025 for refinement. Forcing is constant in each half-unit. All grids align with those changes.

For an episode, let A be the four integrated burdens for DNA lesions plus BER intermediates, carbonyls, oxidants and protein damage. Let U be the matching untreated vector. The primary score in percent is

`S = 25 × Σᵢ(1 − Aᵢ/Uᵢ)`.

The final score substitutes levels at time 24. The unweighted area score is `100 × (1 − ΣAᵢ/ΣUᵢ)`. The raw final sum has units of model burden. Percentage reductions are computed within each episode before averaging. This distinction matters for small denominators. The eight-outcome screen allows a numerical tolerance of 10⁻¹⁰.

### Sampling

The [generator](src/cohort.js) draws correlated positive multipliers. Family 0 is a lognormal with log mean −0.0288 and log SD 0.24. Family 1 is gamma with shape 16 and scale 1/16. Family 2 is 0.28 + 1.44 times a Beta(4,4) draw. Family 3 is Gaussian with mean 1 and SD 0.24. All are clipped to [0.35, 1.8]. The interactive empirical option draws uniformly over 2–20 supplied values in that range.

A common latent draw contributes 55% of each reserve multiplier and 25% of each enzyme multiplier. Scaled reserve is bounded to [0.26, 1.1]. The base reserve multiplier is 0.67 for the first three groups and 0.42 for the fourth. Initial damage, pool size, repair, inflammatory feedback strength, response time, response gain, stress sensitivity and exposure vary. The network topology is fixed. Connectivity variation affects coupling strength. The adaptation time constant represents response lag.

| Group | Base carbonyl input | Base lesion input | Second pulse start |
|---|---:|---:|---|
| Mixed | 1.85 | 1.12 | 9–13 |
| Carbonyl dominant | 2.25 | 0.17 | 9–13 |
| Lesion dominant | 0.28 | 1.72 | 9–13 |
| Lower reserve | 1.65 | 1.38 | 15–19 |

Both two-unit pulses include oxidants with base amplitude 0.55. The first starts at 2–4. Onsets are sampled on the half-unit grid. Individual loads and amplitudes are scaled and clipped before lognormal exposure noise is drawn at each active half-unit. All policy arms share parameters, pulse realizations and sensor random numbers, including mask draws. Their underlying signals can differ as actions change the state.

### Development and testing

1. Generate 96 development organisms with seeds `11000+i`, group `i mod 3`, family `i mod 4` and episode seed `31000+i`. Screen 715 allocations in quarter shares plus equal thirds across the three resources. The full 96-organism checks concatenate scores from 60 and 36 draws. The first-stage winners were unchanged. Fix the best overall, resources-only, enzymes-only and single-enzyme comparators on development data.
2. Build a menu of 15 distinct actions, including pure channels, prespecified mixtures and fixed winners. Starting from the fixed plan, optimize a time-only schedule with backward and forward block sweeps. Starting from that schedule, fit separate biomarker, meter and joint policies. At each block, simulate every candidate action with the other blocks held fixed. A split must leave at least 16 observed organisms on each side and improve on the best unconditional action by more than 0.025 percentage points. Missing inputs fall back to that unconditional action. Replay checks the split score. A replacement must also improve on the incumbent. This is a finite search heuristic with no global optimality claim. See [training](src/learn.js).
3. Freeze [rules.json](benchmarks/cohorts/rules.json) before scoring. Its SHA-256 is `de43cf0c83332b7d74da5a3699f6f3ded0711e987f6a11ce2067856a19766526`. For each group g, use 96 fresh IDs `200000+1000g+i`, family `i mod 4` and two episode seeds `10 × ID + repeat` for repeats 0 and 1. The fourth group gets no training representation. The dashboard label “Training distribution” pools fresh draws from the first three groups.
4. Subtract the comparator within organism after averaging its two episodes. Each organism receives equal weight. Bootstrap 2,000 times within exposure group with replacement, keeping each pair of episodes intact. Report the 2.5th and 97.5th percentiles and count differences within 10⁻⁸ points as ties. The main analysis uses seed 90524. The exploratory endpoint check uses 272198, so interval endpoints may differ slightly. There is no multiplicity correction or resampling of training sets. The intervals reflect simulated test sampling only.

An exploratory pilot had a bug in missing-value scoring. The search carried a previous split's score into another feature's fallback calculation. The corrected [learner](src/learn.js) always uses the best unconditional action for missing inputs and checks each proposed score against the individual action table. The pilot decisions and evaluation were set aside. The fixed-grid scores were independent of this bug. A clean rerun regenerated the complete fixed grid, the corrected search and the held-out evaluation from seeds. Development inputs were unchanged. Evaluation used fresh IDs. No discarded pilot observations enter the reported tests.

### Information and costs

- The biomarker controller sees time, the latest delivered reading and the running observed maximum for each of carbonyls, DNA burden and protein damage. The baseline SDs are 0.18, 0.30 and 0.07. Samples are taken at integer times with independent 15% missingness and delivered one time unit later. At a decision, the most recent delivered value persists until replaced. The initial action is unconditional.
- The meter supplies only cumulative granted work plus charges, measured exactly immediately before the decision. The joint controller can also use the biomarkers. A pure schedule sees time alone. None of these policies can consult future stress, true reserve, hidden parameters, an untreated trajectory or an exposure label.
- The negative control replays the biomarker policy's orders from another organism, offset 37 modulo 96 in the same group and repeat. The donor can differ in parameter family. This controls for group-level timing. It does not make the subject and donor histories identical.
- For small fees, each of six sensing decisions costs 0.005 work units. Switching costs 0.01 times half the L1 distance between consecutive share vectors. Large fees multiply both prices by five. The time-only schedule pays switching costs alone. Charges draw from remaining work and stop at depletion. Fixed policies do not pay a sensing charge. The forced no-reading, single-sensor, delayed, noisier and perfect-reading cases all keep the original fitted rules.

## Population, inference and design

[Population summaries](src/population.js) use the raw sum of the four burdens at integer times. First passage is the first sample at or above the chosen threshold, default 10. Survival here means remaining below threshold through a given sample. Hazard divides first crossings by those still at risk just before the sample. Persistent impairment requires the final four samples at or above threshold. Recovery is the first sample after the second pulse at or below 110% of the last level at or before its onset. Absent returns are censored at time 24. These events have no mortality interpretation.

At each time, the selected mean minus the full initial mean equals mean within-organism change among those still below threshold plus the shift in their initial composition. Between-organism spread is the SD of the two-episode means. Within-organism spread is the square root of the mean squared paired difference divided by two under the root. The first measure includes residual episode variation.

[State inference](src/filters.js) is a separate **scalar** benchmark. Its synthetic state follows `x′ = 0.72x + 0.24 tanh(x) + input + noise`, with Gaussian process SD 0.08 and initial mean 0.5, SD 0.3. The linear version uses persistence 0.96. The two readouts are x and tanh(1.6x), both x in the linear case. The second noise SD is 80% of the first. Irregular visits can omit entire samples. Batch offsets and sinusoidal confounding enter the generator and are unknown to the estimators.

Linear, extended and unscented Kalman, bootstrap particle and ensemble Kalman filters assimilate available readings. Delayed estimates propagate the latest delivered posterior moments. For particle and ensemble methods the delay forecast uses local linearization. Bands are approximate mean ± 1.96 SD. The pre-update forecast excludes the newest report. Effective sample size precedes resampling. The filters are teaching benchmarks and do not supply the network controllers. See [Särkkä and Svensson on Bayesian filtering](https://users.aalto.fi/~ssarkka/pub/bfs_book_2023_online.pdf).

[Experimental design](src/design.js) uses the 15-state network with two unknowns, mitochondrial supply and BER completion. Local central differences of size 0.001 around (0.60, 0.72) give sensitivities S. Fixed independent Gaussian errors give `F = SᵀR⁻¹S`. Candidate sensors have specified SDs and integer costs. Greedy choices maximize incremental criterion per credit. Options include square root of determinant (D), negative trace of inverse precision (regularized A), local Gaussian information gain and squared standardized separation. The A and gain calculations use prior precision 25I. A singular D start uses gradient strength. These sequences need not be globally optimal. See [NIST on design selection](https://www.itl.nist.gov/div898/handbook/pmd/section3/pmd34.htm).

For two simple equally probable hypotheses with the same known covariance, accuracy is Φ(d/2), with d the standardized distance between their means. The minimum panel search uses dynamic programming by count and cost. It chooses the fewest readings reaching d ≥ 3.289707254, then the lowest cost within that count. The confidence applies only to those hypotheses and that noise model. It does not imply that both continuous parameters are identifiable.

Grid least squares evaluates 17 × 17 pairs from 0.30 to 1.10. Profiles minimize χ² over the other rate. Posterior weights use a Gaussian prior centered on the nominal pair with SD 0.20 per axis, truncated to the grid. Marginal intervals are conditional on those bounds and all other rates. The [profile likelihood discussion](https://pmc.ncbi.nlm.nih.gov/articles/PMC7384601/) gives background on identifiability.

## Reproduce the release

Check `shasum -a 256 -c SHA256SUMS` before regenerating outputs. Work in a copy. Run `bash tests/cohorts.sh` on macOS with system JavaScriptCore, gzip and Python 3.9+ using the standard library. No package installs are needed. The script runs the [kernel comparisons](tests/cohort-verify.js), fits and seals policies, scores all cases, runs the inference and independent checks, then rebuilds reports, the figure and the HTML. For just the existing results use `python3 -IS build.py`. The standalone app needs only a current browser.

### Files in [benchmarks/cohorts](benchmarks/cohorts)

| Contents | Files |
|---|---|
| Development episodes, scores, search logs and the ranking | training.json.gz, extra-grid.json.gz, feedback.json.gz, ranking.json |
| Intermediate and final rules | start.json, rules.json |
| Test parameters, paired outcomes, work, fees, orders and observation histories for learned controllers | holdout.json.gz, fees.json.gz, shuffle.json.gz, parameters.csv, episodes.csv |
| Main estimates, paired differences and app data | policies.csv, contrasts.csv, atlas.json |
| Alternative scaling and terminal decomposition | endpoint-check.csv, final-components.csv |
| Numerical checks and smaller steps | kernel.json, refinement.csv, fixtures.json.gz, independent.json, failures.json |
| Filter states, experimental plans, parameter grid and checks | inference.json.gz |

The [trial report generator](tests/report5.py) preserves empty cells for path diagnostics absent in a control replay. The [endpoint audit](tests/endpoints5.py) recomputes secondary contrasts from the episode table alone. Machine-readable policy names are `adaptive` for biomarkers, `joint` for both channels, `meter` for work alone, `clock` for time alone, `static` for the unrestricted fixed training winner, `resource` and `enzyme` for the constrained fixed winners, and `none` for no investment. A positive contrast favors the first named plan. Work and fee columns are recorded separately.
