# Dynamical analysis · methods and validation

[Findings](DYNAMICS.md) · [Browser application](dist/index.html#dynamics/decline) · [Test script](tests/dynamics.sh)

## Scope and reproducibility

Session three preserves the network equations, rate constants and initial conditions in [NETWORK.md](NETWORK.md). Simulations use deterministic RK4 with step 0.025, 961 time samples, trapezoidal integrals, no input noise and proportional allocation unless stated otherwise. The resource wrapper is in [reserves.js](src/reserves.js). The network and original Simulator retain their own schema versions. The new workspace exports a 3.0.0 JSON snapshot with settings and the current results. It does not import those snapshots.

Use system Python 3.9+ with `python3 -IS build.py` to embed the verified data, numerical code and UI into dist/index.html. The full macOS reproducibility command is `bash tests/dynamics.sh`. This takes several minutes and regenerates the archived v3 outputs. Run it on a working copy if retaining a pristine manifest. Original session checks remain in tests/check.sh, tests/network.sh and tests/reversals.sh. The third-session components ran individually during development. The wrapper was syntax checked.

## Boundaries

For each of 13 capacity configurations, scan each of five one-dimensional comparisons from 0 to 3 in steps of 0.25. Subdivide the initial interval into eight pieces. Ignore reference zeros and differences below 10⁻⁹ in the initial scan. Bisect opposite signs eight times. The resulting widths are about 0.000977 or 0.000122, subject to refinement below. A missed crossing between same-sign points remains possible. The original v2 analysis used different brackets and ten bisections. Midpoint rounding can differ within resolution.

For the combined response, take four matched runs at each carbonyl and DNA combination. The 7 × 7 dose grid includes carbonyl input 0–3 by 0.5 and DNA input 0–2.4 by 0.4. The DNA input 1.1 case is evaluated separately. The work-cost control retains the chosen energy ceiling but scales all channel costs to 0.1. For the interaction sign along the capacity axis, sample 0.4–1 every 0.05 with ten bisections. For the supplemental PARP1 = 0.2 probe, sample every 0.025 with seven bisections and check both bracket ends at half step. This follow-up was selected after inspecting the primary sweeps.

The numerical audit comprises 62 parameter crossings, four joint exposure crossings and three supplemental direct-signal crossings. An independent midpoint implementation, with step 0.005 in the main audit, agreed at both ends of 65 of the first 66 intervals. The all-40%, low-carbonyl direct comparison disagreed at PARP1 = 0.1669921875. At that value RK4 with step 0.025 gave +0.000032, while step 0.0125 gave −0.000022. The [refinement table](benchmarks/dynamics/refinement.csv) uses three timesteps in each method and supports a widened interval of 0.1668701171875–0.1671142578125 across all six calculations. The archive retains the earlier bracket and disagreement. The three supplemental crossings also agree at step 0.00125 in the independent implementation. Checked intervals are numerical brackets under a specific model. They give no statistical or biological confidence limits.

## Linear operators

[Implementation](src/dynamics.js) · [Independent checks](python-reference/operator_check.py)

The network Jacobian J is a finite difference of all 15 realized rates including the resource allocator, holding the current pulse segment fixed. Perturbations are 10⁻⁵ max(1, |x|), symmetric where possible and one-sided at a state boundary. Slack equals supply minus total requested work. At the allocation switch the differential may fail to exist. The linear shear control uses J = [[−1,b],[0,−1]].

The local model is ż = Jz + Bu, y = Cz. B is one coordinate vector and C selects a measured state. With F(t) = exp(Jt), evaluate

* Wc = ∫ (FB)(FB)ᵀ dt
* Wo = ∫ (CF)ᵀ(CF) dt
* G(t) = √λmax(FᵀF).

Use a scaled Taylor exponential with squaring, 48 equal intervals, Simpson quadrature and cyclic symmetric Jacobi eigendecomposition. The reported gain is the maximum over 49 times. Its right singular vector is the direction of maximum total norm amplification. The numerical abscissa is the largest eigenvalue of (J+Jᵀ)/2. Non-normality is quantified by the Frobenius norm of JJᵀ−JᵀJ. Positive gain at a driven point cannot establish asymptotic instability. Scaling state variables changes these diagnostics.

Reachability and observability ranks use the corresponding Gramian eigenvalues above 10⁻⁹ of the largest. From zero initial deviation, the energy for a unit output target j with unconstrained other states is 1/Wcⱼⱼ where resolved. The unit state energy uses the truncated pseudoinverse and is withheld if the discarded projection exceeds 10⁻⁶. These additive input channels are mathematical probes without biological dosage units.

Independent RK4 quadrature of the network impulse and adjoint responses at full and 60% capacity agrees with the displayed Gramians within 5.32 × 10⁻⁷ in maximum entry error. The shear peak was compared to the analytic singular gain exp(−t)(√(4+b²t²)+bt)/2 and the two Gramians against exponential moments.

## Probability, passage and action

The stochastic benchmarks are scalar diffusions with drift −V′ and noise amplitude √(2D), reflected on [0,1]. Use V = 0 for Brownian motion, V = (x−0.25)²/8 for the restoring model, and V = 4[(x−0.5)²−0.0625]² for the double well. These assumptions define an autonomous stochastic system. A deterministic pulsed network with hidden states does not supply those conditions.

For grid spacing h = 1/40, let cell weight w equal 1 internally and 1/2 at reflecting endpoints. Set adjacent rates Lᵢⱼ = (D/h²) exp[(Vᵢ−Vⱼ)/(2D)] / wᵢ and choose row sums zero. The reversible weights πᵢ are proportional to wᵢ exp(−Vᵢ/D). A stable lazy chain uses P = I + Δt L with Δt = 0.46/max(−Lᵢᵢ). Comparisons at the same step count can span different elapsed times, shown in the diagnostic table. This discrete time approximation is not the exact exponential of L.

Probability vectors advance under Pᵀ. The Koopman operator on state observables is P. Symmetrize by diag(√π) P diag(1/√π), solve for eigenvectors and undo the similarity transform. The first three nonconstant right eigenfunctions have unit stationary RMS. Mode decay times are −Δt/log λ. Comparisons of signed eigenfunctions use a common orientation at the left endpoint.

Between user-selected absorbing sets, Lq = 0 with q = 0 below and 1 above. Cumulative edge resistance 1/(πᵢ Lᵢ,ᵢ₊₁), normalized over the interior, gives q. Mean first-passage time m solves Lm = −1 below the upper set with reflection on the left and m = 0 at the upper set. Summing resistance times cumulative stationary mass gives m. The survival curve removes paths on first entry into the upper set. The committor and the passage time have different lower boundary conditions. See [Metzner, Schütte and Vanden-Eijnden, Transition Path Theory for Markov Jump Processes](https://epubs.siam.org/doi/abs/10.1137/070699500).

The action estimate from x = 0.25 sums uphill increments of V along the one-dimensional path. For noise √(2D), this corresponds to the minimum of ¼∫|ẋ+V′|² dt with speed 1/D. It remains flat downhill past a saddle, unlike V itself. In the double well the left barrier is 0.015625. The plot divides the action and potential by D and shifts negative log stationary density to the same origin as V/D. Their agreement for this discretization follows from detailed balance. No general high-dimensional minimum-action optimizer is claimed. For background on normalization and minimum action see [Grafke and colleagues on quasipotentials](https://arxiv.org/abs/1309.5175).

Analytic checks include q = (x−a)/(b−a) in the Brownian interior, m = (b²−x²)/(2D) below the upper set, reflected cosine modes, mass conservation, harmonic residuals and symmetry. Independent Python tridiagonal solves and continuum quadrature use 20, 40 and 80 intervals. At x = 0.5, D = 0.012, the double-well passage-time relative error falls from 0.748% to 0.190% to 0.048%. These errors apply to this benchmark configuration only.

## Prospective warning benchmark

[Source](src/warnings.js) · [Held-out results](benchmarks/dynamics/warnings.csv)

The benchmark comprises eight synthetic families, 48 paths per family in each of training and evaluation. Use independent seeds with offsets of 100000 for the test set and 1000 by family. The training ramp reaches 90% of the test amplitude. Each Euler path has 192 observations at spacing 0.25. A noisy second channel relaxes toward the first. The default double-well drift is 2.5(x−0.2)(x−0.6)(1−x). The variations cover a tilt toward a fold, increasing process noise, increasing measurement noise, a translating setpoint, seasonal forcing, red external forcing, stationary switches and declining repair. These scalar experiments are independent of the 15-state model.

Five 64-sample windows end at indices 63, 79, 95, 111 and 127. A single forecast per path uses only the last window and a training 80th-percentile cutoff. A positive requires three consecutive latent values above 0.7 wholly within samples 128–191. No path is removed based on its outcome. Continuing impairment is included. Lead time uses the first sample in the qualifying run, measured from 127, conditional on a true positive.

CSV method IDs 0–11 follow this order. Variance, lag-one autocorrelation, AR(1) recovery time with correlation clipped to [0.001,0.999], skewness, fraction of spectral power in the first three nonzero Fourier bins, threshold-crossing fraction, two-channel correlation, largest covariance eigenvalue, two-channel RMS fluctuation times absolute correlation, mean latent drift slope, mean log absolute Euler stretch per unit time, and fraction above 0.55. The two slope-based diagnostics require latent information. The two-channel variability index is a proxy. It is not a fitted biomarker.

ROC and precision–recall curves pool tied scores. Brier scores use smoothed empirical probabilities from training quintiles applied to test paths. Ties can produce empty bins. The browser reports Wilson intervals for recall and false positive rate. AUC comparisons use the same trajectories, so differences between methods are paired. The default seed is 7381. No indicator was selected on a separate external validation set.

## Files

* **benchmarks/dynamics/reserves.json.gz** and **low.json.gz** retain run-level summaries for 4,476 cached evaluations across both screens, including repeated conditions. Each key gives preset, carbonyl, oxidation, lesion pulse, pool, OGG1, PARP1, split flag and direct strength. The enclosing record holds the three capacity multipliers.
* **combined.json.gz** holds all 156 four-arm control trajectories with 961 samples and 15 states. **joint-grid.csv** holds 637 dose combinations across 13 settings for all 31 outcomes. The separate DNA 1.1 point is in **combined.csv**.
* **atlas.json**, **boundaries.csv** and **replication.csv** retain the first-pass results. **verified.json** and **verified-boundaries.csv** include the single widened interval. **disputed.json** and **refinement.csv** document the recheck.
* **thresholds.json**, **resource-path.json**, **reserve-path.csv** and **decline.json** contain capacity scans and crossing diagnostics. The archive stores summaries for search trials and full paths for the designated controls.
* **operators.json.gz** holds chain matrices, eigenfunctions, local operators, shear controls, test names, trajectories, windows, classifications and curves. **operator-checks.json** contains 123 independent Python comparisons. The numerical JavaScript suite has 61 assertions. The SVG figure is regenerated by **python-reference/figure.py**.
