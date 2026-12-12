---
title: "STREAM: River Sensor Data from 4,268 Sites, Preserved in HydroShare and Read in a Few Lines of Python"
slug: stream-hydroshare-2026
date: 2026-12-10
year: 2026
category: data-infrastructure
tags: [HydroShare, water-quality, sensor-data, Python, cloud-native-data, AGU]
people_mentioned: [tony-castronova, irene-garousi-nejad]
awards: []
image:
  src: /story-images/2026-stream-hydroshare.png
  alt: "Map of the contiguous United States with thousands of small dots marking river monitoring sites, densest in the east and along the West Coast, in two colors: sites with streamflow and sites with sensor data only."
  caption: The 4,268 river monitoring sites in STREAM, from the town hall.
  fit: contain
published: true
excerpt: "STREAM, a harmonized dataset of high-frequency water quality sensor data from 4,268 U.S. river sites by Sai Kiran Kuntla and Admin Husic, is now documented in HydroShare, readable piece by piece from cloud-native files, and supported by an open-source Python library from CUAHSI."
---

STREAM brings together high-frequency sensor data from 4,268 river monitoring sites across the United States, from 28 agencies and research groups: hourly water temperature, conductivity, dissolved oxygen, pH, turbidity, nitrate and more, with matching streamflow at 2,186 of the sites. The dataset was created by Sai Kiran Kuntla and Admin Husic, with funding from the U.S. National Science Foundation (award 2438017) and the U.S. Environmental Protection Agency (cooperative agreement 84067501). At an AGU town hall on December 10, 2026, [Tony Castronova](/about/team/tony-castronova) and [Irene Garousi-Nejad](/about/team/irene-garousi-nejad) showed what CUAHSI has done to make it easier to preserve, access and reuse.

## Preserve

STREAM started as a folder of thousands of CSV files with no shared description. It is now [a documented HydroShare resource](https://www.hydroshare.org/resource/0ca12d1860894579bb11eacf408a8830/), with authors, an abstract, a license, funding, a README that explains every file, quality flags and a methods description. It can be found through HydroShare search and is linked to related resources.

## Access

Using the original files meant downloading 4.1 GB of zipped archives (25 GB unzipped) before plotting anything. A [second HydroShare resource](https://www.hydroshare.org/resource/4553ef8a14884e4199c7018975b8faaa/) holds the same data as analysis-ready Parquet files, so a researcher can search sites by place or variable, choose the columns and dates they need, and read just those pieces. For one station and two variables, that moved about 3 MB, more than 1,200 times less data, with nothing to unzip.

## Reuse

[streamwq](https://github.com/CUAHSI/STREAM), an open-source Python library, turns common tasks into one or two lines: finding sites by place, bounding box, distance or watershed, reading a site's records for chosen dates, and joining water quality with streamflow. Because every table shares one site identifier, a new question is often one join away. Examples from the town hall:

- **Land use and temperature.** Median summer water temperature was 23.1 °C in developed watersheds and 18.4 °C in forested ones (297 and 1,069 sites).
- **Sensors and grab samples.** Daily sensor nitrate tracked laboratory samples closely: 7,525 matched days at 143 sites, r² = 0.95.
- **Storm response.** Turbidity rose with discharge during a July 2018 storm at Bull Run near Manassas Park, Virginia.
