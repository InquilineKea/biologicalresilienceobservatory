# Mathematical conventions

The [third-session conventions](DYNAMICS_METHODS.md) cover local Gramians, gain, transfer, Koopman eigenfunctions, committor and passage equations, action normalization and warning classification.

For the 15-state network, see [equations, constraints, pulse conventions and interactions](NETWORK.md). Its matched scenario B is a selected change in the model. The remaining sections describe the original Simulator and Paradox lab.

All quantities are dimensionless. The input s(t) sums rectangular pulses on half-open time intervals. Spacing is onset to onset. Every allowed step divides 0.1. Each challenge runs alongside an unforced reference with identical parameters, initial state and innovations.

## Scalar benchmarks

* OU drift is −k(x−x*−vt)+s. For constant setpoint and diffusion, τ = 1/k, stationary variance = σ²/(2k), and ρ(Δ) = exp(−kΔ). V = k(x−x*−vt)²/2 with time frozen. These exact formulas describe the continuous process. The discrete sampler has finite-step bias.
* Cubic drift is −kx(x−θ)(x−1)+s. V = k[x⁴/4−(1+θ)x³/3+θx²/2]. For 0<θ<1, the unforced deterministic stable roots are 0 and 1. The unstable threshold is θ. Rates at 0 and 1 are kθ and k(1−θ). A threshold hit counts the first sampled challenged x≥θ.
* Fold drift is μ−αt−x²−s. V = x³/3−(μ−αt)x. At positive frozen distance u = μ−αt the stable root is √u and its local time constant is 1/(2√u). The other root is unstable. A pair stops if either path reaches x≤−2. This administrative boundary avoids continuation toward finite-time divergence. It differs from crossing the unstable root.

All potentials integrate the negative **unforced** drift, at fixed time. They need not represent probability density or physical energy.

## Damage, repair and reserve

Let H(z,K,n) = zⁿ/(Kⁿ+zⁿ). The plus signs in production and minus signs in clearance are hypotheses. Code parameter names match the formulas below.

```
dx/dt = −kx x + ad d + as s − ba a x − br r x + g H(x,Kx,n)
dd/dt = ed [p0 + px x + ps s − vr exp(−loss t) r e d/(Kd+d)]
dr/dt = er [rr e(1−r) − cr r H(d,Kr,2) − dr r]
da/dt = ea [ra H(x,Ka,2)(1−a) − da a]
de/dt = ee [pe(1−e) − cx e x − ca e a − cd e r H(d,Kd,1)]
```

x and d are nonnegative. Reserve r, adaptation a and energy e are fractions. A zero slow timescale multiplier freezes both drift and diffusion of that state. The fast surface evaluates unforced drift fₓ on an (x,r) grid at A's current damage and adaptation. Height is log(1+(fₓ/0.1)²), normalized to the sampled maximum each frame. The two projected trails use this same A slice even when B's parameters differ. Color endpoints report |fₓ|. Zero drift can include unstable roots. There is no claim of a five-dimensional scalar potential.

## Noise and observation

The default step takes a classical RK4 drift step and adds a left-end Itô increment. The alternative uses Euler drift. Neither gives fourth-order stochastic accuracy. Scalar noise is additive, with scale σ(1+rise t) where enabled. The linear pair uses independent additive channels. In the repair model, let D = σ diag(x,0.22d,0.3r(1−r),0.3a(1−a),0.3e(1−e)). The conditional covariance of a step is h D[(1−ρ)I + ρ11ᵀ]D. Frozen rows and columns vanish. Each innovation combines a shared normal and an independent normal with coefficients √ρ and √(1−ρ). Observation is the first coordinate plus independent Gaussian measurement error. Measurement innovations are shared between organisms in matched comparisons.

The seeded generator uses 32-bit integer mixing and Box–Muller pairs. Member i starts at (seed + i × 0x9e3779b9) modulo 2³². The sensor uses a separate XOR offset. Changing h changes the sampled Brownian path. Step halving therefore compares noise-free trajectories only. Invalid states terminate a pair with a diagnostic. States are never clamped to hide an error.

## Operators

For the triangular linear pair, ẋ = −kx + by and ẏ = −ℓy + s. The propagator has diagonal exp(−kt), exp(−ℓt) and upper entry b[exp(−ℓt)−exp(−kt)]/(k−ℓ), with limit bt exp(−kt). Gain is the largest singular value maximized on 1,001 uniform samples. The finite-time controllability and observability Gramians use 800 midpoint samples, input (0,1)ᵀ and output (1,0).

The Jacobian uses symmetric differences with steps 10⁻⁵ max(1,|xᵢ|), evaluating the algebraic continuation near domain edges. Triangular matrices use their diagonal. Other matrices use a scaled characteristic polynomial and simultaneous complex root iteration. Unresolved roots are withheld. Near multiple or very ill-conditioned eigenvalues require an independent check. The equilibrium time constant is reported only for autonomous drift with residual norm below 10⁻⁷ and strictly negative spectral abscissa. Instantaneous slopes along driven paths are not asymptotic recovery rates.

## Recovery

Peak, terminal residual and trapezoidal integral use |x_challenged − x_reference|. Peak latency is from the first input. Relative return starts at the first qualifying sample after both peak and final pulse, timed from the final pulse end. The 50%, 90% and 95% criteria use 50%, 10% and 5% of the global peak, sustained over the selected dwell. Missing returns are censored. Zero peak makes relative return undefined.

P(return) measures a separate event. The deviation must stay within the absolute tolerance over the entire terminal dwell after the last input. The grid rounds dwell upward. Fold stops count as nonreturns. Insufficient follow-up makes the denominator unavailable. Solver failures are counted and excluded. The Wilson interval uses the eligible sample size and 1.96 normal critical value. Pointwise bands use outward order statistics at 5% and 95% every 0.1 time unit, conditional on valid and still active pairs. Shared additive noise cancels from paired differences in linear models. Their absolute state can vary substantially even when every paired deviation is identical.

## Paradox lab

With m = min(1,r/0.2), the independent illustrative benchmark uses

```
dx/dt = −kmx(θ−x)(1−x)/θ + s + by + 0.36x(1−x)(1−m)
dy/dt = −1.6y + 0.7s
dr/dt = 0.045(R−r) − (0.3s + cost + 0.055x)r/(0.04+r)
```

Initial state is (0,0,R). The resource shortage applies its cost throughout. Other probes have zero extra cost. The numerical area is a right-endpoint sum over 24 time units. See the exported probe records for amplitudes, widths, counts, spacing and costs. At full capacity and y=0, θ is the unforced scalar threshold. The coupled system's basin boundary need not coincide with it.
