---
title: "A Framework for Scoring Software Citation Metadata in Earth Science Repositories"
slug: software-citation-metadata-framework-2026
date: 2026-12-08
year: 2026
category: cyberinfrastructure
tags: [software-citation, FAIR, CodeMeta, research-software, HydroShare, AGU]
people_mentioned: [abner-bogan, irene-garousi-nejad, tony-castronova]
partners: [CSDMS]
image:
  src: /story-images/2026-software-citation-poster-agu.jpg
  alt: "Abner Bogan, in a plaid shirt and conference badge, talks with two visitors in front of his poster, A framework for evaluating software citation metadata in Earth science repositories, in the AGU poster hall."
  caption: Abner Bogan at his poster on software citation metadata, AGU Annual Meeting, December 8, 2026.
  credit: Danielle Tijerina-Kreuzer
  fit: cover
published: true
excerpt: "CUAHSI built a Python framework that scores the FAIRness of research software metadata from CodeMeta records. Applied to 490 models in the CSDMS model library, it found interoperability and reusability scored lowest; a prototype \"FAIR assistant\" aims to help modelers improve metadata before publishing in HydroShare."
---

Software is increasingly cited as a research product in its own right, alongside articles and datasets. Citing it credits its authors and supports review, reproducibility and reuse, but only if the software's metadata says what it is, what it depends on and how to use it. At the AGU Annual Meeting on December 8, 2026, [Abner Bogan](/about/team/abner-bogan), [Irene Garousi-Nejad](/about/team/irene-garousi-nejad) and [Tony Castronova](/about/team/tony-castronova) presented a framework for measuring that.

## How the framework works

The team built a harmonized collection of CodeMeta files, a machine-readable standard for describing research software, from model metadata records in three Earth science repositories, each file checked against a schema. A Python framework then applies one evaluation method per FAIR for Research Software (FAIR4RS) indicator. Each returns a pass or fail with a traceable justification, and a weighting scheme that can be tuned rolls the results into a score for each principle: Findable, Accessible, Interoperable and Reusable.

## What it found

Applied to the 490 models in the [Community Surface Dynamics Modeling System (CSDMS) model library](https://csdms.colorado.edu/wiki/Model_download_portal), the framework compared metadata quality across subject areas. Interoperability and reusability scored lowest everywhere, mostly because records said too little about dependencies, usage, versions and releases.

The team also prototyped the framework as a "FAIR assistant" for researchers who share models in HydroShare and want to improve their metadata before publishing. Simulated edits changed the scores noticeably, but the framework could not capture everything an author might add, such as a well-written README. To fill that gap, the team adapted an AI skill from the Open Modelling Foundation, and future work will test AI skills in HydroShare to guide authors through publishing.

The work builds on CUAHSI's earlier [FAIR for Research Software assessment of hydrologic models](/about/impact/fair4rs-hydrologic-software).
