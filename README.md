# The Resilience Observatory · 6.0.0

An offline lab for exploring how damage, repair and limited resources interact in synthetic biological networks. All parameters and populations are illustrative. The simulator makes no predictions for people.

**[Download the standalone simulator](https://github.com/InquilineKea/biologicalresilienceobservatory/raw/refs/heads/main/dist/index.html)** and open the saved HTML in a browser. You can also download the repository ZIP, extract it and open [dist/index.html](dist/index.html). GitHub's file viewer displays the source. No server, third-party library, account or network connection is needed to run the lab.

## Does calorie restriction increase resistance during deprivation?

The app now opens on **Calorie restriction**. Watch a nutrient signal suppress growth and build a slower, energy-consuming defense. Two simulated cells receive the same pulse at 80% supply. The cell that had time to adapt shows **17.7% less peak excess damage** and needs an **18.1% stronger pulse** to reach the same damage threshold.

Try **No sensing**, then **Deep shortage**. Compare peak resistance with total damage and turn on **Matched start** to equalize all 15 molecular states at the challenge. Select **Induced defense** or **Free GSH** to see how the response changes over time. Select a square in the reversal map to replay its conditions.

![Resistance during a matched oxidant challenge and the cost of deeper restriction](dist/restriction.svg)

[Results, assumptions and equations](RESTRICTION.md) · [Pulse thresholds](benchmarks/restriction/thresholds.csv) · [Reversal brackets](benchmarks/restriction/reversals.csv) · [Heterogeneous cells](benchmarks/restriction/heterogeneity.csv)

The percentages describe synthetic changes in usable energy. They do not specify a human diet. Run `bash tests/restriction.sh` to rebuild this experiment on macOS. The original landing experiment is under **Simulator**.

## Does feedback improve maintenance?

In the held-out simulation, allocation using three delayed, noisy biomarkers reduced normalized cumulative damage by **8.48%** relative to no investment. A fixed resource plan saved **5.69%**, the fixed enzyme plan **2.93%** and a schedule driven by time alone **8.29%**. The biomarker advantage over timing was only **0.19 percentage points** (95% paired bootstrap interval −0.07 to +0.45).

A rule observing cumulative work alone saved **9.25%** on the same 384 virtual organisms. It performed particularly well under low reserve and late stress. The normalized final damage score was **3.10% worse** than untreated, while the unweighted final sum fell from 12.08 to 11.59. The weighting and time horizon both matter.

![Paired results for the biomarker and work-meter policies against a timed schedule across four exposure groups](dist/cohorts.svg)

In **Cohorts**, begin with **Policy comparison**. Switch the controller to **Meter only**, then compare **Lesion dominant** and **Low reserve · late pulses**. Open **Decision replay** to see which readings drove an individual allocation. **Virtual populations**, **State inference** and **Experimental design** let you vary the assumptions independently.

[Session five results](COHORTS.md) · [Methods and reproducibility](COHORT_METHODS.md) · [Paired comparisons](benchmarks/cohorts/contrasts.csv) · [All policies](benchmarks/cohorts/policies.csv) · [Frozen decisions](benchmarks/cohorts/rules.json)

Run `bash tests/cohorts.sh` on macOS to regenerate the fifth session from the simulator. For the app alone, run `python3 -IS build.py`. Reproducing experiments writes new copies of the generated results in place. Keep a separate copy of the original release to compare checksums.

## Maintenance under a fixed budget

[Budget results](dist/index.html#interventions/budget) · [Live allocations](dist/index.html#interventions/allocate) · [Withdrawal](dist/index.html#interventions/release) · [Interactions](dist/index.html#interventions/pair) · [Schrödinger bridge](dist/index.html#interventions/bridge)

Open **Interventions** in [the offline app](dist/index.html). Switch from **Composite** to **Final composite** to see the ranking change. Compare 80% and 82% of untreated work in **Custom allocation**. The investment and resource prices are synthetic assumptions.

[Session four report](INTERVENTIONS.md) · [Figure](dist/maintenance.svg) · [Methods](CONTROL_METHODS.md) · [Comparison table](benchmarks/interventions/comparisons.csv) · [Crossover brackets](benchmarks/interventions/crossings.csv) · [Held-out rows](benchmarks/interventions/held-out.csv)

Run `bash tests/interventions.sh` to regenerate this session on macOS. The standalone page works without a server or external packages.

## Dynamics

[Reserve decline](dist/index.html#dynamics/decline) · [Reserve boundaries](dist/index.html#dynamics/boundaries) · [Combined damage](dist/index.html#dynamics/combined) · [Local control](dist/index.html#dynamics/control) · [Transition paths](dist/index.html#dynamics/transition) · [Early warnings](dist/index.html#dynamics/warning)

Start in **Reserve decline** at 60%. Compare the direct signaling result under low and high carbonyl exposure. Then visit **Combined damage** and **Local control**. These views share capacity, pulse and time settings with each other. **Transition paths** and **Early warnings** are independent stochastic benchmarks.

[Session three report](DYNAMICS.md) · [Equations, verification and data dictionary](DYNAMICS_METHODS.md) · [Four-panel figure](dist/decline.svg) · [Checked crossover intervals](benchmarks/dynamics/verified-boundaries.csv)

The offline application embeds the released numerical summaries. The macOS command `bash tests/dynamics.sh` rebuilds the third-session data and application. To repackage the existing data alone, run `python3 -IS build.py`.

## Molecular network

Start with the [reversal guide](REVERSALS.md) or [four maps](dist/reversals.svg). Each deep link opens a live sweep.

[Carbonyl × GSH inventory](dist/index.html#network/map/pool) · [OGG1 × PARP1](dist/index.html#network/map/bases) · [Shared vs. split GSH](dist/index.html#network/map/oxidants) · [Direct signaling](dist/index.html#network/map/burden)

Open **Network** and choose [Carbonyls & GSH](dist/index.html#network/carbon) or [OGG1 & PARP1](dist/index.html#network/dna). **Try controls** loads six reproducible comparisons across the two pathways. Click an arrow to inspect its signed rate, change a feedback coefficient, then run a **Parameter sweep**. Select a cell to see its four references or load the pair into the time plot.

Read the [experiment guide and equations](NETWORK.md), [results](BENCHMARKS.md) and [verification record](VALIDATION.md). All results are illustrative. The original simulator remains available alongside the network.

[Open the standalone application](dist/index.html) in a current desktop browser. The file contains the interface and worker code. It runs locally, with no package installation, remote database, telemetry or API key. A static host can serve the contents of `dist/` at any base path. An embedding policy must allow inline scripts and styles and blob workers. No public deployment is included.

## A first investigation in Simulator

1. The opening frame is a preview at t = 6. Use the rewind control to inspect t = 0. Both organisms start with dysfunction 0.035, damage 0.055, adaptation 0.04 and energy 0.96. A starts with reserve 0.92 and B with 0.12.
2. **Apply stress** replays a pulse from 3 to 4. Scrub the chart or select another variable. The current state and spectrum follow the cursor. The table of return outcomes covers the complete run.
3. Choose **View full analysis** to inspect censored returns, finite-horizon probabilities, numerical refinement and the Jacobian. The first path in each ensemble is shown.
4. Set B's reserve to 0.92. The paths now coincide. Restore defaults with the circular arrow. Use **Stress protocol → Edit** for repeated or overlapping rectangular pulses.
5. In **Experiments**, try the variance comparison, the fold or the fixed-damping basin experiment. **Paradox lab** has its own model and a three-probe budget. Predict a ranking before comparing a single shock, shortage and brief probe.
6. **Export** saves a portable JSON file. Reimport it to recompute, or import [the opening configuration](benchmarks/opening.json). Local save uses one replaceable origin-specific slot. CSV contains representative paths and paired controls. PNG captures the plotted coordinates. Markdown contains a machine-readable run record.

Time, states, input amplitudes and coefficients are synthetic and dimensionless. The simulator neither estimates a person's physiology nor predicts lifespan. See [assumptions](BIOLOGICAL_ASSUMPTIONS.md), [methods](MATHEMATICS.md) and [validation](VALIDATION.md).

## Build and verification

From this directory, use system Python 3.9+ to run `python3 -IS build.py`. The packager performs only local string substitution. To reproduce the checks on macOS, run `sh tests/check.sh` followed by `bash tests/archive.sh`. They regenerate named benchmark records. The test runner uses the system JavaScript interpreter and only the project's own source. The browser build is independent of those macOS test tools. For the network, run `bash tests/network.sh` to regenerate the two primary grids, control series and Python comparisons. Then use `bash tests/reversals.sh` for the inventory grid, interval searches, figure and independent crossing checks. The two test suites are independent. Before regenerating any files, verify the original release manifest with `shasum -a 256 -c SHA256SUMS`.

[Architecture](ARCHITECTURE.md) · [Models](MODEL_REGISTRY.md) · [Benchmark results](BENCHMARKS.md) · [Reading](LITERATURE.md) · [Next milestones](ROADMAP.md) · [Handoff](HANDOFF.md)
