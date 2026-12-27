# Modular network · 2.0.0

Use [Carbonyls & GSH](dist/index.html#network/carbon) or [OGG1 & PARP1](dist/index.html#network/dna). Both views integrate the same 15 variables. The presets change parameters, plots and the matched comparison. All times and quantities are dimensionless. The network is a set of testable modeling assumptions. It has no empirical fit.

## Reproduce the key comparisons

The four **Explore reversals** shortcuts in **Parameter sweep** reset the network and run the selected example. Expand **sign-changing intervals** to select a neighboring endpoint. The [reversal guide](REVERSALS.md) documents the exact comparisons and the additional offline refinement.

* Choose **Try controls** to start from a known configuration. Loading a control resets edits and any existing grid. The time cursor and arrow labels track instantaneous rates. The integral in a sweep covers the full 24 units.
* For carbonyls, load 1 and inspect free GSH, GSSG and conjugated GSH during a pulse. Load 2 for a high demand example. Run the 7 × 7 default sweep and pick **Oxidants**, the integral and **Outcome A − B**. Hold the oxidant input at 1.5 and change the carbonyl input from 1 to 2.5. Switch to **Free carbonyls** on the same grid. The two outcomes can favor opposite resource policies.
* Load 3 to weaken competing explanations. Run the sweep again. Compare **Interaction A** and **Interaction B** for integrated oxidants at (1, 1). This control removes the carbonyl adduct term and adaptive induction of maintenance, and makes the energy ceiling nonbinding in the four cells. The shared inventory still couples the two processes.
* For DNA, compare controls 1 and 2 using **DNA burden**, then inspect each component and the NAD⁺ minimum. In control 3, PARP1 stays at 1.5 and the energy constraint is relaxed. Inspect the direct and intermediate-driven PARP1 arrows separately. Under **Feedback loops**, set the direct coefficient to zero. Both trajectories should coincide with the default DNA comparison.
* **Module settings** changes one process at a time. Setting activity to zero disables its work. Substrates can still arrive and baseline losses continue. **All fluxes** and **Energy** expose rates and grants. **Check timestep** tests numerical sensitivity. Export the JSON record before switching presets. Replaying a record recalculates trajectories from inputs. Use **Run sweep** to regenerate the grid.

## Variables and requests

The table follows the array order in [network.js](src/network.js). Let H(x,k) = x/(x+k), with k = 0.25 when omitted. Let rⱼ = activityⱼ / time multiplierⱼ. Multiply each requested flux below by its rⱼ. The letter v with a subscript in the balance denotes the **realized** flux after allocation. The time multiplier controls that process, leaving independent sources and downstream stoichiometry intact.

| j | State | Process | Request before rⱼ | Unit cost |
|---|---|---|---|---:|
| 0 | m | Mitochondrial repair | .19 H(m)(1+F) | .90 |
| 1 | o | Peroxide clearance | .66 gpx H(o) H(Gᵣ,.28)² | .09 |
| 2 | z | Carbonyl capture | .94 capture H(z,.32) H(G𝚌,.2) | .08 |
| 3 | l | Conjugate hydrolysis | .73 release H(l,.24) | .05 |
| 4 | q | GSSG reduction | .75 gr H(q,.18) H(h)(1+F) | .22 |
| 5 | h | NADPH replenishment | .5(1−h)(1+F) | .24 |
| 6 | d | OGG1 excision | .62 ogg H(d,.35) | .14 |
| 7 | b | Downstream BER | .53 finish H(b,.28)(.35+assist H(p)) | .52 |
| 8 | p | PAR production | .52 parp H(n,.22)(H(b,.24)+direct H(request₆)) | .08 |
| 9 | n | NAD⁺ salvage | .52 salvage (1−n)(1+.5 F) | .44 |
| 10 | u | Protein refolding | .34 H(u)(1+F) | .48 |
| 11 | a | Autophagic delivery | .36 H(a) | .34 |
| 12 | i | Inflammation resolution | .4 H(i) | .33 |
| 13 | f | Adaptive induction | .52 H(o+z+u,K)(1−f) | .25 |
| 14 | y | Lysosomal degradation | .39 H(y) | .45 |

F = gain × adaptation × f. The optional contact term uses requested excision **including r₆** as a proxy for engagement before energy allocation. The transfer from d to b uses realized excision. Direct signaling and downstream intermediate sensing are separable hypotheses. No molecular binding affinity is inferred.

## Shared resources

G = pool − l − 2q is free GSH. Shared access sets Gᵣ = G𝚌 = G. With separated pools, Gᵣ = split × pool − 2q and G𝚌 = (1−split) × pool − l. Both resource policies have the same total inventory. Splitting it changes substrate access even at zero carbonyl pulse. Compare the four corners of an interaction before attributing a difference to competition. The model omits GSH synthesis, export and permanent losses.

Energy supply S = energy × [1 − nad/(1+nad) × (1−n)] / (1+1.4m). This is an instantaneous throughput limit. Demand Dⱼ equals the request times unit cost times the work cost multiplier. Divide each grant by the same combined cost to get vⱼ. Every stage enforces 0 ≤ grantⱼ ≤ Dⱼ and total grants ≤ S.

* Proportional allocation scales all requests by min(1, S/ΣD) when demand is positive.
* Equal, priority and burden allocation use min(Dⱼ, λwⱼ). Redistribute spare capacity until total grants equal min(S, ΣD). Weights are one, user priorities, or .05 + H(state) respectively. Burden uses deficits for h and n.
* Dedicated quotas give each process up to S/15 without redistribution. S still responds to the state. Dedicated quotas do not isolate modules from NAD⁺ or mitochondrial feedback.

## Balances

Coefficients named after feedback switches are in the edges object. Define A = adduct H(z), C = .18 H(u) r₁₁. Cargo formation C is an uncharged transfer. Delivery and degradation are charged separately. Let Eⱼ be the pulse amplitude for channel j, and sⱼ = externalⱼ Eⱼ. External settings start at zero. For pool states the external channel can accelerate loss or release.

```text
m′ = .015 + leak H(o) + s₀ − v₀ − .025m
o′ = .04 + oxid E₁ + s₁ + mito H(m) + inflammation H(i) − v₁ − .12o
z′ = .025 + carbon E₂ + s₂ − v₂ − A − .06z
l′ = v₂ − v₃ − s₃ l
q′ = v₁ − v₄ − s₄ q
h′ = v₅ − v₄ − (.045+s₅)h
d′ = .012 + dna E₆ + s₆ + oxidation H(o) − v₆
b′ = v₆ + .008 + s₇ − v₇
p′ = v₈ − (.78+s₈)p
n′ = v₉ − v₈ − (.038+s₉)n
u′ = .025 + A + .07 H(o) + s₁₀ − v₁₀ − C
a′ = C + s₁₁ − v₁₁
i′ = .012 + damage H(b+u,K) + cargo H(y,K) + s₁₂ − v₁₂ − .06i
f′ = v₁₃ − (.24+s₁₃)f
y′ = v₁₁ + s₁₄ − v₁₄
```

The graph shows selected signed fluxes. A composite flux is split in proportion to the contributing terms using the realized allocation. The NAD⁺ supply arrow shows the capacity difference relative to n = 1 at the current m. Combined damage and induction arrows have multiple inputs. Edge values are instantaneous contributions. A switch experiment also includes all subsequent feedback.

## Integration and inference

The initial state is (.06, .055, .02, 0, 0, .90, .05, .015, .05, .93, .07, .05, .045, .08, .04). Default pulses occupy [3,5) and [10,12). Overlaps add. With input variation enabled, multiply the count in each half-unit bin and channel by exp(σⱼ Z − σⱼ²/2), with σⱼ equal to variation times channel sensitivity and Z a seeded standard normal draw. Matched pairs and cells use common draws. This is piecewise constant forcing. A grid represents one draw per condition and gives no population uncertainty.

Classical RK4 holds the interval input fixed through its final stage. Steps of .05, .025 and .0125 align with every pulse boundary. Outputs use the current interval's forcing and trapezoidal integration, including for displayed rates. Rates can jump at boundaries. Check refinement for extreme settings. Invalid states stop a run without clipping. h, n and f are bounded by one. Negative values, inaccessible pools, nonfinite or excessively large states invalidate a pair.

For each statistic Y and scenario, the interaction is

**I(x,y) = Y(x,y) − Y(x,y₀) − Y(x₀,y) + Y(x₀,y₀)**

where x₀ and y₀ are the axes' lower bounds. Some bounds are positive. Missing corners give missing interactions. The display can show I for either scenario, Iₐ − Iᵦ, the original outcomes, or their paired difference. A large interaction can reflect saturation, resource competition or feedback. Its sign depends on endpoint, scale and reference. DNA burden is the unweighted sum d+b. Neither its weighting nor the rate parameters have been calibrated.

[Benchmark tables](BENCHMARKS.md) · [Checks](VALIDATION.md) · [Scientific context](LITERATURE.md)
