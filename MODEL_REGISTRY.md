# Model registry · 7.0.0

[Reserve and repair calibration](CALIBRATION.md) adds cofactor ceilings, an age-dependent defense gain and alternative nuclear and mitochondrial BER links. The primary outcome is total post-challenge damage relative to a reserve-matched control. The injury fit, repair assay and stress projections are distinct endpoints.

[Calorie restriction](RESTRICTION.md) extends the proportional molecular model with a fast nutrient response, a slower paid defense and work ledgers. It compares prior and sudden restriction under identical challenges. All kinetics are illustrative.

[Session five](COHORT_METHODS.md) uses the 15-state model with a cumulative work ledger for virtual trials, population summaries and experiment design. A distinct scalar state-space model supplies the filter benchmark. These are synthetic illustrations. The trial policies operate directly on delivered readings or work, independently of the filter benchmark.

[Session four](CONTROL_METHODS.md) adds capacity investment, a metered work allowance, an auxiliary cell-burden proxy in the scheduled protocol and a controlled version of the scalar chain. The 15-state network and the scalar chain retain their own state spaces.

[Session three](DYNAMICS_METHODS.md) adds local linearizations of the existing network, reflected Brownian, restoring and double-well Markov chains, and eight synthetic warning experiments. All are dimensionless.

| Model | Evidence | States | Input | Scope |
| --- | --- | --- | --- | --- |
| ou | Analytical | x | +s | Constant-coefficient benchmark, optional setpoint and noise trends |
| cubic | Analytical | x | +s | Gradient drift with two stable roots and stochastic threshold hits |
| fold | Analytical | x | −s | Local normal form, optional approach to fold, explicit stopping boundary |
| shear | Analytical | x, y | +s in y | Upper triangular linear benchmark with directional amplification |
| damage | Illustrative | x, d, r, a, e | +as s, +ed ps s | Saturating repair, feedback, adaptation and resource costs |
| paradox | Illustrative | x, y, r | +s, +0.7s, resource loss | Separate deterministic ranking experiment |
| [network](NETWORK.md) | Illustrative | 15 states, free GSH by balance | Pulsed inputs, optional seeded variation | Carbonyl competition and DNA repair with 11 adjustable couplings and 5 energy policies |

Analytical describes the benchmark structure. Driven, noisy and time-varying runs use numerical integration. Literature-derived would require a documented equation reproduction, and this release still has no entries in that category.

**Empirically calibrated now has one entry.** The calorie restriction layer over the
15-state network is fitted to observations and belongs in the table in its own right:

| Model | Evidence | Fitted against | Free parameters | Scope |
| --- | --- | --- | --- | --- |
| [damage-driven defense](CALIBRATION.md#does-a-mild-dose-first-protect) | Switchable, off by default | The same five mouse doses, refitted with it on | One fitted gain (0.10, interval 0.00 to 0.60, zero not excluded) and one assumed half-saturation | Whether a mild dose before a larger one protects; nothing published here uses it |
| [restriction response](CALIBRATION.md) | Empirically calibrated | Mouse serum urea at five restriction levels; two rat age contrasts at 35% | Two gains, plus one coefficient per repair assay, each matching a single reported fold change by construction | Protective window against sustained or refed restriction in a simulated kidney cell |

Everything that layer sits on remains synthetic. The roughly 16 shape constants of
the restriction model and the 59 rate coefficients of the network were chosen, not
measured, and `tests/robustness.js` reports how much the published window limits
move when they are allowed to vary within what the data still permit. The fitted
gains also absorb a protein-restriction contribution of unknown size, because the
source diet reduced protein along with energy.

The remaining coefficients in the table above are synthetic.

The supplied engineering coefficients are in `src/models.js` as `base` and in experiment 13. The opening experiment changes βr from 0.5 to 1.2 and γₓ from 1.5 to 2.32, sets process noise to 0.1 and uses unequal initial reserves. All other opening parameters match across groups. The four-organism model uses [k,R,θ,b] equal to [1,.94,.86,.12], [.35,.94,.86,.12], [1,.24,.86,.12] and [1,.94,.34,3].
