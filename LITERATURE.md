# Evidence and methods library

The four entries indexed by Simulator are context for questions, with independent illustrative implementations. None of them supplies a fitted parameter or implies author endorsement. Search **Methods** by author, title or idea.

**Five other papers do supply fitted parameters**, and they are listed in their own
section at the end of this file rather than here. No author of any paper on this page
has reviewed, endorsed or seen this work.

| Source | Relevance and limits |
| --- | --- |
| T. V. Pyrkov and colleagues, including P. O. Fedichev (2021). [Longitudinal analysis of blood markers reveals progressive loss of resilience and predicts human lifespan limit](https://pubmed.ncbi.nlm.nih.gov/34035236/). DOI 10.1038/s41467-021-23014-1 | Longitudinal fluctuation and correlation analysis motivates the OU comparison. An extrapolation of a population trend does not calibrate this artificial organism or identify its hidden repair mechanism. |
| M. Scheffer and colleagues (2009). [Early-warning signals for critical transitions](https://www.nature.com/articles/nature08227). DOI 10.1038/nature08227 | Motivates the fold illustration. Local slowing depends on the model class. Shifts in noise and forcing warrant separate controls. |
| C. Boettiger and A. Hastings (2012). [Early warning signals and the prosecutor’s fallacy](https://pmc.ncbi.nlm.nih.gov/articles/PMC3497104/) | Conditioning on an observed collapse can distort warning statistics. The crossing experiment retains crossing and noncrossing pairs. It does not constitute a prospective warning classifier. |
| Thomas B. L. Kirkwood (1977). [Evolution of ageing](https://www.nature.com/articles/270301a0). DOI 10.1038/270301a0 | Evolutionary context for maintenance costs. The illustrative energy equation does not test an evolutionary optimization model. |

Library expansion and equation-level reproductions are separate work. The first release does not attempt a comprehensive literature review.

## Molecular network

* [Glyoxalase II review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9686547/) motivates temporary GSH sequestration and its return on hydrolysis. The single conjugate state lumps several species.
* [Glutaredoxin and glutathione redox regulation](https://pmc.ncbi.nlm.nih.gov/articles/PMC7047114/) provides context for NADPH-dependent GSSG recycling.
* [Oxidative base excision repair](https://pmc.ncbi.nlm.nih.gov/articles/PMC3096496/) motivates separating damaged bases from intermediates awaiting completion.
* [OGG1 interaction with PARP1](https://pubmed.ncbi.nlm.nih.gov/22057269/) reports physical interaction and stimulation in the study system. The model's extra engagement signal is an adjustable proxy. Its strength and dependence on requested excision are hypothetical.
* [The taming of PARP1 and its impact on NAD⁺ metabolism](https://pubmed.ncbi.nlm.nih.gov/32199820/) motivates explicit NAD⁺ use. The energy supply function is an independent modeling choice.

## Sources that supply fitted or chosen parameters

These are the measurements the calorie restriction layer is fitted to or calibrated
against. Each is a group summary or a value read off a published figure; the
[measurement record](benchmarks/calibration/measurements.json) holds the source URL,
the image hash and the digitization assumptions for every one. The limits of each are
set out in the [calibration report](CALIBRATION.md).

| Source | What it supplies | Limits |
| --- | --- | --- |
| Robertson and colleagues (2015), *J Nutr*. [Open access](https://pmc.ncbi.nlm.nih.gov/articles/PMC4516761/) | The five-dose mouse series that fits the response gain of 2.06 | One week of restriction, refeeding at surgery, 8 to 13 animals per group. The diet was complete, so protein fell with the calories and the fitted gain absorbs both. Benefit was still increasing at the highest dose tested. |
| Andrianova and colleagues (2018), *Cells*. [Open access](https://www.mdpi.com/2073-4409/7/10/178) | The two rat age contrasts that fit the older gain of 0.46 | Four weeks, refeeding, more than six rats per injured group. The young dose labels conflict between text and figure; the paper's own sentence resolves them, and the restored reading is scored as a held-out check. |
| Andrianova and colleagues (2020), *Aging*. [Open access](https://www.aging-us.com/article/103960/text) | Two held-out contrasts, used for scoring only | Old values appear only in a figure. Post-injury feeding is not stated and is assumed restored. Same research group as the 2018 study. |
| Stuart and colleagues (2004), *FASEB J*. [DOI](https://doi.org/10.1096/fj.03-0890fje) | The two repair fold changes, 1.42 nuclear and 0.70 mitochondrial, each fixing one coefficient by construction | Extract assay with supplied substrate, not lesions cleared in a living cell. One long-term dose only, so the shape of the dose dependence is assumed. The approximate mitochondrial figure covers kidney and brain together. |
| McReynolds and colleagues (2021), *Cell Systems*. [Open access](https://pmc.ncbi.nlm.nih.gov/articles/PMC8678178/) | The old-to-young NAD⁺ pool ratio near 0.70 | Read from a supplementary figure. No significant kidney NADPH loss, so the 70% NADPH setting is a hypothetical sensitivity test rather than a measurement. |
| Renal mitochondrial respiration at 6 and 24 months. [Open access](https://pmc.ncbi.nlm.nih.gov/articles/PMC3759985/) | The mitochondrial work scale, 0.872 per milligram of mitochondrial protein | The same paper's Table 1 reports 27% fewer mitochondria per gram of kidney. Carrying that through gives 0.638 and closes the older window, which is why both scales are offered in the app. |
| Kim and colleagues (2017), *Ann Surg Treat Res*. [DOI](https://doi.org/10.4174/astr.2017.93.4.209) | Nothing. Found while looking for a dose series to fit the damage-driven defense to: three durations of brief renal ischemia before a 30-minute clamp in mice, which is the right design, the right organ and the right species | Not fitted. Group means appear only in a figure, five animals a group, and the gap between the mild dose and the challenge is fixed, so it cannot support a dose fit at the standard the other digitizations here meet. The fitted gain of 0.10 comes from the mouse restriction doses instead, and zero stays inside its interval |
