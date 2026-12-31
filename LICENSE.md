# Licence and reuse

**No licence has been chosen yet.** Until one is, default copyright applies: the
code and text here are readable, but nobody else has permission to copy, modify
or redistribute them. That is almost certainly not what is wanted for a lab
meant to be reproduced, so the two drafts below are ready to adopt. Picking one
is the owner's decision, not the auditor's.

## Draft A, the usual split for work like this

* **Code** (`src/`, `tests/`, `tools/`, `build.py`, `python-reference/`): MIT.
  Short, permissive, imposes nothing on anyone who reuses a solver.
* **Prose and figures** (the Markdown reports, the SVGs in `dist/`):
  Creative Commons Attribution 4.0. Reuse with credit.

To adopt it, add a `LICENSE` file with the MIT text and the chosen copyright
line, and replace this file with a short note recording the split.

## Draft B, one licence for everything

Apache License 2.0 over the whole repository. Slightly longer, adds an explicit
patent grant and a requirement to state changes. Simpler to administer than a
split when code and prose are quoted together.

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
are referenced by URL and hash, never copied into the repository. Whichever
licence is adopted should still say that the underlying measurements belong to
the original authors and are cited in place, and that the digitization is ours.

A reader who wants to reuse the measurement record should cite the original
papers, not this repository.
