---
title: "HAND-FIM-in-a-Box: Operational Flood Inundation Mapping for the Research Community"
slug: hand-fim-in-a-box-2026
date: 2026-12-09
year: 2026
category: cyberinfrastructure
tags: [flood-inundation-mapping, HAND, cloud-computing, research-to-operations, CIROH, AGU]
people_mentioned: [danielle-tijerina-kreuzer, irene-garousi-nejad, tony-castronova, scott-black]
partners: [CIROH]
awards: [ciroh-a25-0366-s013]
image:
  src: /story-images/2026-hand-fim-jackson-kentucky.jpg
  alt: "Street map of Jackson, Kentucky, with the North Fork Kentucky River's mapped flood extent shaded blue along the river channel and spreading across low ground beside Main Street, Park Road and Old Quicksand Road."
  caption: A flood inundation map for the North Fork Kentucky River at Jackson, Kentucky, during the July 2022 flood, from the talk.
  credit: Danielle Tijerina-Kreuzer
  fit: cover
published: true
excerpt: "CUAHSI packaged NOAA's operational flood inundation mapping method into a containerized, cloud-optimized service researchers can call from their own workflows. On a Kentucky test reach it ran 11.3 times faster with 89% less memory, and generated 92,848 flood maps for the July 2022 flood in about 1.5 hours."
---

Flood inundation mapping (FIM) has become an operational decision-support service at national scale in the United States, mostly built on the Height Above Nearest Drainage (HAND) method. At the AGU Annual Meeting on December 9, 2026, [Danielle Tijerina-Kreuzer](/about/team/danielle-tijerina-kreuzer) presented HAND-FIM-in-a-Box, work with [Irene Garousi-Nejad](/about/team/irene-garousi-nejad), [Tony Castronova](/about/team/tony-castronova), [Scott Black](/about/team/scott-black), Supath Dhital, Manjila Singh, Arpita Patel, Melissa A. Kenney and Sagy Cohen. Its aim runs from operations to research: to make the operational method easy for researchers to use and experiment with.

It is not a new modeling method. It builds on FIMserv, a Python library in the CIROH flood inundation mapping ecosystem that gives access to NOAA's operational HAND-FIM, and moves the remaining setup (computing environment, software, data access, running and tracking jobs) into shared, reusable infrastructure. A [recent review of the gaps between research and operations](/community/news/r2o-hydroinformatics-paper) frames the problem it addresses.

## Four developments

- **Containerized.** A slimmed-down FIMserv runs in a Docker container, the same way on a laptop or in the cloud.
- **Cloud-optimized.** Instead of downloading a whole watershed (a HUC8) to map one river reach, Parquet indexes locate only the data a scenario needs, which is processed in tiles and written straight to cloud storage.
- **Standardized inputs.** A plain JSON file defines an experiment: where (watershed and National Water Model reach), what streamflow, and when. It can be saved, shared, changed and run again.
- **A web API.** Researchers submit scenarios and collect results from their own notebooks and workflows, without installing the mapping software. Results and run records are kept in HydroShare storage.

## Tested on the July 2022 Kentucky flood

For one North Fork Kentucky River reach and 24 hourly timesteps, the cloud-optimized version ran in 1 minute 26 seconds against 16 minutes 12 seconds for the baseline, 11.3 times faster, and cut peak memory by 89%, from 5.79 GiB to 664.8 MiB. Scaled up to 829 river reaches and 120 hourly timesteps around Jackson, Kentucky, it generated 92,848 flood maps in about 1.5 hours.

The goal is to contribute shared, reusable infrastructure to the CIROH flood mapping ecosystem, so researchers can spend their time on the science.
