# CUAHSI 2026 Annual Report: first draft

Status: first draft for Jordan Read, December 16, 2026. Not committed, not pushed.

How to read this file:

- Part 1 is the outline. Part 2 is the draft, in the order of the 2025 report. Part 3 lists open questions and gaps. Part 4 lists the sources.
- Every fact carries a footnote to the file it came from. Website paths are on `CUAHSI/CUAHSI3-website` `main` as of December 16, 2026 (commit e9f3cfa).
- **[TO ADD: ...]** marks a gap: a figure, photo or fact the repository does not hold. Nothing has been guessed to fill one.
- **[CHECK: ...]** marks a disagreement between sources, or a judgment call for Jordan.

---

## Part 1. Outline

The 2025 report (12 pages, about 7,300 words with lists) had nine parts: letter, about CUAHSI, HydroShare operations, training and convening, cyberinfrastructure and data innovation, membership, financial overview, governance, staff, then a back cover. The 2026 draft keeps that order and targets the same length, about 12 pages, adding two short parts the year calls for: the 25th anniversary and a look ahead.

1. Letter from the President (Jordan Read). The 25th year. The new NSF Cooperative Agreement in its first year. What changed around CUAHSI (data storage, AI, funding). Thanks.
2. About CUAHSI, with a 25th anniversary box: the founding in 2001 with 33 universities, and the milestones timeline.
3. HydroShare data infrastructure operations. Use figures (January to August), the storage rebuild after MinIO, the new Discover interface, the FAIR assessment, AI agents as users, STREAM, the JupyterHub data loss incident, data spotlights.
4. Training delivery and community convening.
   - Learning programs: Snow Measurement Field School, Virtual University, Summer Institute (and the Lanfear Award), HydroLearn, the Data Publishing Program, the Skills Certificate pilot, the Water Learning Commons, the open hydrology textbook, WaterSoftHack.
   - Cyberseminars and webinars: EarthScope and NEON series, Navigating (beyond) Academic Waters, Water Data Forum, CyberWater2, Women Advancing River Research.
   - Convening: the first Water Science Exchange, Virtual Open Houses, campus visits, the Near-Surface Geophysics workshop and partnership, AGU 2026.
5. Cyberinfrastructure and data innovation. Community hydrofabrics, HAND-FIM-in-a-Box, the model evaluation hackathon, software citation metadata, scientific integrity debt, the research-to-operations paper, engagement data.
6. Critical Zone science. The CZNet Hub, the preferential flow paper, preserving two decades of Critical Zone data and papers.
7. Grants and fellowships: outcomes. Past fellows' results in 2026.
8. Membership. The member list, the University of Calgary, the Annual Membership Meeting.
9. Financial overview. Placeholder.
10. Governance. Board and officers.
11. Staff. New staff in 2026 and the staff list.
12. Looking ahead to 2027.
13. Back cover: connect with CUAHSI, photo credits, award acknowledgments.

---

## Part 2. Draft

### Front matter: funding statement

This report primarily describes CUAHSI's core programs and services funded by the National Science Foundation (NSF) under award EAR-2535162, "Sustained Resources: Advancing Water Science Through Integrated Water Data Management and Community Support" (January 2026 to December 2028).[^award-core]

Additional work in this report is supported by NSF awards EAR-1849458, EAR-2012893 (the Critical Zone Collaborative Network Hub), 2209833 (subaward from the University of Pittsburgh) and 2410992 (subaward from Princeton University), and by the Cooperative Institute for Research to Operations in Hydrology (CIROH) with funding under award NA22NWS4320003 from the NOAA Cooperative Institute Program.[^awards-all]

Any opinions, findings and conclusions or recommendations expressed in this material are those of the author(s) and do not necessarily reflect the views of the funding agencies.

