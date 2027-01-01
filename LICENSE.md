# Licence and reuse

Two licences, split by what a file is. Copyright (c) 2026 InquilineKea.

| Licence | What it covers |
| --- | --- |
| [MIT](LICENSE) | The code: `src/`, `tests/`, `tools/`, `python-reference/`, `.github/`, `build.py`, `index.html` |
| [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | The writing and the figures: every `.md` file in the repository root, `benchmarks/cohorts/README.md`, and the `.svg` files in `dist/` |

`dist/index.html` is the whole lab built into one file, so it contains both. Its
code is MIT and its prose and figures are CC BY 4.0, the same terms as the
sources it is built from.

The benchmark records under `benchmarks/` are measurements and computed output
rather than authored work: the `.json`, `.json.gz` and `.csv` files, and
`SHA256SUMS`. Use them freely with attribution, which is what CC BY asks for
anyway. The one exception is described below.

In short: reuse a solver without obligation, and credit the writing.

## The separate question: the digitized data

`benchmarks/calibration/measurements.json` holds numbers read off published
figures in papers that are not ours:

| Source | Status |
| --- | --- |
| Robertson et al. (2015), J Nutr | Open access, CC BY in the publisher's terms at the time of writing |
| Andrianova et al. (2018), Cells (MDPI) | Open access, CC BY |
| Andrianova et al. (2020), Aging | Open access, CC BY |
| Stuart et al. (2004), FASEB J | Not open access; only summary values and the fold changes are used, no figure is reproduced |
| McReynolds et al. (2021), Cell Systems | Open access |

Measurements themselves are generally not copyrightable, and what is stored
here are coordinates and group means rather than the images. The image files
are referenced by URL and hash, never copied into the repository. The
underlying measurements belong to the original authors and are cited in place;
the digitization is ours and carries the CC BY terms above.

A reader who wants to reuse the measurement record should cite the original
papers, not this repository.
