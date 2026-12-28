# Architecture

The [reserve study](CALIBRATION.md) uses `src/aging.js` for matched interventions, `src/aging-ui.js` for interactive comparison and `src/aging.css` for layout. The optional 23rd state integrates funded base excision repair. The packager embeds `atlas.json` and `repair-atlas.json` from `benchmarks/calibration`. Named curves use stored results when available. Custom curves and missing presets run in a local worker with a synchronous fallback. `tests/calibration.sh` reproduces both tables from the measured inputs.

The static artifact is self-contained so it can be copied to a different machine or a Pages directory. The source is vanilla JavaScript, CSS, HTML and a Python standard-library packager. All integrations run locally in double precision.

| File | Role |
| --- | --- |
| src/restriction.js | Nutrient sensing, growth allocation, defense induction, paired challenge, threshold search and response map |
| src/restriction-ui.js and src/restriction.css | Initial workspace, synchronized time series, background computation and export |
| src/cohort.js | Matched pulses and readings, bounded work, decisions and 15-state kernel |
| src/learn.js | Offline search over block decisions using training organisms only |
| src/population.js | Threshold events, variability and selection |
| src/filters.js and src/design.js | Independent reserve estimator and network measurement planner |
| src/cohort-ui.js | Comparison, individual replay, virtual populations, inference and design |
| benchmarks/cohorts/atlas.json | Frozen rules, paired estimates, uncertainty and stress tests embedded in the HTML |
| src/maintenance.js and src/ledger.js | Capacity investment, matched outcomes, enumerated allocations and metered runtime work |
| src/protocol.js | Intervention schedules, repeated challenge, factorial contrasts and binary attribution |
| src/bridge.js | Discrete KL projection, bounded channel, reference continuation and recurrence |
| src/intervention-ui.js | Five intervention pages, included within the analysis renderer by build.py |
| src/models.js | Model registry, domains, defaults, scalar potentials, versioned input validation |
| src/engine.js | Seeded draws, pulse discretization, integration, matched controls, dwell rules, ensembles and Wilson intervals |
| src/operators.js | Active-coordinate Jacobian, complex eigenvalues, propagator, gain, Gramians, refinement |
| src/experiments.js | Thirteen presets and an independent four-organism challenge |
| src/plots.js | High-DPI Canvas surface, potential, state projection and response charts |
| src/app.js | Playback, controls, live tables, layout and worker lifecycle |
| src/network.js | Versioned network config, allocator, rates, paired scenarios, integration, grid and interactions |
| src/network-guides.js | Six reproducible control configurations |
| src/network-ui.js and src/network.css | Network workspace, SVG graph, time series, resource inspector, grid worker, exports and replay |
| python-reference/network_check.py | Separate midpoint equations for deterministic controls, raw path verification and CSV summaries |
| src/panels.js | Editors, analysis, library, challenge, file interchange and browser storage |
| src/dynamics.js | Matrix exponential, symmetric eigensolver, local operators and reversible scalar chains |
| src/reserves.js | Wrappers for unchanged network dynamics and matched resource comparisons |
| src/warnings.js | Training and held-out signal generator and metrics |
| src/analysis-ui.js, src/decline-view.js and src/analysis.css | Dynamics navigation, synchronized cursors, live comparisons and SVG plots |
| benchmarks/dynamics/verified.json and decline.json | Archived sweep summaries embedded in the HTML |
| build.py | Embeds the same pure numerical sources in the UI and worker, then writes dist/index.html |

The numerical scripts are ordered, DOM-independent sources. A model defines state names, initial state, parameters and an unforced or driven drift. Jacobians use the unforced drift. Add state-specific domains and diffusion in the engine when adding a model. Keep the treatment of frozen coordinates consistent across all three. No external operator code has been linked. These interfaces provide a starting point for sharing code with a sister laboratory.

The UI computes one representative matched pair per group. One cancellable worker computes all ensemble members and emits progress every eight pairs. Starting a new valid comparison terminates the previous worker. No graphics accelerator is required. The surface redraws from the inspected state. The full analysis computes deterministic step halving on demand.

The JSON input is data only. Version, model, state parameters, schedule limits, seed, horizon, step, sample size and observation settings are validated. Extra top-level result fields are ignored on import. A local save is optional. The CSP blocks remote resource loading. User-initiated reading links open the source externally. No personal files or genomic data are required.

The network shares the random generator and integrator with Simulator. Its paired runs expose full rate records on the main thread. A separate cancellable blob worker evaluates grid cells using the same network source, retaining summary statistics. Changing inputs clears the grid. Switching the viewed outcome or statistic reuses its results. Imported data are validated before use and saved outputs are recomputed. The network uses schema 2.0.0. Simulator retains 1.0.0 so earlier run records still load.