[CHECK: the 2025 report listed NSF-2103780 and NSF-2322510 too. No 2026 item on the website credits either. Keep, drop, or ask Maureen's successor (Henok Tedla) for the full active-award list.]

### Cover

![Two people kneel at the edge of a snow pit in a sunny clearing, one holding up a clear sample tube, with young pines and a snow-covered cabin behind them.](../../public/story-images/2026-snow-field-school.jpg)

*Cover: working in a snow pit at the 2026 Snow Measurement Field School, Snow Mountain Ranch, Granby, Colorado, January 6, 2026. Photo: Julia Masterman.*

### 1. Letter from the President

Dear CUAHSI community members,

CUAHSI turned 25 in 2026. Universities incorporated the consortium on June 25, 2001, with 33 founding members, to give hydrology standing as a discipline and to build shared infrastructure that no single university could build alone.[^milestones] This year we looked back at that history with the people who made it, and we spent much of the year asking what the next 25 years need from us.

2026 was the first year of our new NSF Cooperative Agreement, which sustains CUAHSI's core programs and services through 2028.[^award-core] The work it supports is in this report. HydroShare published [TO ADD: full-year count] resources in 2026. We rebuilt HydroShare's storage after the software it depended on ended its open-source edition, and released a new Discover interface built on schema.org metadata.[^hs-storage][^hs-discover] Our learning programs reached students and instructors at universities across the country, and we held the first Water Science Exchange, at the University of Missouri.[^wse]

The ground around CUAHSI has also moved. At our town hall at the AGU Annual Meeting in December, I named four changes: storing data has become a commodity, the field has broadened, AI has arrived, and federal funding for water science has dropped.[^townhall] We see these in our own records. Self-identified AI agents downloaded data from HydroShare [TO ADD: full-year count] times in 2026, up from 29 in the last ten months of 2025.[^hs-ai] Of the datasets published in 2024 and 2025 that credit an NSF water science award, most sit in repositories that NSF's own reporting system cannot see.[^townhall]

[TO ADD: one paragraph on what CUAHSI will do about these changes in 2027, in Jordan's words.]

Thank you to our members, our Board of Directors, our partners and our staff. CUAHSI's purpose is to grow the collective impact of water science through data, people and connection, and that depends on the community that has carried it for 25 years.[^townhall]

Regards,
Jordan S. Read, PhD
President and Chief Executive Officer

![Portrait of Jordan Read, CEO of CUAHSI.](../../public/newsletter-images/2026-november/ceo-jordan-read.jpg)

*Jordan Read, President and CEO. [TO ADD: photo credit; this file is 240 pixels square, so a larger original is needed for print.]*

[CHECK: the 2025 letter was signed "President & Chief Executive Officer" under the heading "Letter from the President." Keep both, or retitle "Letter from the CEO"?]

### 2. About CUAHSI

The Consortium of Universities for the Advancement of Hydrologic Science, Inc. (CUAHSI) is dedicated to advancing interdisciplinary water science by providing resources, services and community support that enable an integrated understanding of water in Earth's systems. Our mission is to empower the water science community through shared infrastructure, collaboration and capacity-building initiatives. CUAHSI fulfills this mission through three core capabilities: HydroShare data infrastructure operations, to sustain and evolve water data publishing and reuse; training delivery and community convening, to strengthen the water science workforce and launch collaborations; and cyberinfrastructure and data innovation, to advance water science. CUAHSI's programs and resources are open to all.[^ar2025]

[CHECK: this paragraph is the 2025 text, lightly trimmed. It names three capabilities, which the voice rules would flag as a group of three for rhythm. Here the three are CUAHSI's actual capability names, so it is kept. Replace with the 2027 to 2029 plan's wording once it is public?]

#### 25 years of CUAHSI

CUAHSI was incorporated in Washington, D.C. on June 25, 2001, after a community meeting at NSF, with 33 founding universities. Representatives from all 33 were elected to the consortium's first Board of Directors.[^milestones][^founding]

Milestones since then:[^milestones]

- **2003:** the Cyberseminar program begins. The archive now holds more than 200 presentations.
- **2008:** the first Community Hydrologic Modeling Platform (CHyMP) workshop.
- **2012:** HydroShare development begins, led by Utah State University, the Renaissance Computing Institute (RENCI) and CUAHSI. It launched for community use in 2015, and operations moved to CUAHSI in 2018.
- **2015:** the Water Prediction Innovators Summer Institute launches, with the University of Alabama and the NOAA National Water Center.
- **2017:** the CUAHSI Virtual University is founded, and CUAHSI launches JupyterHub.
- **2022:** CUAHSI joins CIROH as one of 28 institutional partners.
- **2024:** HydroShare moves to the cloud.
- **2025:** a new NSF Cooperative Agreement (2026 to 2028), and five new awards from CIROH.

![CUAHSI 25th Anniversary Milestones: a winding river graphic with dated entries from 2001 to 2025.](../../public/news-images/25th-anniversary-milestones.jpg)

*The 25th anniversary milestones timeline, as published in September 2026. Could replace the milestone list in layout.*

Through the year, community members wrote 25th anniversary reflections for the e-newsletter: Rick Hooper on a challenge for today's hydrologic scientists, Hoori Ajami on convening the community in a new era of water science, and JP Gannon.[^reflections]

### 3. HydroShare data infrastructure operations

HydroShare is CUAHSI's repository for water data, models and code. It lets researchers store, share and publish their work with a citable Digital Object Identifier (DOI), and it connects to cloud computing environments where they can analyze it.[^ar2025]

#### 2026 at a glance (January 1 to December 31)

- **[TO ADD]** resources published
- **[TO ADD]** first-time publishing authors
- An estimated **[TO ADD]** unique visitors downloaded **[TO ADD]** files
- **[TO ADD]** new accounts and **[TO ADD]** active users
- **[TO ADD]** people from at least **[TO ADD]** institutions launched **[TO ADD]** computing instances on CUAHSI's cloud services
- **[TO ADD]** help desk tickets answered, **[TO ADD]** of them about publishing
- More than **[TO ADD]** people and **[TO ADD]** institutions engaged with CUAHSI across its programs and services

[TO ADD: full-year counts from the same source as CUAHSI's NSF reporting, run after December 31. The website has January 1 to August 31 only (351 published; 35,816 visitors and 107,244 files; 786 new and 1,691 active users; 238 people, 98 institutions, 1,365 instances; 371 tickets, 320 on publishing; 5,000 people and 120 institutions).[^hs-use] The December 1 member slide has 717 new resources, January 1 to about November 28.[^mm-highlights] None of these goes in the report; they are here to check the full-year run against.]

#### A new storage layer

In 2026 MinIO, the object storage software HydroShare relied on, ended active development of its open-source community edition and pointed users to a commercially licensed product. HydroShare used it for per-user storage quotas, for external storage with lifecycle policies, and for direct S3 access governed by HydroShare's access controls. Rather than run an unmaintained component at the center of the repository, or license its replacement, CUAHSI rebuilt those capabilities on Google Cloud Storage directly.[^hs-storage]

Quota management moved into HydroShare's own backend. A new S3 authentication proxy keeps direct S3 access while enforcing HydroShare's access controls, and a separate proxy can run alongside each external bucket so its traffic and billing stay separate. Replacing MinIO removed a component that accounted for roughly a quarter of HydroShare's compute costs. On September 29, 2026, the full application moved to Cloud Run, a managed serverless service, from self-managed Kubernetes. CUAHSI led the work with Utah State University developers, who contributed through a subaward and code review.[^hs-storage]

[TO ADD: the cost trend against baseline, if the cost-tracking dashboard has one by the time the report is laid out.]

#### A new Discover interface

In the second quarter CUAHSI released a redesigned HydroShare Discover interface, built on the schema.org metadata model. Schema.org metadata is now generated for each resource from what its authors and the system record, and stored alongside it, which makes HydroShare data easier for search engines and AI tools to read. A prototype resource landing page built from the same metadata was previewed at the June 24 Virtual Open House.[^hs-discover]

#### How FAIR is HydroShare?

With DataONE, CUAHSI ran DataONE's FAIR checks on 10,046 HydroShare resources, 7,681 of them publicly visible and 2,233 published. Published resources passed more of the Findable and Accessible checks than resources that were only visible. Interoperable and Reusable stayed low for both, about 20 to 25%. The median share of checks passed by published resources rose from 44% before July 2022 to 48% from 2023 on, after CUAHSI began reviewing publication requests by hand. Kimberlee Wong presented the results at the AGU Annual Meeting in December.[^hs-fair]

![Kimberlee Wong talks with a visitor beside her HydroShare poster in the AGU poster hall.](../../public/story-images/2026-hydroshare-fair-poster-agu.jpg)

*Kimberlee Wong presents the HydroShare FAIR poster at the AGU Annual Meeting, December 7, 2026. Photo: Emily Clark.*

#### AI agents as HydroShare users

CUAHSI's download records show self-identified AI agents pulling data from HydroShare: 29 downloads between March and December 2025, and [TO ADD: full-year 2026 count] in 2026 (936 by the end of August). The number of distinct agent families active each month grew from one to seven by August [TO ADD: December figure]. CUAHSI is using the signal to decide where to invest: machine-readable metadata, direct programmatic access, and resource pages built from schemas. It also paused a new R client after finding no clear evidence of demand.[^hs-ai]

![Bar charts of HydroShare downloads by self-identified AI agents each month, March 2025 to September 2026, and the number of distinct agents each month.](../../public/story-images/2026-hydroshare-ai-agent-downloads.png)

*Downloads by self-identified AI agents, March 2025 to September 2026. CUAHSI figure. [TO ADD: redraw through December 2026 for the full-year report.]*

#### Making large datasets easier to use: STREAM

STREAM brings together high-frequency sensor data from 4,268 river monitoring sites in the United States, from 28 agencies and research groups. Its authors, Sai Kiran Kuntla and Admin Husic, released it as a folder of thousands of CSV files. CUAHSI turned it into a documented HydroShare resource, added a second resource holding the same data as analysis-ready Parquet files, and wrote streamwq, an open-source Python library for finding sites and reading their records. Reading one station's two variables now moves about 3 MB, more than 1,200 times less data than downloading the original archive. Tony Castronova and Irene Garousi-Nejad showed the work at an AGU town hall on December 10.[^stream]

#### Data spotlights and collections

Each month CUAHSI features a HydroShare resource that documents its data well. Examples from 2026 include a study of fixture efficiency and behavior in indoor water use across more than 33,000 households (January), the HIVIS Hydro-Haze dataset of streamgage camera images from nine Alaska stations (February), and high-frequency water quality data from the Cache la Poudre watershed (May).[^spotlights] CUAHSI also built a HydroShare collection with one resource for each National Ecological Observatory Network (NEON) site, so NEON's hydrologic data products can be found alongside other water data.[^neon-coll]

#### JupyterHub data loss

In early April 2026 CUAHSI's JupyterHub lost data stored inside sandboxed user instances. Data stored in HydroShare was not affected.[^jhub]

[TO ADD: how much data and how many users were affected, the cause, and what changed afterward. The website notice says only what is above. The voice rules ask for bad news to be named with what is being done.]

### 4. Training delivery and community convening

CUAHSI's learning programs share expertise that is spread unevenly across the universities that train water scientists.[^townhall] They run in person and online, for students through faculty, and more of them now teach the data skills behind CUAHSI's data services.

#### Snow Measurement Field School

The 2026 Snow Measurement Field School ran January 5 to 9 at the YMCA of the Rockies, Snow Mountain Ranch, in Granby, Colorado. Twenty-five students and seven instructors worked from snow pit measurements on the first day to student-designed field campaigns by the end of the week, with visits to a SNOTEL site and the Fraser Experimental Forest.[^snow]

[TO ADD: number of applications (the 2025 report gave 92 for 22 places); instructor names.]

#### CUAHSI Virtual University

The Fall 2026 CUAHSI Virtual University (CVU) ran September 8 to December 3. Eight instructors from eight institutions each taught a four-week graduate module, and students took the modules for credit at their home universities.[^cvu]

- Emily Burt, University of Nevada, Reno: Stable Isotopes in Hydrology
- Laura Condon, University of Arizona: Integrated Hydrologic Modeling with ParFlow
- Erkan Istanbulluoglu, University of Washington: Python-Based Watershed Modeling Using Landlab
- Meetpal Kukal, University of Idaho: Standardized ET Modeling for Agricultural Applications
- Steven Loheide, University of Wisconsin-Madison: Ecohydrology of Groundwater Dependent Ecosystems
- Zach Perzan, University of Nevada, Las Vegas: Reactive Transport Modeling in Hydrologic Systems
- Jan Seibert, University of Zurich: Hydrological Catchment Modeling Using Bucket-Type Models
- David Tarboton, Utah State University: Applying GIS for Terrain and Watershed Analysis in Hydrology

This year every module was asked to include a data competency component, and seven of the eight did. The CVU has reached more than 450 students at 28 universities since 2017.[^cvu][^townhall]

![Courtney Di Vittorio stands beside a projection screen showing the CUAHSI Virtual University's program structure.](../../public/news-images/261210-agu-instructor-lunch-presentation.jpg)

*Courtney Di Vittorio presents the CUAHSI Virtual University to instructors at AGU 2026, December 10. Photo: Julia Masterman.*

[TO ADD: final 2026 enrollment, in the 2025 report's form (students and institutions). The website has 48 students enrolled in September.]

#### Water Prediction Innovators Summer Institute

The 11th Summer Institute ran June 8 to July 22, 2026, a collaboration of CUAHSI, The University of Alabama, the Alabama Water Institute and NOAA's Office of Water Prediction. Twenty-four graduate student fellows from 21 U.S. institutions formed research teams under seven Theme Leaders, on topics from precipitation forecasting to flood risk communication. Fellows presented their work at a Capstone in Tuscaloosa on July 22 to representatives of the NOAA Office of Water Prediction, CIROH and The University of Alabama. The results are in the 2026 final report on HydroShare.[^wpi]

![About forty people wearing name badges stand together on a wooden museum floor, photographed from a balcony above.](../../public/story-images/2026-water-prediction-summer-institute.jpg)

*Summer Institute participants on the opening day, June 8, 2026. Photo: Julia Masterman.*

A paper that grew out of three Summer Institutes (2021 to 2023), "Machine Learning for a Heterogeneous Water Modeling Framework," received the American Water Resources Association's 2026 Kenneth J. Lanfear Award for Outstanding Technology Paper. Several of its authors are Summer Institute alumni who now work as assistant professors, at NASA and NOAA, as postdocs and at engineering firms.[^lanfear]

[TO ADD: the four themes and fellow names, in the 2025 report's format, from the final report on HydroShare. The website does not list them.]

#### HydroLearn

HydroLearn is an open collection of learning modules for hydrology and water resources engineering. In May and June, a HydroLearn and CIROH workshop and hackathon combined three days in Salt Lake City during the CIROH Developers Conference (May 27 to 29) with an eight-day virtual hackathon. Twenty-two fellows (research scientists, postdocs and graduate students) turned their research into 11 peer-reviewed modules that show tools built by the CIROH community.[^hydrolearn]

![Participants with laptops talk around round tables in a meeting room.](../../public/story-images/260701-hydrolearn-ciroh-hackathon.jpg)

*The HydroLearn and CIROH workshop at the CIROH Developers Conference, Salt Lake City, May 2026. [TO ADD: photo credit.]*

#### Data Publishing Program

CUAHSI's Data Publishing Program, "Get Your Data Across the Finish Line," helps researchers publish data that meets FAIR principles and funder requirements. The spring cohort, the program's second, brought together 20 participants from 20 institutions, from graduate students to full professors, for six sessions over three weeks with optional one-on-one coaching and peer review.[^dpp] A fall cohort ran October 19 to November 9.[^dpp-fall]

[TO ADD: fall cohort participants and institutions; resources published by participants in both cohorts.]

#### Skills Certificate pilot

In November CUAHSI piloted "Reproducible Workflows with Open Water Data," its first micro-credentialed course and its first with materials co-developed with agency partners, so that what it teaches matches each agency's preferred practices. The four-week, Python-based virtual course teaches programmatic access to NASA's Surface Water and Ocean Topography (SWOT) mission data, NOAA's National Water Model and USGS Water Data for the Nation. NASA, NOAA and USGS reviewed the materials, and four agency helpers joined three CUAHSI instructors. Thirty people registered for the pilot cohort and nine more were waitlisted. A self-paced version is planned for the Water Learning Commons in spring 2027.[^skills][^mm-skills]

[TO ADD: completions (participants who earned the certificate).]

#### Water Learning Commons and an open hydrology textbook

In November CUAHSI launched the Water Learning Commons, a free, open collection of water science teaching materials: full courses, code notebooks and workshop activities that instructors can use or adapt. It opened with JP Gannon's Hydroinformatics course, Mark Bakker and Vincent Post's Analytical Groundwater Modeling course, Keira Johnson's introductory hydrology workshop built around HydroViz, and notebooks curated by CUAHSI. Resources are openly licensed and archived and citable through HydroShare, and authors receive a report on how the community uses their materials.[^wlc]

CUAHSI will also host the interactive HTML version and source code of a new open-access introductory hydrology textbook, at no charge. The book is edited by JP Gannon (Virginia Tech), Dom Ciruzzi (William & Mary) and Christa Kelleher (Lafayette College) with a VIVA Open Education grant, and ten institutions have committed to adopting it.[^textbook]

#### WaterSoftHack

WaterSoftHack, a multi-year NSF-funded training led by Vidya Samadi at Clemson University with the University of Iowa, Tulane University and CUAHSI, ran July 20 to 31, 2026. This year's focus was running machine learning models in cloud and edge computing environments.[^wsh]

[TO ADD: participant count.]

#### Cyberseminars and webinars

CUAHSI's cyberseminars are free and archived, and the archive holds more than 200 presentations.[^milestones] In 2026:

- **Integrating Hydrology and Geophysics** (January 28 to March 11), four webinars with the EarthScope-operated NSF National Geophysical Facility, and **Introduction to NEON for Hydrology** (March 4 to April 1), two webinars. Together the six drew 1,111 live views and [TO ADD: archived views at December 31; 1,625 by September] archived views. NEON contributed code-lab notebooks to CUAHSI's open learning resources.[^webinars]
- **CyberWater2 training** (fall), with the CyberWater2 team at the University of Pittsburgh and Indiana University Indianapolis: 47 participants from at least 24 institutions in five countries built and ran reproducible modeling workflows.[^cyberwater]
- **Navigating (beyond) Academic Waters**, with the AGU Hydrology Section Student Subcommittee, on today's federal job market (October 8) and building networks across academia and industry (November 19).[^naw]
- **Water Data Forum**, with the Cleveland Water Alliance and the Water Environment Federation, on water management for data centers (June 30) and durable skills for the water workforce in the age of AI (November 4).[^wdf]
- **Leveraging HydroShare for Collaborative Research Data Management** (October 6).[^lev-hs]
- **Women Advancing River Research.** In 2026 CUAHSI took over hosting the archive of this series, begun in 2021 by Li Li (Penn State University) and Ellen Wohl (Colorado State University), and hosted its October 15 and November 19 sessions.[^warr]

[TO ADD: 2026 totals in the 2025 report's tile format (participants in CUAHSI-hosted events, hours spent learning in cyberseminars). Not on the website.]

#### Convening the community

**The first Water Science Exchange.** On November 12 to 14 CUAHSI held its first Water Science Exchange, "Water in Working Landscapes," at the University of Missouri in Columbia. Sixty-eight attendees took part in plenary sessions, a panel, a forum on AI in the water sciences, a poster session, 13 hands-on workshops and three field tours. Noel Aloysius and his team at the University of Missouri hosted. Almost 20% of registrants were new to CUAHSI.[^wse][^engagement]

![Two photos side by side: participants on laptops in a workshop classroom, and a forum discussion at round tables.](../../public/newsletter-images/2026-december/water-science-exchange-2026.jpg)

*The Human-Centered AI in Water Sciences workshop and the Special Topics Forum on AI in Water Sciences at the first Water Science Exchange, University of Missouri, November 2026. Photos: Jordan Read.*

**Virtual Open Houses.** CUAHSI held Virtual Open Houses on June 24 and October 29, with updates from staff and group discussions. The fall session took up AI in the water sciences and CUAHSI's resources for instructors.[^voh]

**Campus visits.** In 2026 CUAHSI set out to reach universities with little or no prior connection to it. After an internal Engagement Summit in Madison, Wisconsin (April 22 and 23), staff published a menu of talks, workshops and consultations any department can request. Visits this year included Hamilton College, the University of Florida, the University of Iowa, Iowa State University and the University of Nebraska-Lincoln. Staff also reached new departments through university librarians, which led to an introduction to HydroShare for the University of Pennsylvania.[^campus][^offerings]

![A speaker stands at the front of a curved lecture hall beside a projected slide, while students with laptops listen.](../../public/story-images/2026-campus-outreach-engagement-summit.jpg)

*A CUAHSI session at Hamilton College, February 10, 2026. Photo: Abner Bogan.*

**Near-surface geophysics.** After a strategic partnership meeting in March with EarthScope, NHERI, CTEMPS and OpenTopography, CUAHSI helped plan the 2026 Near-Surface Geophysics Community Input Workshop (August 25 and 26, Albuquerque), sponsored by the NSF National Geophysical Facility. Ninety-four people attended. The five organizations have since formed a partnership to centralize support for near-surface geophysics, which has had no unified center.[^nsg]

![Workshop attendees talk around a table covered with paper and sticky notes during a breakout session.](../../public/story-images/2026-near-surface-geophysics-workshop.jpg)

*A breakout session at the Near-Surface Geophysics Community Input Workshop, Albuquerque, August 2026. Photo: Beth Pratt-Sitaula.*

**AGU Annual Meeting 2026.** At the AGU Annual Meeting in San Francisco (December 7 to 11), CUAHSI marked its 25th year with a town hall, "CUAHSI Turns 25: Shaping the Future of Water Science Infrastructure and Education." Matching its engagement records to the meeting program, CUAHSI found 3,530 people it has worked with on the program, among them 41 past CUAHSI grant recipients, 78 Snow School participants and 130 Summer Institute fellows.[^townhall] About 150 people joined the Community Gathering that evening, about 35 the Summer Institute Gathering, and about 12 instructors the CVU and HydroLearn lunch the next day.[^agu-gathering][^agu-si][^agu-lunch] Staff presented five talks and posters, described in Section 5.

![Jordan Read speaks from a podium beside a large screen showing a slide titled 1984 to 2001: rebuilding a field.](../../public/story-images/2026-cuahsi-turns-25-town-hall.jpg)

*Jordan Read opens the town hall "CUAHSI Turns 25" at the AGU Annual Meeting, December 9, 2026. Photo: Danielle Tijerina-Kreuzer.*

![A crowd of conference attendees mingles in a brick-walled restaurant hung with university banners while a speaker addresses them.](../../public/news-images/261209-agu-community-gathering.jpg)

*About 150 people at CUAHSI's Community Gathering at AGU 2026, San Francisco, December 9. Photo: Julia Masterman.*

**CIROH Science Meeting.** Five CUAHSI staff attended the CIROH Science Meeting in Tuscaloosa (September 14 to 17), and four presented, on data amplification, hydrologic process synthesis, the NextGen hydrofabric, HydroShare in CIROH research and new HydroLearn modules.[^ciroh-sm]

[Photos left out for space, all on the website with credits: the Summer Institute Gathering and the instructor lunch attendees at AGU (Julia Masterman), the Summer Institute Capstone group (August e-newsletter), the Hamilton College group, the University of Florida workshop, and the National Model Evaluation Hackathon figure.]

### 5. Cyberinfrastructure and data innovation

CUAHSI's research team works with the community on new ways to handle water data and models, and moves what works into services everyone can use.[^ar2025]

**Community hydrofabrics.** A hydrofabric is the connected set of catchments, rivers and points of interest a water model runs on; NOAA's next-generation National Water Model runs on the NextGen hydrofabric. Today a correction to it usually arrives as an annotated screenshot that maintainers apply by hand. CUAHSI and partners at Utah State University, Brigham Young University and the University of Alabama built a reproducible pipeline that versions the source data, rebuilds the hydrofabric, and checks every contribution automatically, so reviewers can see what changed, where and why. Tony Castronova presented it at AGU.[^hydrofabric]

![Tony Castronova at a podium beside a screen showing the title slide of his talk on community-driven hydrofabrics.](../../public/story-images/2026-community-hydrofabrics-agu.jpg)

*Tony Castronova presents community hydrofabrics at the AGU Annual Meeting, December 10, 2026. Photo: Irene Garousi-Nejad.*

**HAND-FIM-in-a-Box.** Flood inundation mapping is now an operational service at national scale, mostly built on the Height Above Nearest Drainage (HAND) method. HAND-FIM-in-a-Box packages NOAA's operational method in a container, reads only the data a scenario needs from the cloud, defines an experiment in one JSON file, and offers a web API. On a reach of the North Fork Kentucky River it ran 11.3 times faster and used 89% less memory than the baseline, and around Jackson, Kentucky it generated 92,848 flood maps in about 1.5 hours. Danielle Tijerina-Kreuzer presented it at AGU.[^fim]

![Street map of Jackson, Kentucky, with the North Fork Kentucky River's mapped flood extent shaded blue.](../../public/story-images/2026-hand-fim-jackson-kentucky.jpg)

*A flood inundation map for the North Fork Kentucky River at Jackson, Kentucky, during the July 2022 flood, made with HAND-FIM-in-a-Box. Image: Danielle Tijerina-Kreuzer.*

**National Model Evaluation Hackathon.** In March, Danielle Tijerina-Kreuzer, Irene Garousi-Nejad and Tony Castronova co-organized a hackathon at Princeton University with researchers at Princeton and the University of Arizona, to co-design an open framework for evaluating hydrologic models against observations. The notebooks are on GitHub.[^hackathon]

**Scoring software citation metadata.** Abner Bogan, Irene Garousi-Nejad and Tony Castronova built a framework that scores research software metadata against the FAIR for Research Software principles, and applied it to the 490 models in the Community Surface Dynamics Modeling System library. Interoperability and reusability scored lowest, mostly because records said too little about dependencies, usage and versions. The team prototyped it as an assistant for researchers who publish models in HydroShare.[^software]

**Scientific integrity debt.** With Martyn Clark (University of Calgary) and Alison Appling (USGS), Jordan Read asked at AGU whether AI agents are scaling the field's ambition or only its output. The talk defined scientific integrity debt as the long-term liabilities that build up when scientific work is released faster than anyone can establish that it is correct, adequate, understood, reproducible and sustained. As with technical debt, there is a principal, the scrutiny that no longer comes with the work, and interest, the errors, rework and upkeep paid each time others build on it. Unlike technical debt, the person who takes it on is not the one who pays; the field does. Hydrology software released on Zenodo with source on GitHub went from 103 releases in the first quarter of 2024 to 598 in October and November 2026 alone, and the share from a single committer rose from 57% to 85%. Over the same period, code released with no tests grew from about 0.47 million lines a quarter to about 2.35 million. The talk proposed tests at release, disclosure of AI use, and shared verification, credited as real work.[^integrity]

**Research to operations.** Jordan Read was one of eleven authors of "Bridging the Research-to-Operations Gaps in NOAA Water Prediction Through Advances in Hydroinformatics," published open access in the *Journal of the American Water Resources Association* in November.[^r2o]

**Engagement data.** CUAHSI's data science staff harmonized 25 years of program records into one dataset of more than 123,000 engagements. It showed that more than half of all engagement in 2025 came from 14 institutions. Adding public data on water degree programs, NSF awardees and water journal authors, staff identified 25 "opportunity institutions" to reach in 2026, and eight of them have since engaged. Lindsay Platt presented the work at AGU.[^engagement]

### 6. Critical Zone science

CUAHSI houses the Coordinating Hub of the NSF Critical Zone Collaborative Network (CZNet), which provides cyberinfrastructure, data management and community services to the network's nine thematic clusters.[^cz-page][^award-cznet]

**Synthesis.** A paper from the CZNet Synthesis Working Group, led by Bonan Li (Northeast Normal University), was published in *Earth's Future* in 2026. Training a deep learning model on data from 33 U.S. sites, it found that precipitation characteristics and soil clay content are the main controls on preferential flow, and that climate projections suggest this flow will speed up. The CZNet Hub funded the synthesis project, which convenes teams at the John Wesley Powell Center for Analysis and Synthesis.[^cz-paper]

**People.** Alexandra Orr, whose doctoral work at Penn State was partly supported by the CZNet Hub award, is now Assistant Laboratory Professor of Biology at Bucknell University.[^orr]

**Preserving two decades of Critical Zone research.** NSF funded Critical Zone Observatories from 2007 to 2020, and CZNet followed. Their websites and data catalog are being retired, by August 2027 at the latest, when the CZNet Hub award ends.[^cz-page][^award-cznet] CUAHSI is developing a Critical Zone guide on its website, coming soon, that shows where the observatories' and the network's data and papers live today. It already lists [TO ADD: count at layout; 2,917 on December 16] datasets, papers and software entries, most of them in HydroShare.[^cz-products]

[TO ADD: a photo for this section. The website has no 2026 Critical Zone photo, only the CZNet logo. A field photo from a former observatory, or a screenshot of the guide once it opens, would work.]

### 7. Grants and fellowships: outcomes

CUAHSI's grant and fellowship programs ended in 2025.[^ar2025] Past recipients' work continued to pay off in 2026:

- Punwath Prum (University of Pittsburgh) used a HydroInformatics Innovation Fellowship to build the first global coastal surface reflectance database from harmonized Landsat data. The work led to a NASA FINESST award, and in October he launched the SWOT River Discharge Explorer, a web application for North American river discharge from the SWOT mission.[^prum][^swot]
- Three CUAHSI-funded researchers presented at AGU 2026: Annette Hilton (University of California, Davis) on a century of California water data restored by machine learning, Surabhi Upadhyay (Colorado School of Mines) on Western reservoir projections, and Taylor Evinger (University of California, Davis) on mercury in thawing Arctic lakes.[^agu-funded]
- Forty-one past CUAHSI grant recipients were on the AGU 2026 program.[^townhall]

#### 2026 CUAHSI Community Awards

Announced at the Annual Membership Meeting on December 1:[^mm-awards]

- **CUAHSI Community Service Award:** Dr. Anne Jefferson, University of Vermont
- **CUAHSI Education & Engagement Award:** Dr. Emad Habib, University of Louisiana at Lafayette

[TO ADD: portraits of Anne Jefferson and Emad Habib. The website has none.]

[CHECK: the slide spells the second name "Emad Habib"; Jordan's note said "Ahmad Habib." The draft follows the slide.]

### 8. Membership

CUAHSI's members are U.S. universities, nonprofit affiliates and international affiliates who support a shared water science community, take part in its governance, and receive member discounts on CUAHSI events.[^ar2025]

CUAHSI has 100 member institutions: 85 university members, 6 primarily undergraduate institutions, 5 non-profit affiliates and 4 international affiliates.[^members]

[TO ADD: a map of the 100 member institutions would suit this page better than a photo. The website has a map of the 33 founding members (June e-newsletter), which could go in the 25 years box instead.]

The University of Calgary joined as an International Member Institution in 2026.[^calgary]

The Annual Membership Meeting was held on Zoom on December 1 for member representatives.[^amm]

Members as of December 2026:[^members]

#### University Members (85)

- Arizona State University
- Boise State University
- Brigham Young University
- Carnegie Mellon University
- Clemson University
- Colorado School of Mines
- Colorado State University
- Drexel University
- Duke University
- Florida International University
- Georgia Institute of Technology
- Georgia State University
- Indiana University
- Iowa State University
- Johns Hopkins University
- Kansas State University
- Kent State University
- Marquette University
- Michigan State University
- Michigan Technological University
- Montana State University
- New Mexico State University
- Northeastern University
- Northern Arizona University
- Northwestern University
- Oregon State University
- Pennsylvania State University
- Portland State University
- Princeton University
- Purdue University
- Rensselaer Polytechnic Institute
- Rutgers University
- Southern Illinois University
- Southern Methodist University
- Stanford University
- State University of New York, Buffalo
- State University of New York, ESF
- Stevens Institute of Technology
- Syracuse University
- Temple University
- Texas A&M University
- University of Alabama
- University of Arizona
- University of Arkansas
- University of California, Davis
- University of California, Irvine
- University of California, Merced
- University of California, Riverside
- University of Central Florida
- University of Colorado, Boulder
- University of Delaware
- University of Florida
- University of Georgia
- University of Hawaii
- University of Houston
- University of Idaho
- University of Illinois
- University of Iowa
- University of Kansas
- University of Louisiana, Lafayette
- University of Memphis
- University of Michigan
- University of Minnesota
- University of Missouri
- University of Nebraska, Lincoln
- University of Nevada, Reno
- University of New Hampshire
- University of New Mexico
- University of North Carolina
- University of Pittsburgh
- University of Rhode Island
- University of South Florida
- University of Tennessee
- University of Texas, Arlington
- University of Texas, Austin
- University of Vermont
- University of Virginia
- University of Washington
- University of Wisconsin, Madison
- University of Wyoming
- Utah State University
- Villanova University
- Virginia Tech
- Washington State University
- Yale University

#### Primarily Undergraduate Institution Members (6)

- Eastern Illinois University
- Prairie View A&M University
- Santa Clara University
- Smith College
- University of North Georgia
- Utah Valley University

#### Non-Profit Affiliate Members (5)

- American Institute of Hydrology
- EarthScope
- Interstate Council on Water Policy
- RTI International
- Stroud Water Research Center

#### International Affiliate Members (4)

- Cadi Ayyad University of Marrakech
- Suez Canal University
- University of Calgary
- University of Zurich

### 9. CUAHSI financial overview

2026 was the first year of CUAHSI's three-year NSF Core award (EAR-2535162), which runs from January 2026 through December 2028.[^award-core]

**Spending.** CUAHSI spent $3.1 million from January through October 2026, and estimates $3.8 million for the full year. NSF funded about two-thirds of direct project costs: the NSF Core award and its predecessor 58%, other NSF awards 9%, NOAA through CIROH 33%, and NASA less than 1%. Of all spending, project staff salaries were 42%, benefits and payroll taxes for all staff 14%, subawards and participant support 7%, travel, consultants, computing and other costs 19%, and administration 18%.[^mm-fin]

**Total expenses by year** ($ millions, in 2026 dollars): 4.9 in 2022, 5.6 in 2023, 4.6 in 2024, 4.2 in 2025, and an estimated 3.8 in 2026. The years 2022 to 2025 are audited; 2026 is unaudited.[^mm-fin]

**Audits and compliance.** An independent auditor checks CUAHSI's financial statements and how it manages its federal awards each year, in a single audit due nine months after the year ends. Nine CUAHSI audits in a row, for fiscal years 2016 to 2024, were filed late; the 2019 audit was 1,260 days past due, with 11 findings. Starting in 2023, CUAHSI rebuilt its financial systems and records and worked through the backlog, filing seven audits since 2023. The fiscal year 2025 audit was filed on September 9, 2026, ahead of its due date and with no findings, the first on time and the first with no findings since fiscal year 2015.[^mm-audit] Henok Tedla joined as Controller in June.[^henok]

[TO ADD: full-year 2026 spending and the funding shares for January to December, once the books close. The member slide covers January to October. Also the 2025 report's points on cash flow, revenue diversification and the fee-for-service model, if they still apply.]

[CHECK: the "Total expenses by year" figures would make a small bar chart, as on the member slide.]

### 10. Governance

CUAHSI is governed by a Board of Directors elected by and from member institutions.[^ar2025]

2026 Board of Directors (as listed on the governance page, November 6, 2026):[^board]

Hoori Ajami, University of California, Riverside; Amy Burgin, Iowa State University; Jon Duncan, Penn State University; Darren Ficklin, Indiana University; JP Gannon, Virginia Tech (Chair); Drew Guswa, Smith College; Paul C. Hanson, University of Wisconsin; Melissa A. Kenney, University of Minnesota; Safeeq Khan, University of California, Merced; Sarah Ledford, Georgia State University; Marco Maneta, First Street, Inc.; Ashley Matheny, University of Texas at Austin; Jennifer Merrill, Stroud Water Research Center; Diego Riveros-Iregui, University of North Carolina at Chapel Hill; Tao Wen, Syracuse University.

2026 Officers: Jordan Read, President, CUAHSI; Salli Dymond, Secretary, Northern Arizona University; Steve Architzel, Treasurer.[^board]

[CHECK: Steve Architzel is listed at UC Santa Cruz in the 2025 report and UC San Francisco on the governance page.]

New Directors, 2027 to 2029, announced at the Annual Membership Meeting on December 1: Amy Burgin, Iowa State University; Sam Zipper, University of Kansas; Noel Aloysius, University of Missouri; Hamid Moradkhani, University of Alabama.[^mm-board]

With thanks to departing Directors Safeeq Khan, University of California, Merced; Sarah Ledford, Georgia State University; and Darren Ficklin, Indiana University.[^mm-board]

[CHECK: the governance page is a snapshot of the legacy site, not a 2026 roster. Confirm the 2026 Board and the Executive Committee. Amy Burgin is on the current list and among the new directors (re-elected?).]

### 11. CUAHSI staff

CUAHSI welcomed six new staff in 2026: Danielle Tijerina-Kreuzer, Research Scientist, and Barbara Walker, Grants Administration Specialist (February); Brianna Kearns, Events and Training Support Fellow, Zahraa Alhmood, Research Software Developer, and Callie Porter-Borden, Software Engineer (May); and Henok Tedla, Controller (June).[^newstaff-feb][^newstaff-may][^henok]

![Portraits of new staff Brianna Kearns, Zahraa Alhmood and Callie Porter-Borden.](../../public/newsletter-images/2026-may/new-staff-2026.jpg)

*Three of the six staff who joined in 2026, from the May e-newsletter. [TO ADD: portraits of Danielle Tijerina-Kreuzer, Barbara Walker and Henok Tedla (all on the website) to make one row of six.]*

CUAHSI staff as of December 2026:[^team]

- Jordan Read, Chief Executive Officer
- Anthony Castronova, Lead of Research
- Emily Clark, Senior Project Manager
- Lindsay Platt, Environmental Data Scientist
- Martin Seul, Software Engineer
- Irene Garousi-Nejad, Research Scientist
- Danielle Tijerina-Kreuzer, Research Scientist
- Abner Bogan, Research Analyst
- Kimberlee Wong, Environmental Data Science Fellow
- Kaysa Vaarre-Lamoureux, Operations Data Science Fellow
- Julia Masterman, Community Relations and Training Coordinator
- Lisa Mucciacito, Community Outreach Specialist
- Brianna Kearns, Events and Training Support Fellow
- Scott Black, Senior Software Specialist
- Zahraa Alhmood, Research Software Developer
- Callie Porter-Borden, Software Engineer
- Summer Conley, Compliance and Accounting Coordinator
- Henok Tedla, Controller
- Barbara Walker, Grants Administration Specialist (part-time)
- Courtney Di Vittorio, Visiting Education Scholar (part-time)
- Devin Cowan, Research Programmer (contractor)
- Neal DeBuhr, Quality Assurance Engineer (contractor)

[CHECK: staff who left in 2026. The 2025 list included Maureen Ako, Laura Davis and Sandesh Maddila, who are not on the website's team list. The website records no departures; say nothing, or thank them by name? Also: titles differ between the website and the December 1 team slide, which has Emily Clark as Project Manager and Deputy Director (acting), Lindsay Platt as Environmental Data Scientist and Lead of Operations (acting), and Martin Seul as Lead of Software Engineering (acting). Which titles go in?][^mm-team]

### 12. Looking ahead to 2027

Already announced on the website:

- **More Water Science Exchanges**, starting in spring 2027.[^wse]
- **The 2027 Summer Institute.** Applications for Theme Leaders and student fellows are open; the fellow deadline is January 12, 2027.[^agu-si]
- **The Fall 2027 Virtual University.** CUAHSI is recruiting instructors now.[^agu-lunch]
- **Women Advancing River Research.** CUAHSI will run the series in full from 2027.[^warr]
- **The open hydrology textbook** is piloted in classrooms in spring 2027, for publication in fall 2027.[^textbook]
- **Near-surface geophysics.** The five partners will set up a virtual center, its governance and a shared resource page first.[^nsg]
- **Data publishing.** CUAHSI aims to run the Data Publishing Program twice a year.[^dpp]
- **The Water Learning Commons** will add field protocols, reproducible workflow examples and impact stories.[^wlc]
- **Critical Zone websites** retire by August 2027 at the latest.[^cz-page]

[TO ADD: Jordan's paragraph on CUAHSI's direction for 2027, after the Board meets in January 2027.]

### 13. Connect with CUAHSI (back cover)

Sign up for the mailing list, join the CUAHSI Community Slack, and follow CUAHSI on Bluesky (@cuahsi.bsky.social), LinkedIn, Facebook and YouTube. www.cuahsi.org.[^ar2025]

Photos and images provided by: [TO ADD].

---

## Part 3. Open questions and gaps

Placeholders in the draft, gathered:

1. **Full-year metrics, January 1 to December 31, for everything** (Jordan, December 16): HydroShare, cloud computing, help desk, engagement, AI agent downloads, archived webinar views, CVU enrollment, and full-year spending in Section 9. The website and the member slides stop at August, October or November.
2. **Program numbers missing from the website:** Snow School applications; Summer Institute themes and fellows; fall Data Publishing cohort; Skills Certificate completions; WaterSoftHack participants; totals for CUAHSI-hosted events and cyberseminar hours; Virtual Open House attendance.
3. **JupyterHub incident** (Section 3): scale, cause and what changed.
4. **Board and officers** (Section 10): the website shows a legacy snapshot; Architzel's affiliation disagrees between sources; Amy Burgin appears as both a current and a new director.
5. **Staff departures and titles** (Section 11).
6. **Award list** (front matter): whether NSF-2103780 and NSF-2322510 still belong.
7. **Photos** still missing: Critical Zone, the award recipients, a member map, a print-size CEO portrait, and credits for the CEO portrait and the HydroLearn photo. The rest are placed, with credits from the website.
8. **The letter's middle paragraph** on what CUAHSI will do next, in Jordan's words.
9. **Report title.** The past PDFs are titled "CUAHSI Annual Report"; confirm the 2026 title.

Conflict to resolve before the HydroShare tiles:

10. **Published resources.** The website has 351 published January 1 to August 31.[^hs-use] The December 1 Annual Membership Meeting gave 273 "published with a DOI" and 717 new resources, January 1 to November 28.[^mm-highlights] Both cannot be right unless they define "published" differently. The full-year run should settle the definition.

Settled by Jordan on December 16, 2026 (applied in this version):

- The CZNet Hub award ends in August 2027.
- There are 100 member institutions, and the website's member list is final for the report; the full list is in Section 8.
- Target about 12 pages, as in 2025. Jordan did not tell members the report would be 20 pages.
- The Skills Certificate pilot is not CUAHSI's first paid course; CUAHSI has charged course registration fees for many years. It is the first micro-credentialed course and the first with materials co-developed with agency partners.
- The University of Pennsylvania introduction to HydroShare was not an in-person visit, so it is no longer listed among campus visits.
- The scientific integrity debt paragraph now says what the debt is.
- The financial overview repackages the December 1 finance and audit slides.
- The Community Award recipients come from the December 1 slides.
- The Critical Zone guide is mentioned as in development and coming soon.
- Full-year metrics for everything.

Judgment calls made in drafting, for Jordan to overrule:

- Followed the 2025 report's section order and headings.
- Replaced every partial-year figure with a full-year placeholder, with the partial figure in the placeholder for checking.
- Used "about 150," "about 35" and "about 12" for the AGU gatherings, as the website does.
- Left out items without a CUAHSI role beyond hosting or featuring a dataset, apart from the monthly data spotlights.
- Did not use any HydroShare user total (the voice rules bar the ~26K figure).

---

## Part 4. Sources

Paths are in `CUAHSI/CUAHSI3-website` on `main` (e9f3cfa) unless marked. "Story" is `content/research/`, "news" is `content/news/`, "event" is `content/events/`, "newsletter" is `content/newsletter/`.

[^ar2025]: `public/documents/annual-reports/annual-report-2025.pdf` (the 2025 report).
[^award-core]: `content/awards/awards.json`, entry `nsf-2535162`.
[^award-cznet]: `content/awards/awards.json`, entry `nsf-2012893` (September 2020 to August 2027).
[^awards-all]: `awards:` fields of the 2026 stories, resolved in `content/awards/awards.json`: `nsf-2535162`, `nsf-1849458`, `nsf-2012893`, `nsf-2209833-pitt-subaward`, `nsf-2410992-princeton-subaward`, `ciroh-a25-0364-s006`, `ciroh-a25-0364-s008`, `ciroh-a25-0366-s013`, `ciroh-a23-0190-s001`.
[^milestones]: news `260908-25th-anniversary-milestones.md`.
[^founding]: newsletter `260611-june.md` (founding member institutions); news `260609-founding-member-institutions.md`.
[^reflections]: news `260701-25th-anniversary-rick-hooper.md`, `260811-25th-anniversary-hoori-ajami.md`, `261006-25th-anniversary-jp-gannon.md`.
[^townhall]: story `2026-cuahsi-turns-25-town-hall.md`.
[^hs-use]: story `2026-hydroshare-use-jan-aug.md`.
[^hs-storage]: story `2026-hydroshare-storage-rebuild.md`.
[^hs-discover]: story `2026-hydroshare-discover-schema-org.md`.
[^hs-fair]: story `2026-hydroshare-fair-agu.md`.
[^hs-ai]: story `2026-hydroshare-ai-agent-downloads.md`.
[^stream]: story `2026-stream-hydroshare.md`.
[^spotlights]: stories `2026-residential-water-use.md`, `2026-hivis-hydro-haze.md`, `2026-cache-la-poudre-wq.md`.
[^neon-coll]: story `2026-neon-hydroshare-collection.md`.
[^jhub]: news `260423-jupyterhub-incident.md`.
[^snow]: story `2026-snow-field-school.md`.
[^cvu]: story `2026-fall-virtual-university.md`.
[^wpi]: story `2026-water-prediction-summer-institute.md`.
[^lanfear]: story `2026-lanfear-award-summer-institute-paper.md`.
[^hydrolearn]: story `260701-hydrolearn-ciroh-hackathon.md`.
[^dpp]: story `260601-data-publishing-cohort-spring.md`.
[^dpp-fall]: event `261019-data-publishing-program.md`.
[^skills]: event `261103-skills-certificate-pilot.md`; `content/programs/skills-certificate-pilot.md`.
[^wlc]: news `261112-water-learning-commons-launch.md`.
[^textbook]: story `260601-open-hydrology-textbook.md`.
[^wsh]: event `260720-watersofthack-2026.md`; newsletter `260212-february.md`.
[^webinars]: story `2026-hydrology-geophysics-and-neon-series.md`.
[^cyberwater]: story `2026-cyberwater2-training-recap.md`.
[^naw]: events `261008-navigating-federal-job-market.md`, `261119-connected-researcher.md`.
[^wdf]: events `260630-water-data-forum.md`, `261104-water-data-forum-durable-skills.md`.
[^lev-hs]: event `261006-leveraging-hydroshare.md`.
[^warr]: story `2026-warr-archive-cuahsi.md`.
[^wse]: news `261203-water-science-exchange-2026.md`.
[^voh]: events `260624-spring-virtual-open-house.md`, `261029-virtual-open-house-fall.md`.
[^campus]: story `2026-campus-outreach-engagement-summit.md`.
[^offerings]: news `260707-engagement-offerings.md`.
[^nsg]: story `2026-near-surface-geophysics-partnership.md`.
[^agu-gathering]: news `261212-agu-community-gathering.md`.
[^agu-si]: news `261212-summer-institute-gathering-agu.md`.
[^agu-lunch]: news `261215-agu-instructor-lunch.md`.
[^ciroh-sm]: news `261008-ciroh-science-meeting-2026.md`.
[^hydrofabric]: story `2026-community-hydrofabrics.md`.
[^fim]: story `2026-hand-fim-in-a-box.md`.
[^hackathon]: story `2026-model-evaluation-hackathon.md`.
[^software]: story `2026-software-citation-framework.md`.
[^integrity]: story `2026-scientific-integrity-debt.md`.
[^r2o]: news `261203-r2o-hydroinformatics-paper.md`.
[^engagement]: story `2026-engagement-data-outreach.md`.
[^cz-page]: `pages/critical-zone-science/index.vue`.
[^cz-products]: `content/critical-zone/products.json` on `main`, December 16, 2026: 2,917 entries (2,090 papers, 821 datasets, 6 software). The count changes as content PRs merge; recount at layout.
[^cz-paper]: story `2026-cznet-preferential-flow.md`.
[^orr]: news `261112-member-spotlight-alexandra-orr.md`.
[^prum]: story `2026-punwath-prum-hif.md`.
[^swot]: news `261008-swot-river-discharge-explorer.md`.
[^agu-funded]: news `261203-cuahsi-funded-researchers-agu26.md`.
[^members]: `content/members/institutions.json` on `main`, December 16, 2026: 100 entries by `category` (gi 85, pui 6, nonprofit 5, intl 4).
[^calgary]: news `260813-university-of-calgary-joins.md`.
[^amm]: event `261201-annual-membership-meeting.md`.
[^henok]: news `260601-new-staff-henok-tedla.md`.
[^board]: `pages/about/governance.vue` (legacy snapshot of November 6, 2026).
[^newstaff-feb]: newsletter `260212-february.md`.
[^newstaff-may]: newsletter `260514-may.md`.
[^team]: `content/team/full-team.json`.
[^mm-fin]: CUAHSI Annual Membership Meeting, December 1, 2026: slide "CUAHSI finances January to October 2026" (Steve Architzel, Board Treasurer).
[^mm-audit]: Same meeting: slides "From nine late audits to on time with no findings" (Jordan Read); source on the slide: Federal Audit Clearinghouse and CUAHSI audit reports.
[^mm-awards]: Same meeting: slide "CUAHSI Community Awards."
[^mm-board]: Same meeting: slides "New Directors, 2027 to 2029" and "Departing Directors."
[^mm-team]: Same meeting: slide "The CUAHSI team."
[^mm-skills]: Same meeting: Skills Certificate spotlight (Lindsay Platt).
[^mm-highlights]: Same meeting: slide "What CUAHSI did in 2026" and Jordan Read's remarks.
