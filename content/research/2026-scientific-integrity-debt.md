---
title: "Scaling Ambition or Scaling Output? Agentic AI and Scientific Integrity Debt in Water Science"
slug: scientific-integrity-debt-2026
date: 2026-12-08
year: 2026
category: research
tags: [AI, research-software, reproducibility, scientific-integrity, AGU]
people_mentioned: [jordan-read]
partners: [University of Calgary, U.S. Geological Survey]
awards: [nsf-2535162]
image:
  src: /story-images/2026-scientific-integrity-debt.png
  alt: "Bar chart of hydrology software releases per quarter on Zenodo with GitHub source, 2024 to 2026. About 100 a quarter through 2024 (103 in the first quarter), rising slowly through 2025, then about 300 in the second quarter of 2026, about 490 in the third, and 598 in the fourth quarter through November 30, with a dashed box marking about 900 if the pace holds."
  caption: Hydrology software releases per quarter, from the talk. The last bar is October 1 to November 30, 2026.
  fit: contain
published: true
excerpt: "At AGU 2026, Jordan Read, Martyn Clark and Alison Appling described scientific integrity debt: the cost the field pays when work is released faster than it can be checked. Hydrology software releases rose nearly sixfold since early 2024, while code released with no tests grew about fivefold."
---

At the AGU Annual Meeting on December 8, 2026, CUAHSI CEO [Jordan Read](/about/team/jordan-read) gave a talk with Martyn Clark of the University of Calgary and Alison Appling of the U.S. Geological Survey (session IN24A-05). The title asked whether AI agents are scaling the field's ambition, or only its output.

## Scientific integrity debt

The talk defined scientific integrity debt as the long-term liabilities that build up when scientific work is released faster than anyone can establish that it is correct, adequate, understood, reproducible and sustained. Like technical debt it has a principal (the scrutiny that no longer comes with the work) and interest (errors, rework and upkeep, paid each time others build on it). Unlike technical debt, the person who takes it on is not the one who pays: the field is. The talk measured two of the five areas, correctness and stewardship.

## What the numbers show

- **Production has accelerated.** Hydrology software released on Zenodo with source on GitHub went from 103 releases in the first quarter of 2024 to 598 in October and November 2026 alone, nearly six times as many. Releases from a single committer rose from 57% to 85% of the total.
- **Verification has not kept up.** Code released with no tests grew from about 0.47 million lines a quarter in 2024 to about 2.35 million this quarter, and 64.5% of downloads went to releases without test files.
- **One codebase, one steward.** In one open-source hydrological modeling project, the number of model integrations rose from 7 for most of 2025 to 31 by mid-2026, and 97% of commits came from one person.

## Paying it down

The talk proposed two ways to pay the debt down. The first is to borrow less at release: tests, including simple "laugh tests" of physical sense for process models, modular code others can follow, and disclosure of AI use with a second reviewer. The second is to pay it down together: people and agents verifying others' work, shared benchmarks and test libraries, and credit for reproducibility work. CUAHSI is acting on it through materials, training, guidelines and community forums.

The ask to the room: spend some of your time, or some agent time, verifying work you didn't produce.
