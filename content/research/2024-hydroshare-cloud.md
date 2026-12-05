---
title: "HydroShare Migrates to Commercial Cloud Infrastructure"
slug: hydroshare-cloud-migration
date: 2024-09-01
year: 2024
category: data-infrastructure
tags: [hydroshare, cloud-computing, cyberinfrastructure, open-science]
people_mentioned: [tony-castronova, jordan-read, martin-seul]
funding: "NSF EAR-1849458, NOAA NA22NWS4320003"
awards: [nsf-1849458, ciroh-a22-0306-s004]
image:
  src: /story-images/hydroshare-ci-architecture-2024.png
  alt: "A diagram of CUAHSI's cyberinfrastructure: authentication and authorization, and cloud monitoring and backup, above the HydroShare ecosystem (Publish, Workflows, Timeseries and Discover), which rests on cloud storage (a timeseries database, object-based storage and a metadata catalog) and links to third-party storage."
  caption: A CUAHSI diagram of HydroShare's cloud architecture, 2024.
  fit: contain
published: true
excerpt: CUAHSI completed migration of HydroShare to a modern commercial cloud environment, adopting containerized services orchestrated with Kubernetes, infrastructure-as-code deployments, and automated CI/CD pipelines, improving scalability, security, and long-term sustainability.
---

A key milestone in 2024 was the successful migration of HydroShare to a **modern commercial cloud-based system**, improving system performance, scalability, and long-term sustainability.

This transition adopted modern architecture patterns including containerized services orchestrated with Kubernetes, infrastructure-as-code deployments, and automated integration and deployment pipelines. The migration enabled better tools for monitoring and managing data storage quotas and opened the door to new cost-recovery options.

**Improvements delivered:**
- Simplified file upload process with enhanced support for common file types
- Improved metadata for better discoverability, including NSF PAR reporting integration
- New login system using trusted partner credentials, with automatic approval for .edu, .gov, and .org accounts
- Averaging approximately 100 new user accounts per month, with nearly 80% being graduate students, faculty, or staff

In 2025, HydroShare ran reliably with minimal downtime and continued performance improvements following the cloud migration. DOI registration was transitioned from Crossref to DataCite, better aligning with FAIR data principles and improving integration into global data-sharing networks.

HydroShare is at [hydroshare.org](https://www.hydroshare.org/), and its release notes are on [GitHub](https://github.com/hydroshare/hydroshare/releases). Covered in the [CUAHSI 2024 Annual Report](/documents/annual-reports/annual-report-2024.pdf) and the [CUAHSI 2025 Annual Report](/documents/annual-reports/annual-report-2025.pdf).
