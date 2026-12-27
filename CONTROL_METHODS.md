# Control experiments · definitions and reproducibility

Everything is dimensionless. The biological labels identify mathematical hypotheses inherited from [the network](NETWORK.md). No costs, interventions or thresholds were inferred from cells, patients or an organism. For results read [the session report](INTERVENTIONS.md).

## Two constraints

The reference retains 60% of each of three capacity parameters. It keeps the v3 initial stocks. Inputs are carbonyl 2, oxidant 0.55 and DNA lesion 1.1, active on [3,5) and [10,12). PARP1 is 1.5, downstream BER is 0.72, GSH is pooled and allocation is proportional. The time horizon is 24. The RK4 step is 0.025 with each environmental draw fixed through all stages of a step. State integrals use trapezoids. The solver rejects invalid network states.

1. Spend 0.30 once on persistent capacity. For weight wᵢ, bought capacity is 0.30 wᵢ / (Σw × priceᵢ). Prices default to one. At reserve fraction r the salvage, NADPH work multiplier and energy ceiling are r + δ₀, r + δ₁ and 1.5(r + δ₂). Increasing the ceiling represents mitochondrial supply. It does not remove structural damage. The alternative repair experiment keeps the ceiling fixed and raises mitochondrial repair work instead. The seven enzyme-like channels multiply OGG1, BER completion, GLO1-like capture, GLO2-like release, GSH reductase, GPx and PARP1 processing rates by 1 + δ. BER is a lumped process. Above-reference capacity is permitted. Replenishment itself requires work. Increased NADPH capacity can divert work even when the stock is adequate.
2. Each realized flux consumes its v2 cost. With a total allowance E, work W is an extra state with derivative equal to the sum of grants. Each RK4 stage limits supply to the smaller of the original state-dependent supply and (E − W at step start)/Δt, clipped at zero. The positive RK4 weights guarantee no overspend. Exhaustion is the first sampled time when this cap is below 10⁻⁹. No further paid maintenance runs, while damage production, passive losses and all other uncharged terms continue. This sharp cutoff is a modeling assumption. In the paced variant the denominator becomes the remaining horizon, bounded below by Δt. Unused work is allowed.
3. E is computed once from untreated realized work for the same scenario, including the seed. Both the reference and treated arms are rerun under the resulting ceiling. The tight sweep multiplies E by 0.50 through 1.00 and also restricts the untreated comparator. In the noisy experiment this is retrospective matching. It does not supply a prospective controller with a prediction. Investment-only runs remove the cumulative ceiling and retain the v2 rate constraint. Rate experiments also set a common instantaneous upper bound. Their integrated work is reported by trapezoids, which explains small differences from the RK4 work meter.

## Outcomes and comparison sets

For each of oxidized bases plus BER intermediates, free carbonyls, oxidants and damaged protein, compute 100(1 − treated area / matched untreated area). The primary score is the arithmetic mean. Replace areas with final values for the secondary score. A unit change can dominate the latter if its reference is near zero. Compare absolute columns before interpreting. The stricter exploratory screen requires no increase in any of the four integrals or four final levels. It makes no claims about unscored variables.

Four discrete tokens in ten channels give 715 weak compositions. Equal thirds across the resources is reported separately. Group maxima and 1% refinement along the mitochondrial–GLO2 edge are descriptive optima on tested sets. The one-dimensional comparisons hold the alternative fixed. A bisection bracket gives a local crossing without establishing uniqueness. Seeded validation reuses fixed allocations, never a best-of-seed score. Input variation multiplies pulse levels by independent lognormal factors with log SD 0.30 and unit mean in half-unit bins. Seeds 40201–40232 and 50010–50041 are separate. Paired differences describe sensitivity to those inputs, excluding uncertainty about the model itself.

## Withdrawal and schedules

The protocol workspace uses the same network with the physical supply constraint. It records command costs separately from flux work, without the cumulative cutoff. All actions use an intensity, onset, duration, exponential decay and mode. The envelope is one for a rectangular pulse or for sustained activation through time 24, one every other time unit for periodic activation, an indicator of true burden above 2 for triggering, or burden/(2 + burden) for feedback. Commands update at half steps. Effort is the integral of squared commanded intensities and dose cost the integral of intensity. Potency is multiplied by a fixed per-target draw clip(1 + SD × normal, 0, 2). It affects physiology while leaving command cost fixed.

Total latent damage here is the unweighted sum of the four quantities used for the budget score. The observation adds independent sensor noise. The following catalog states each direct change at effective intensity u. Secondary effects propagate through the existing feedbacks, shared allocation and pools.

| Mechanism | Direct change and interpretation |
|---|---|
| Output mask | Divide the noisy observation by 1 + u. The latent path is identical. |
| Prevention | Divide pulse amplitude by 1 + u. |
| Damage removal | Add first-order sinks u times free carbonyls and oxidized bases. |
| Repair enhancement | Add u to the BER speed multiplier, increasing potential work demand. |
| Resource restoration | Split u equally across the three capacities. Individual channels also appear in the menu. |
| Noise suppression | Divide log SD by 1 + u, preserving mean forcing. The network has input noise rather than a diffusion term. |
| Feedback damping | Divide inflammation-driven oxidant production by 1 + u. |
| Adaptive activation | Raise the gain by u. |
| Reserve protection | Divide basal NAD⁺ loss by 1 + u. |
| Regulatory reset | Divide the adaptive activation threshold by 1 + u. |
| Rewiring | Attenuate the direct OGG1 signal by 1/(1 + u). |
| Redundancy | Add an externally funded carbonyl sink independent of GSH. |
| Cell clearance | Add a one-way proxy with derivative 0.06 × protein damage − (0.016 + u) × proxy. It starts at zero and does not alter other states. Select the proxy outcome to see its response. |
| Structural restoration | Add an external sink u times mitochondrial damage. |
| Targeted control | Remove u times protein damage above 0.2. |
| Measurement improvement | Divide sensor SD by 1 + u. This changes precision only. |

