---
title: Open Hydrologic Model Evaluation Framework
slug: model-evaluation-hackathon-2026
date: 2026-04-01
year: 2026
category: cyberinfrastructure
tags: [modeling, evaluation, ParFlow, NWM, SUMMA, HydroData, open-science]
people_mentioned: [danielle-tijerina-kreuzer, irene-garousi-nejad, tony-castronova]
partners: [Princeton University, University of Arizona]
funding: null
awards: [nsf-2410992-princeton-subaward]
image:
  src: /story-images/2026-model-evaluation-hackathon.jpg
  alt: "A map of the contiguous United States with a dot at each streamgage, coloured by the relative bias of simulated streamflow on a scale from minus 1 (red) to 1 (blue); many gages in the central plains are dark blue."
  caption: Relative bias of ParFlow-CONUS2 streamflow at gages across the United States, water year 2003, from the hackathon's slides.
  fit: contain
published: true
excerpt: A three-day hackathon co-organized by CUAHSI brought together hydrologic modelers to co-design an open, community-driven model evaluation framework, successfully evaluating ParFlow-CONUS, NWM, VIC, SUMMA, and iSnowbal outputs against USGS and SNOTEL observations using shared Jupyter workflows.
---

In late March 2026, CUAHSI research team members [Danielle Tijerina-Kreuzer](/about/team/danielle-tijerina-kreuzer), [Irene Garousi-Nejad](/about/team/irene-garousi-nejad), and [Tony Castronova](/about/team/tony-castronova) co-organized the National Model Evaluation Hackathon at Princeton University in collaboration with researchers at Princeton and the University of Arizona.

The event brought together hydrologic modelers to co-design an open evaluation framework built on interoperable, community-accessible tools. Participants used Jupyter Notebook workflows that use the HydroData data catalog API to evaluate model outputs, including ParFlow-CONUS and the National Water Model, against observational datasets such as USGS streamflow records and SNOTEL snow data.

Key outcomes included the successful evaluation of streamflow from a participant's VIC model, initial integrations of SUMMA and iSnowbal for snow output evaluation, and strong community interest in continuing to develop a shared framework that works across diverse models, datasets, and scientific questions.

The Jupyter Notebook workflows are on GitHub, for example the [National Water Model snow water equivalent point-scale evaluation notebook](https://github.com/hydroframe/cssi_evaluation/blob/main/examples/nwm/nwm_swe_point_scale_evaluation.ipynb).
