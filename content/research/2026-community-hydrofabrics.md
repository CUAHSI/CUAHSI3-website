---
title: "Community Hydrofabrics: A Reviewable Path from Research to Operations for the NextGen Water Model"
slug: community-hydrofabrics-agu-2026
date: 2026-12-10
year: 2026
category: cyberinfrastructure
tags: [hydrofabric, NextGen, National-Water-Model, reproducibility, research-to-operations, CIROH, AGU]
people_mentioned: [tony-castronova, irene-garousi-nejad, danielle-tijerina-kreuzer, scott-black, zahraa-alhmood]
partners: [Utah State University, Brigham Young University, University of Alabama, CIROH]
image:
  src: /story-images/2026-community-hydrofabrics-agu.jpg
  alt: "A conference room at the AGU Annual Meeting: Tony Castronova stands at a podium on the left, and a large screen on the right shows the talk's title slide, Reproducible Approaches to Developing Community-Driven Hydrofabrics for Next Generation Hydrologic Modeling Applications, with stacked map layers labelled lakes, nexus, flowpaths and divides."
  caption: Tony Castronova presents community hydrofabrics at the AGU Annual Meeting, December 10, 2026.
  credit: Irene Garousi-Nejad
  fit: cover
published: true
excerpt: "CUAHSI built a versioned, reproducible pipeline for the hydrofabric behind NOAA's NextGen water modeling, with automatic checks and change reports on every community contribution, so improvements from research can be reviewed and handed to operations."
---

A hydrofabric is the set of connected representations of a landscape that a water model runs on: catchments, rivers, the outlets where they meet, and points of interest such as gages, bridges and dams. The U.S. Geological Survey's National Hydrologic Geospatial Fabric is a model-agnostic reference, and the NextGen hydrofabric adapts it for NOAA's next-generation National Water Model framework, which runs many models that share one understanding of the landscape.

At the AGU Annual Meeting on December 10, 2026, [Tony Castronova](/about/team/tony-castronova) presented work with [Irene Garousi-Nejad](/about/team/irene-garousi-nejad), [Danielle Tijerina-Kreuzer](/about/team/danielle-tijerina-kreuzer), [Scott Black](/about/team/scott-black), [Zahraa Alhmood](/about/team/zahraa-alhmood), David Tarboton (Utah State University), James Halgren (Brigham Young University) and Joshua Cunningham (University of Alabama) on making hydrofabrics open, reproducible and open to contribution (H42A-06).

## The problem

Today, a correction usually arrives as a GitHub issue with an annotated screenshot, and maintainers interpret each report and apply a fix by hand. The community rarely has a clear record of when, how and why a change entered a version, and the practice doesn't scale.

## A pipeline anyone can rerun

The team archives and versions the data the NextGen hydrofabric is built from, and builds the model-ready hydrofabric with a reproducible pipeline that uses Data Version Control (DVC) to track code and data changes together. Contributors can correct the network, geometry or points of interest, add science attributes and model parameters, or change how a processing step works. A worked example from the Logan River in Utah, where the reference hydrofabric routed an irrigation diversion as a natural river, took a coordinated set of changes: four flowpaths reversed and eight given new downstream targets, recorded as plain, versioned data.

## Checks on every contribution

Each contribution runs two automatic checks. One tests whether the build is internally sound against its data model, catching duplicate identifiers, dangling connections and overlapping catchments, and can block a contribution or simply advise. The other compares the pipeline's output with the official product and comments on the pull request with a report of what changed, where and why, so reviewers can keep only the intended changes and hand a clear record to operations.

The talk also weighed AI: it makes large changes cheap, but trust is hard to build and easy to lose, so the tools are designed to record how and why each change was made. The pipeline is at [github.com/CUAHSI/ciroh-hydrofabrics](https://github.com/CUAHSI/ciroh-hydrofabrics).
