# Handoff · v7.0.0

The initial view and `#restriction` open the [calibrated reserve study](CALIBRATION.md). The nuclear assay is selected by default. Keep the injury fit, extract assays and modeled windows separate in interpretation and in exports. Regenerate with `bash tests/calibration.sh`. The study reads local data and uses system tools only. Keep the unresolved 2018 labels excluded unless corrected source data become available.

## Previous release · v6.0.0

The **Time courses** button and `#restriction/history` open [the matched deprivation experiment](RESTRICTION.md). The original landing view is at #simulator. The v5 network and trial policies remain available. Use `bash tests/restriction.sh` on a working copy. Keep the acute-shortage comparator and separate quiet control for each history, and report both pulse excess and raw burden. The model assumes a benefit from induced defense capacity and charges a cost for it. Its switching points depend on these assumptions.

## Previous release · v5.0.0

[Begin with the cohort report](COHORTS.md) and [reproduction guide](COHORT_METHODS.md). The main result depends on distinguishing fixed, timed and feedback allocation. Retain the time-only policy, the absolute work ceiling, all four outcomes and the original exposure pairs. The work meter is a separate information channel. Keep the low-reserve population separate in every report. A revised objective or sensor design warrants new training and an untouched test set.

The public snapshot omits the superseded pilot and development utilities. The released training scripts reproduce the corrected rule search from generated inputs. All paths within the project are relative. Open dist/index.html for local use.

## Session four record · v4.0.0

Begin with [the report](INTERVENTIONS.md) and [methods](CONTROL_METHODS.md). The default intervention view compares cumulative and final damage under a shared total-work allowance. Unconstrained and paced spending produce different rankings. Keep both constraints, all endpoint columns and the fresh seed set when extending the model. The post-hoc eight-outcome screen is a separate criterion. Endpoints can change sign when the horizon changes.

Run `bash tests/interventions.sh` to rebuild the fourth-session artifacts. The previous release archives are intact. No deployment or external sharing occurred. Next on the roadmap are cohorts, state estimation, uncertainty, identifiability and experimental design. Do not tune and report on the same seed set. All first- and second-session schemas remain unchanged.

## Session three record · v3.0.0

Read [DYNAMICS](DYNAMICS.md), [operator conventions](DYNAMICS_METHODS.md), [network](NETWORK.md) and [validation](VALIDATION.md). Use the Dynamics tab or #dynamics/decline. The two earlier experiment schemas still load through their original workspace. The release preserves local, offline operation. No dependencies were added or public deployment attempted.

The session-three work includes the 15-state local operator analysis, resource and dose sweeps, scalar stochastic transition benchmarks and a held-out warning benchmark. Use verified-boundaries.csv for the 62 parameter crossings. Retain the disagreement in replication.csv and its refinement. The full new reproducibility script is tests/dynamics.sh. The browser was checked across the six views, including settings, time cursor, energy control, JSON snapshot panel and navigation back to the earlier workspaces. The native download dialog is still unverified.

Next planned work is intervention timing and control, including bridge endpoint tests on benchmarks. Keep evaluation of an intervention separate from fitting its policy. In particular, a smaller signed interaction does not imply a smaller absolute burden. Do not transfer the scalar probabilities to the pulsed network without defining a stochastic process and target sets.

## Session two record · v2.0.0

Start with [README](README.md), [NETWORK](NETWORK.md) and [BENCHMARKS](BENCHMARKS.md). This local release ships the second session alongside the original simulator. The one-file app at [dist/index.html](dist/index.html) supports #network/carbon, #network/dna and #simulator. The first release archive was preserved separately.

Network checks cover each process, feedback, shared constraints and the three grid experiments and 21 refined crossings in [REVERSALS](REVERSALS.md). See [VALIDATION](VALIDATION.md). Source, defaults, raw paths, summaries, failure example and reference comparisons are included. The browser exercised the controls, sweeps, inspector, responsive layout and JSON text replay. Native download handling remains unverified. No publication or external sync was performed.

For subsequent work, preserve both input schemas, distinguish single-path interactions from ensemble estimates and keep the four-corner controls. See [ROADMAP](ROADMAP.md) for the next operator and uncertainty work. The release manifest excludes itself.

## First release record · 1.0.0

The first-release simulator is in [dist/index.html](dist/index.html). The release is independent of the surrounding workspace. No external packages or sister-project source were incorporated. No public deployment was made. The source, static HTML, checks, complete benchmark configurations and raw sweep and opening trajectories are together here.

## Working state

Five requested models, 13 guided runs, a separate four-organism challenge, synchronized plots, recovery and operator diagnostics, deterministic seeds, adjustable pulse trains, ensemble uncertainty and JSON replay are implemented. Read [MATHEMATICS](MATHEMATICS.md) and [VALIDATION](VALIDATION.md) before extending the models. Rebuild via the README commands. The raw records use gzip for size.

* The browser showed 64 and 10 final-window returns out of 64 for the opening configuration. The raw arrays reproduced these counts. Changing B's reserve to 0.92 gave identical representative paths and outcomes. Three pulses at spacing five changed the displayed probabilities to 100% and 5%.
* Browser checks covered the desktop, tablet and narrow layouts, all five models, theme switching, phase projection, playback, parameter changes, the challenge budget, solver settings, analysis, local JSON save and restore, importing benchmarks/opening.json through the file chooser and reloading displayed JSON text. An early worker dispatch omission and theme-selector error were fixed and retested.
* The in-app browser's download observation timed out. JSON serialization and reimport worked. Writing downloads through that browser's save dialog and the CSV, PNG and Markdown downloads were not independently confirmed. The export panel also exposes selectable JSON text.
* The static file was verified over loopback. Hosting providers, system-specific GPU performance and other browser engines were not tested. Current run artifacts remain local.
* The library contains four contextual references. No personalized data were read into a simulation. Outstanding larger work is tracked in [ROADMAP](ROADMAP.md).

## Reproducibility

The temporary local preview uses loopback port 8351. The single HTML artifact remains usable independently of the preview server. For another local preview, serve only dist using the system Python standard library. The macOS test runner evaluates the project sources named by the scripts. Use only the listed first-party files as runner arguments. Reruns regenerate results, so retain this release record for comparison. The manifest lists SHA-256 digests for the release files other than itself.