The common intervention window is [1,8). The repeated input uses the same nominal pulse with fresh noise when enabled. Read observed and latent improvement at 5, pre-repeat change at 10, reserve as the mean of NADPH, NAD⁺ and 1/(1 + 1.4 × mitochondrial damage), saved area over [10,24], and maximum positive treated excess after 8. Rebound in the table is specific to withdrawal at 8. Return time counts from 12 until the first half-step at or below 1.1 times that arm's pre-repeat burden. Unobserved returns are censored. Escape means exceeding 12 at a sampled time from 10 onward. The fixed 48-run illustration uses seeds 91001–91048, potency SD 0.15 and input log SD 0.30. A single live run shows an indicator. Only the cohort supports a frequency.

## Interactions

A and B operate for four units each. For a positive outcome F, compare F₁₁ − F₁₀ − F₀₁ + F₀₀, F₁₁ − F₁₀F₀₁/F₀₀ and log(F₁₁F₀₀/(F₁₀F₀₁)). The last two have the same zero for positive data. Undefined ratios stay blank. Command energy is additive for separate commands. Equal target selections stack commands. The grid uses five levels. The order experiment delays the later start by 0–8 units. Its singles use matching onset. For smooth autonomous vector fields, composing short flows A then B minus B then A gives h²(DB·A − DA·B) to leading order. Scheduled forcing, long windows and the delay introduce other timing effects.

For independent fair on/off switches A, B, C, the Walsh coefficient at mask S is the average of F(x) times (−1) to the power of the number of active bits in S. These orthogonal terms give a functional ANOVA. Squared nonconstant coefficients divided by their sum are variance shares. Singleton shares are first-order Sobol indices. Sum every share containing a given target for its total index. Zero variance has undefined shares. The three-way contrast is F₁₁₁ minus all pairs plus all singles minus F₀₀₀. Shapley values average marginal changes across the six intervention orders. The live interaction lab uses Δt 0.05 for responsiveness and the archived benchmark uses 0.025. See the [JRC discussion of variance decomposition](https://publications.jrc.ec.europa.eu/repository/bitstream/JRC122132/kj-na-30432-en-n.pdf#page=54).

## Discrete Schrödinger bridge

The 21-state reversible chain from [Dynamics](DYNAMICS_METHODS.md) is a separate stochastic benchmark. D = 0.012, reflecting endpoints and a model-dependent step are inherited. Set the initial and target masses a and b by normalizing Gaussian values on the grid. All available horizons exceed the graph diameter. For the T-step kernel K, iteratively compute h₀ = Kg and g ← b / (Kᵀ(a/h₀)), normalizing g each iteration. Stop when terminal total variation is below 10⁻¹¹. Propagate h backward from g using P. The bridge transitions are Qₜᵢⱼ = Pᵢⱼ hₜ₊₁,ⱼ / hₜ,ᵢ. Net right current is forward edge mass minus reverse edge mass. The sum of row KL divergences weighted by occupied mass must equal b·log g − a·log h₀. This is the discrete path-space formulation in [Chen and colleagues](https://arxiv.org/abs/1603.08129).

The bounded actuator shifts a chosen fraction of holding probability one step left. Project each requested transition row by constrained least squares and evolve the resulting policy. A residual demonstrates the exact law requires inaccessible transitions. It does not rule out reaching the target by a different controller. The repair comparator uses a constant 8% shift. The minimum quadratic effort comparison steers a scalar mean integrator with constant displacement (mean(a) − mean(b))/T per step. It implements that displacement via a holding-to-left shift, saturated by available mass, on the actual chain. It solves the surrogate mean problem only. Direct reset replaces the final marginal and bypasses the permitted chain, so no path KL is assigned. After release all policies use P for 100 steps. Occupancy at x ≥ 0.70 differs from conditional first entry, computed by killing trajectories upon entry and conditioning on being below 0.70 at release.

## Reproduction

Run `bash tests/interventions.sh` from this directory on macOS. This regenerates the eight raw compressed JSON files, tests, derived tables, figure and offline page using only the system JavaScript runtime and Python standard library. `python3 -IS build.py` rebuilds just the page. Rebuilding data changes local file timestamps and may change compressed bytes. SHA256SUMS describes the packaged version.

All new files live under [benchmarks/interventions](benchmarks/interventions). The investment, caps, ledger and stress panels contain options, an untreated summary, and rows with weights, measurements and scores. Measurement arrays follow BioNet.names. The paths file also includes selected trajectories sampled every 0.1 in order time, work, four instantaneous burdens and their four accumulating areas. Price and paths retain root traces. Protocol records half-step states, controls and intervention contrasts. Bridge records kernels, currents, densities, path draws and post-release results. The independent record covers the separate midpoint implementation and endpoint matrix fitting. The interface embeds a derived subset as atlas.json.

