# What does feedback buy under a fixed maintenance budget?

**Rules using only delayed, noisy biomarkers beat both fixed resource restoration and fixed enzyme enhancement on average.** Timing alone captured most of the gain. The strongest additional signal in this simulation was the amount of work already spent. None of these results establish a biological treatment effect.

[Open the simulator](dist/index.html#cohorts/trial) · [Study design and data dictionary](COHORT_METHODS.md) · [Rules](benchmarks/cohorts/rules.json) · [Estimates](benchmarks/cohorts/policies.csv) · [Differences](benchmarks/cohorts/contrasts.csv)

## The comparison

Each of 384 new virtual organisms faced two matched episodes. Each policy received the same stress history, a ceiling of 7.252 work units and an added capacity of 0.30 in each of six time blocks. The untreated arm received no added capacity. The primary score averages percentage reductions in four damage areas relative to that same episode untreated. Positive scores favor the intervention. All quantities are dimensionless.

| Policy | Area saved | Final score | Work exhausted | All 8 checks passed |
|---|---:|---:|---:|---:|
| Work meter only | **9.25%** | −3.10% | 93.2% | 21.1% |
| Meter and biomarkers | 8.99% | −1.56% | 87.9% | 27.1% |
| Biomarkers only | 8.48% | −0.18% | 80.9% | 36.2% |
| Time only | 8.29% | +0.46% | 80.6% | 34.5% |
| Fixed 75% mitochondrial reserve, 25% GLO2 | 6.86% | −7.00% | 91.4% | 18.5% |
| Fixed mitochondrial reserve alone | 6.46% | −11.13% | 96.1% | 12.4% |
| Best fixed plan in training, 25% mitochondrial reserve and 75% GLO1 | 5.94% | +1.10% | 69.7% | 32.3% |
| Best resource plan in training, 50% NADPH and 50% mitochondrial reserve | 5.69% | −3.79% | 80.2% | 27.0% |
| Fixed equal shares of NAD⁺ salvage, NADPH and mitochondrial reserve | 3.87% | −3.33% | 74.6% | 29.0% |
| Best enzyme plan in training, GLO1 alone | 2.93% | +2.61% | 54.4% | 15.8% |
| Fixed 25% BER, 25% GLO1, 50% GLO2 | 1.73% | +2.12% | 54.4% | **78.9%** |

The eight checks require no increase in any of the four areas or four final levels relative to untreated. The last two columns count episodes. The fixed winners were selected before testing. Several other fixed plans overtook the training winner when the population changed. The work meter has exact, immediate access to the work ledger. It has no observations of damage or future pulses.

## Separate the value of timing from the value of measurements

The biomarker rule beat the resource plan by **2.79 percentage points** (95% paired bootstrap interval 2.46 to 3.10) and GLO1 by **5.55 points** (5.05 to 6.04). Its advantage over the best fixed training plan was **2.54 points** (2.23 to 2.84), with 298 wins in 384 organisms.

Against a learned schedule using the clock alone, that margin shrank to **0.19 points** (−0.07 to 0.45). The biomarker rule won 192 times, lost 181 and tied 11. The data are compatible with a small benefit or a small cost. It did beat a replay of another organism's decisions within the same exposure group by 0.70 points (0.40 to 1.01). Personalizing the decisions helped relative to that control.

The meter improved on the schedule by **0.96 points** (0.66 to 1.27) with 251 wins, 125 losses and eight ties. Combining both signals gained 0.70 points (0.44 to 0.97) over timing and trailed the meter by 0.27 points. A small training set, limited decision rules and the chosen cost function can all affect these rankings.

![Paired differences across exposure groups](dist/cohorts.svg)

## Who benefited?

| Exposure, 96 organisms each | Fixed training winner | Fixed resources | GLO1 | Time only | Biomarkers | Meter | Mitochondrial reserve alone |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mixed stress | 4.44% | 3.71% | 2.56% | 6.13% | 6.06% | 7.15% | 4.52% |
| Carbonyl dominant | 5.65% | 6.20% | 1.99% | 8.81% | 9.03% | 9.05% | 7.95% |
| Lesion dominant | 4.72% | 0.60% | 4.31% | 4.49% | 4.77% | 4.27% | −5.29% |
| Low reserve with later pulses | 8.96% | 12.23% | 2.84% | 13.74% | 14.05% | 16.54% | **18.66%** |

- **Carbonyl stress.** The biomarker rule gained 3.39 points over the fixed training winner. Across the entire test set GLO1 reduced the carbonyl area by 8.37% while increasing oxidant area by 1.67%. The biomarker rule saved 7.58% and 7.50% respectively. This tradeoff is visible when the four outcomes are kept separate.
- **Lesion stress.** Biomarkers gained only 0.05 points over the fixed training winner (−0.51 to 0.62). The work meter trailed the schedule by 0.22 points (−1.01 to 0.49). Mitochondrial investment alone changed sign in this group.
- **Low reserve and late pulses.** This exposure was absent from training. The meter gained 2.80 points over timing (2.09 to 3.47). A simple fixed mitochondrial boost did even better on area. Reserve, timing and stress amplitudes changed together, so this comparison cannot assign the effect to any one of them. Across the first three populations alone, the meter advantage over time fell to 0.35 points (0.01 to 0.68).

## What did the controller do?

All learned policies started with GPx. At times 8 and 12, the meter used cumulative work thresholds of 3.926 and 5.924. At or below the threshold it boosted mitochondrial reserve. Above it the rule switched to GLO1. The biomarker rule used delivered DNA burden at time 4, protein damage at time 8 and carbonyls at time 12. These are descriptive thresholds of a trained simulator, with no physiological units. [Replay the decisions](dist/index.html#cohorts/replay) to compare the delivered readings with the analyst's hidden state.

Small sensing and switching charges left the meter 0.80 points ahead of the charged clock (0.50 to 1.12). Large charges cut the margin to 0.17 points (−0.14 to 0.50) and put biomarker feedback **0.41 points behind** the clock (−0.67 to −0.15). At that price the biomarker rule still beat the static training winner by 1.07 points (0.73 to 1.41).

Giving the frozen biomarker rule perfect instantaneous readings scored 7.77%, below its trained 8.48%. Masking all but the protein sensor scored 8.90%. These are changes to the inputs of one frozen policy. They do not show that adding noise improves an optimally trained controller.

## The endpoint changes the answer

The work meter used up its allowance in 93.2% of episodes. Its normalized final score was **−3.10%** (−4.39 to −1.88) versus untreated. The mean individual changes in final DNA and oxidant burdens were favorable (+6.10% and +2.31%). Carbonyls and protein were unfavorable (−12.93% and −7.90%). The smallest untreated final carbonyl level was about 0.018. Dividing by small values can give disproportionate weight to modest absolute changes.

Adding the final levels directly gives **11.59 with the meter versus 12.08 untreated**. The meter saved 0.49 raw units (0.46 to 0.53), and its advantage over time alone on that scale was just 0.018 units (−0.003 to 0.039). The raw sum gives more weight to large components such as DNA. Neither scale represents measured harm. With the unweighted cumulative sum, mitochondrial reserve alone also moved ahead of the meter, 10.33% versus 9.03%.

[Final components](benchmarks/cohorts/final-components.csv) · [Secondary endpoint checks](benchmarks/cohorts/endpoint-check.csv) · [Episode table](benchmarks/cohorts/episodes.csv)

**Interpretation.** Adaptive allocation was useful for reducing average cumulative burden within this simulation. The incremental case for delayed biomarkers over a good timed schedule is weak. The work meter gives a stronger result when metering is accurate and cheap, particularly during the population shift. A policy intended to protect terminal levels or individual outcomes would need a different objective and fresh evaluation.

## How much of this survives retraining and a different budget?

[Full record](benchmarks/cohorts/extra.json) · [Per-training-set scores](benchmarks/cohorts/retraining.csv) · `bash tests/cohort-extra.sh`

The published comparison trains one set of rules and scores it on held-out
organisms. That tests the rules, not the procedure that produced them. Repeating
the whole pre-specified training on 16 independent training cohorts and scoring
every resulting rule set on one common held-out set separates the two.

| Comparison | Training sets won | Mean difference | Range |
| --- | --- | --- | --- |
| meter over clock | 16 of 16 | +0.91 pp | +0.33 to +2.17 pp |
| adaptive over clock | 13 of 16 | +0.32 pp | -0.42 to +1.58 pp |
| meter over adaptive | 16 of 16 | +0.58 pp | +0.09 to +0.99 pp |
| adaptive over static | 16 of 16 | +2.09 pp | +0.70 to +2.76 pp |
| clock over static | 16 of 16 | +1.77 pp | +0.83 to +2.34 pp |

The ordering is robust and the size of the gap is not. The work meter beats a
good timed schedule on every training set, by between 0.33 and 2.17 points. Delayed
biomarkers beat the clock on 13 of 16, losing by as much as 0.42 points on the other
three, which is consistent with the weak incremental case reported above.

### The shared budget is doing some of the work

Every policy draws on one pooled allowance of 7.252 work units. Demand across the
held-out organisms averages 7.89 units and runs from 3.16 to 17.22, and 53% of organisms
want more than the cap allows. The cap, not the controller, is often the binding
constraint. Giving each organism its own allowance, scaled to keep the same mean
spend, changes the answer:

| Strategy | Shared budget | Its own budget |
| --- | --- | --- |
| meter | 9.29% | 6.64% |
| adaptive | 8.40% | 7.60% |
| clock | 8.34% | 8.03% |
| static | 6.00% | 6.71% |
| resource | 5.75% | 5.59% |
| enzyme | 2.90% | 3.35% |
| mito | 6.36% | 4.61% |

The meter falls from first to behind the clock. Much of its advantage was
spending the allowance that other organisms left unused, which is a real benefit
of pooling but not better timing. Any claim that feedback beats a schedule should
say which of the two it means.

### So does the horizon

| Horizon | Best strategy | Its score | Meter | Clock |
| --- | --- | --- | --- | --- |
| 12 units | mito | 22.50% | 17.27% | 16.33% |
| 24 units | meter | 9.29% | 9.29% | 8.34% |
| 48 units | clock | 4.06% | 2.87% | 4.06% |

Over a short run the fixed mitochondrial plan wins, over the published 24 units
the meter wins, and over a long run the clock wins and the mitochondrial plan
turns negative. The benchmark reports 24 only.

## Other experiments in the same workspace

- **Virtual populations** changes the parameter distribution and threshold. Follow first crossings, persistent impairment, recovery and selection among organisms still below threshold. These are synthetic state events.
- **State inference** compares five filters on an independent system with known hidden truth. Change report lag and a batch shift to examine forecast error and interval coverage.
- **Experimental design** starts with two organisms with identical initial readings and different supply and repair. In the default synthetic pair, one protein observation at time 13 meets the model's 95% discrimination criterion. That test compares two specified possibilities. Estimating two continuous rates is harder. The default noisy grid fit recovered (0.55, 0.75) from (0.55, 0.85). A noiseless replay recovered both exactly on the chosen grid.

The analysis uses one fitted set of rules, 96 training organisms and a specified mixture of four test populations. Intervals describe variation across simulated test organisms, conditional on these choices. They exclude uncertainty about biology, training seeds, mechanism selection and model structure. The comparisons are exploratory. See [the methods](COHORT_METHODS.md) for controls, the discarded pilot and reproduction instructions.
