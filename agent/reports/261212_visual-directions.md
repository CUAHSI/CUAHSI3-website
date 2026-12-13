# Visual directions for the CUAHSI site

12 December 2026. Design only: no code, content or configuration changed. Mock-ups on a design canvas:
https://claude.ai/artifact/TCe2QtV9TYboyYYHp4Z33u (private to Jordan until he shares it).

## Why

Staff say the site is text-heavy, its tall banners make pages look finished above the fold, and About has a doubled
menu. The menu and title-strip plan (`261212_navigation-layout-evaluation.md`, B + A then D) fixes structure. Jordan
asked for something else: different looks for the layout and visual style, to react to. This is that.

What every direction moves away from: the cream gradient banner with a headline and paragraph, monospace labels,
grids of small bordered cards with small grey text, little photography above the fold, and long prose on section pages.

All three keep the five sections, today's page addresses and the CUAHSI logo (the 25th-anniversary mark in the footer).
Each is shown as home, Learn & Train and one impact story (Snow Measurement Field School 2026), at 1280px and 390px:
18 artboards. Photos and text come from the repo (`public/story-images/`, `public/site-images/`,
`public/newsletter-images/`, `public/news-images/`, `public/team/headshots/`, `content/`). Copy is shortened in all
three; each section below says where.

## A. Field Notes: photo-led, editorial

**Idea.** The site reads like a field magazine: big photos of people and places carry each page, with a serif
headline and short captions.

**Changes.** Full-bleed photo hero with the headline in a solid navy box; Newsreader headlines, Public Sans text; a
lead story with two smaller ones; programs as photo rows; events as a dated list; captions and credits on large pictures.
Navy stays, as solid bands.

**Copy.** Section intros cut to one sentence, program blurbs about half their length, story body lightly trimmed.

**Trade-offs.** Needs the most good photography: 33 of 51 published impact stories have a picture, 9 carry a photo
credit, and 2 of 56 events have one. Needs a standfirst per lead story and someone to pick the lead each week. Text
never sits on a photo, so contrast is easy.

**Cost.** Medium: fonts and colour tokens (rule 8), new header and footer, photo hero, compact title block in place of
PageHero (29 pages), new story template, home and six landing pages. About 6 to 8 PRs, plus comms time on photos.

## B. Instrument: data and maps up front

**Idea.** Lead with what CUAHSI runs and measures: a live gage, maps, HydroShare figures, deadlines on a timeline,
programs in a sortable table.

**Changes.** Dark hero with a real map figure (streamflow bias at US gages, from the model evaluation hackathon), the
live USGS gage card and a HydroShare search box; Archivo condensed for headings and figures, Inter for text; figures in
light tiles, not a navy band; Learn & Train as a directory with countdowns, filters and searches; an "at a glance"
panel on stories built from front matter.

**Copy.** Hero lead dropped, program blurbs turned into table cells, story body cut to three paragraphs.

**Trade-offs.** Every figure needs a source, a date and someone to refresh it. A member map needs locations for the
100 institutions, which `content/members/institutions.json` does not hold (the mock-up shows a slot). Least photography
of the three. Can read as a technical portal; people appear less.

**Cost.** Medium to large: fonts and tokens (rule 8), restyled GageCard, figure tiles, filterable program table,
deadline timeline from events, story metadata panel (fields mostly exist). A member map is a schema change. About 7 to
10 PRs.

## C. Open Water: calm, spacious, image tiles

**Idea.** Quiet and roomy: large rounded photo tiles with one or two words each, very little prose, no dark bands.

**Changes.** Pale cool ground in place of cream, white tiles, blue-grey text; one typeface (DM Sans); a white pill
menu; home as photo, section tiles, a "Now" row and a story mosaic; Learn & Train as a tile mosaic with two number
tiles; story as photo, title, fact pills, two paragraphs.

**Copy.** The most cut: landing pages keep a title and one line; program descriptions move to each program's page;
story body down to two paragraphs.

**Trade-offs.** Many photos that crop well, or the same ones repeat (the mock-up already reuses some). Visitors must
click to learn what a program is. Fine for five programs, not for long lists (stories, events), which still need a
list view.

**Cost.** Small to medium: one font, a few tokens (rule 8), one Tile component in three sizes, new header and light
footer, compact title block. About 5 to 7 PRs. Lowest build cost, highest photo demand per page.

## Notes

- Figures used: 100 members (registry), 35,816 HydroShare visitors, 107,244 files and 1,365 cloud sessions
  (January to August 2026), 936 AI agent downloads (`content/research/`), 116 graduate programs
  (`content/graduate-programs/programs.json`), 350+ cyberseminars and 250+ Summer Institute alumni (as the site states
  them today). `[reading]`, `[length]` and `[figure]` mark values the mock-up could not fill.
- Not checked: rendering in a browser (the canvas was not opened here); keyboard and screen-reader behaviour; 768px.
- The CUAHSI wordmark PNG in the repo is 300 × 79 px; a vector logo would be needed for any of these headers.

## Decision

Jordan, 12 December 2026: direction C (Open Water). Nothing built yet. Next: refine C and stage it against the B + A
then D plan in `261212_navigation-layout-evaluation.md` (C's tile pages are a visual form of option D).
At Jordan's request, C's home page now also carries B's HydroShare figures (January to August 2026) as four white
tiles between the section tiles and "Now", at both widths.
