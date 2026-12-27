# Biological assumptions

## Network

The [network](NETWORK.md) lumps compartments and intermediates. GSH becomes temporarily inaccessible during carbonyl detoxification. NADPH supports reduction of GSSG. PAR synthesis draws on a separate NAD⁺ stock. The two stocks interact through energy allocation and maintenance. The model does not conserve all chemical species. Only selected transfers have explicit balances.

The direct OGG1 term, PAR assistance to BER, energetic costs, inflammatory coupling, adaptive response and relative timescales are hypotheses. Total DNA burden counts an oxidized base and a downstream intermediate equally. Inspect both terms before drawing conclusions about repair. Carbonyl adduction removes free substrate at a possible cost in damaged protein. GSH partition changes baseline availability. These choices can change the ordering of scenarios. No enzyme activity is inferred from a variant or a clinical measurement.

## Simulator

The primary observable is the first model coordinate. Other variables are visible to the simulator even when a hypothetical analyst would not see them. Equal initial dysfunction and damage do not require equal derivatives. Neither initial state is assumed to be at a steady state.

The five-state model is an open system. Stress drives dysfunction and damage production. Reserve and adaptation damp dysfunction. Saturable repair requires reserve, energy and damage substrate. Energy recovers toward a normalized capacity while dysfunction, adaptation and repair consume it. Reserve increases through energy-dependent replenishment and falls through damage-associated demand and baseline loss. Adaptation depends on activation and decay. These abstractions have no measured flux units or fitted tissue parameters. They omit explicit molecules, individual repair pathways, cellular turnover and anatomy.

A finite-horizon crossing, exit or low return probability has only the operational meaning in the selected model. No experiment establishes a critical transition in a person. A measured association with age would require independent evidence, prospective evaluation, alternative explanations and calibration. The application makes no clinical, genetic, treatment or longevity recommendations.
