# The Resilience Observatory · 7.0.0

An offline lab for exploring how damage, repair and limited resources interact in synthetic biological networks. The calorie restriction model uses published rodent group measurements. The remaining kinetics and virtual populations are illustrative. The simulator makes no predictions for people.

**What this is, in one paragraph.** A simulated kidney cell meets the same stress twice, once fed normally and once on less energy. Below some level of restriction the restricted cell takes less damage; above it, more. That crossing point is the protective window, and the question running through every workspace here is how far the window moves when a cell has less to spend. The calorie restriction model is fitted to mouse and rat kidney injury data. Everything else is illustrative: synthetic networks, synthetic populations, and no claim about people, other organs or lifespan.

This release was built with heavy use of an AI coding agent and audited by another. It is preliminary, AI-assisted computational research. It has not been peer reviewed. The code is [MIT](LICENSE) and the writing and figures are CC BY 4.0; [licence and reuse](LICENSE.md) says which files are which, and how the digitized measurements stand.

**[Open the lab in your browser](https://inquilinekea.github.io/biologicalresilienceobservatory/)** (served from `dist/index.html`), or **[download the standalone simulator](https://github.com/InquilineKea/biologicalresilienceobservatory/raw/refs/heads/main/dist/index.html)** and open the saved HTML in a browser. You can also download the repository ZIP, extract it and open [dist/index.html](dist/index.html). GitHub's file viewer displays the source. No server, third-party library, account or network connection is needed to run the lab.

## How much protection survives a loss of reserve?

Start with **DNA repair model**. [Stuart and colleagues](https://doi.org/10.1096/fj.03-0890fje) found opposite effects of long-term 40% restriction on base excision repair synthesis in mouse kidney extracts. Nuclear activity rose about **42%** and mitochondrial activity fell about **30%**. Switch between the two assays to see how each changes the simulated response to stress.

![Projected restriction limits by reserve profile and total burden at 35% restriction](dist/calibration.svg)

With continued restriction and an oxidant pulse, the nuclear model predicts a benefit up to **42.3%** energy reduction in the young reference, **36.0%** with lower NAD⁺ and mitochondrial work, and **23.3%** when the induced response also weakens. At 35%, that last profile has **6.6% more repair capacity** at pulse onset yet **24.7% more cumulative damage**. Restore full supply at the challenge to see the sign change. Each comparison uses the same reserve profile and stress in its full-supply control.

**Those three numbers are much softer than they look.** They are one point in a space of constants nobody measured. Refitting with every such constant moved by a quarter, and keeping only the draws that still fit the rodent data, gives **33.4 to 57.9** for the young reference, **19.1 to 47.4** with older reserves and **3.7 to 40.5** when the response also weakens, all in percent of energy reduction. Read the three headline numbers as the middle of those ranges rather than as cutoffs. [How the ranges are computed](benchmarks/calibration/robustness.csv)

**What survives that test is the ordering, not the cutoffs.** Lower reserves give a narrower window in **93 of every 100** draws that still fit the data, and the weakest profile is harmed at 35% reduction in **90 of 100**. The claim that older reserves *alone* still gain at 35% does not survive: it comes out positive in **55 of 100**, which is a coin toss.

**Energy supply sets the window. DNA repair barely does.** Switching the repair link between the nuclear assay, the mitochondrial assay, the kidney injury fit and no link at all moves the young limit only between **36.9** and **42.8** percent. Moving the supply and network constants inside what the data allow moves it by more than twenty points. The repair assay changes which story you tell about the mechanism; it hardly changes the number.

The crossings are model projections. The rodent kidney injury studies inform the strength of the response, while the extract assays constrain one DNA repair step. The age dependence of that step remains uncertain. The low NADPH setting is a separate sensitivity test.

**Three limits worth knowing before quoting any of this.**

* **The mouse diet was complete, so protein fell along with the calories.** The source study shows protein restriction contributing independently and additively, with leptin partly mediating. This model has one supply term and gives the whole effect to energy. It cannot separate the two.
* **The benefit is wired in, not emergent.** Eating less switches on a defense program whose strength was fitted to the mouse doses. Set that gain to zero and an unchallenged cell gains nothing from eating less at any dose, which the test suite now checks.
* **Hormesis is switchable, and it is off.** As published, a mild stress before a larger one never protects, across pre-doses from 0.05 to 0.75 and gaps of 1 to 12 model units. There is now one switch that lets the cell's own damage drive the same defense program that hunger drives, and with it on a mild dose can protect, by up to 9.4%. It is off in every number in this repository. The five mouse doses mildly prefer a small positive setting, and zero stays inside their interval. See [the calibration report](CALIBRATION.md#does-a-mild-dose-first-protect).
* **Counting mitochondria per gram of tissue closes the older window.** The respiration paper also reports 27% fewer mitochondria per gram in old kidneys. Carrying that through is a named scenario in the app, and under it the older profiles keep almost no window at all. See the caveat in [the calibration report](CALIBRATION.md).

[Calibration report and limitations](CALIBRATION.md) · [Repair results](benchmarks/calibration/repair-effects.csv) · [Mouse doses](benchmarks/calibration/mouse.csv) · [Rat age groups](benchmarks/calibration/rat-comparison.csv) · [Reserve grid](benchmarks/calibration/reserve-cube.csv)

## Does calorie restriction increase resistance during deprivation?

Choose **Time courses** for the earlier synthetic experiment. Watch a nutrient signal suppress growth and build a slower, energy-consuming defense. Two simulated cells receive the same pulse at 80% supply. The cell that had time to adapt shows **17.7% less peak excess damage** and needs an **18.1% stronger pulse** to reach the same damage threshold.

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

[Budget results](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#interventions/budget) · [Live allocations](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#interventions/allocate) · [Withdrawal](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#interventions/release) · [Interactions](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#interventions/pair) · [Schrödinger bridge](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#interventions/bridge)

Open **Interventions** in [the offline app](dist/index.html). Switch from **Composite** to **Final composite** to see the ranking change. Compare 80% and 82% of untreated work in **Custom allocation**. The investment and resource prices are synthetic assumptions.

[Session four report](INTERVENTIONS.md) · [Figure](dist/maintenance.svg) · [Methods](CONTROL_METHODS.md) · [Comparison table](benchmarks/interventions/comparisons.csv) · [Crossover brackets](benchmarks/interventions/crossings.csv) · [Held-out rows](benchmarks/interventions/held-out.csv)

Run `bash tests/interventions.sh` to regenerate this session on macOS. The standalone page works without a server or external packages.

## Dynamics

[Reserve decline](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#dynamics/decline) · [Reserve boundaries](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#dynamics/boundaries) · [Combined damage](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#dynamics/combined) · [Local control](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#dynamics/control) · [Transition paths](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#dynamics/transition) · [Early warnings](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#dynamics/warning)

Start in **Reserve decline** at 60%. Compare the direct signaling result under low and high carbonyl exposure. Then visit **Combined damage** and **Local control**. These views share capacity, pulse and time settings with each other. **Transition paths** and **Early warnings** are independent stochastic benchmarks.

[Session three report](DYNAMICS.md) · [Equations, verification and data dictionary](DYNAMICS_METHODS.md) · [Four-panel figure](dist/decline.svg) · [Checked crossover intervals](benchmarks/dynamics/verified-boundaries.csv)

The offline application embeds the released numerical summaries. The macOS command `bash tests/dynamics.sh` rebuilds the third-session data and application. To repackage the existing data alone, run `python3 -IS build.py`.

## Molecular network

Start with the [reversal guide](REVERSALS.md) or [four maps](dist/reversals.svg). Each deep link opens a live sweep.

[Carbonyl × GSH inventory](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#network/map/pool) · [OGG1 × PARP1](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#network/map/bases) · [Shared vs. split GSH](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#network/map/oxidants) · [Direct signaling](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#network/map/burden)

Open **Network** and choose [Carbonyls & GSH](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#network/carbon) or [OGG1 & PARP1](https://inquilinekea.github.io/biologicalresilienceobservatory/dist/index.html#network/dna). **Try controls** loads six reproducible comparisons across the two pathways. Click an arrow to inspect its signed rate, change a feedback coefficient, then run a **Parameter sweep**. Select a cell to see its four references or load the pair into the time plot.

Read the [experiment guide and equations](NETWORK.md), [results](BENCHMARKS.md) and [verification record](VALIDATION.md). All results are illustrative. The original simulator remains available alongside the network.

[Open the standalone application](dist/index.html) in a current desktop browser. The file contains the interface and worker code. It runs locally, with no package installation, remote database, telemetry or API key. A static host can serve the contents of `dist/` at any base path. An embedding policy must allow inline scripts and styles and blob workers. The lab is deployed at [inquilinekea.github.io/biologicalresilienceobservatory](https://inquilinekea.github.io/biologicalresilienceobservatory/); the page loads one same-origin script, `related.js`, for navigation between the project's pages, and works without it.

## A first investigation in Simulator

1. The opening frame is a preview at t = 6. Use the rewind control to inspect t = 0. Both organisms start with dysfunction 0.035, damage 0.055, adaptation 0.04 and energy 0.96. A starts with reserve 0.92 and B with 0.12.
2. **Apply stress** replays a pulse from 3 to 4. Scrub the chart or select another variable. The current state and spectrum follow the cursor. The table of return outcomes covers the complete run.
3. Choose **View full analysis** to inspect censored returns, finite-horizon probabilities, numerical refinement and the Jacobian. The first path in each ensemble is shown.
4. Set B's reserve to 0.92. The paths now coincide. Restore defaults with the circular arrow. Use **Stress protocol → Edit** for repeated or overlapping rectangular pulses.
5. In **Experiments**, try the variance comparison, the fold or the fixed-damping basin experiment. **Paradox lab** has its own model and a three-probe budget. Predict a ranking before comparing a single shock, shortage and brief probe.
6. **Export** saves a portable JSON file. Reimport it to recompute, or import [the opening configuration](benchmarks/opening.json). Local save uses one replaceable origin-specific slot. CSV contains representative paths and paired controls. PNG captures the plotted coordinates. Markdown contains a machine-readable run record.

The original experiments use dimensionless time, states, inputs and coefficients. The simulator neither estimates a person's physiology nor predicts lifespan. See [assumptions](BIOLOGICAL_ASSUMPTIONS.md), [methods](MATHEMATICS.md) and [validation](VALIDATION.md).

## Build and verification

Regenerate the restriction calibration on macOS with `bash tests/calibration.sh` in a working copy. It reads the archived measurement tables, fits the response, recomputes projections and checks, and rebuilds the standalone simulator.

**The suites no longer need macOS.** Every script calls `osascript -l JavaScript`; `tools/osascript` is a stand-in that runs the same files under Node. Put it first on the path and any suite runs on Linux unchanged:

```
PATH="$PWD/tools:$PATH" bash tests/calibration.sh
```

Results match a macOS run to floating-point noise; the largest difference seen across every suite was about 5e-12. `.github/workflows/ci.yml` uses this to verify the manifest, rebuild `dist/index.html` and run the model checks on every push.

From this directory, use system Python 3.9+ to run `python3 -IS build.py`. The packager performs only local string substitution. To reproduce the checks on macOS, run `sh tests/check.sh` followed by `bash tests/archive.sh`. They regenerate named benchmark records. The test runner uses the system JavaScript interpreter and only the project's own source. The browser build is independent of those macOS test tools. For the network, run `bash tests/network.sh` to regenerate the two primary grids, control series and Python comparisons. Then use `bash tests/reversals.sh` for the inventory grid, interval searches, figure and independent crossing checks. The two test suites are independent. Before regenerating any files, verify the original release manifest with `shasum -a 256 -c SHA256SUMS`.

[Licence and reuse](LICENSE.md) · [Architecture](ARCHITECTURE.md) · [Models](MODEL_REGISTRY.md) · [Benchmark results](BENCHMARKS.md) · [Reading](LITERATURE.md) · [Next milestones](ROADMAP.md) · [Handoff](HANDOFF.md)
