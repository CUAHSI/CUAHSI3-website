# Navigation and layout evaluation

12 December 2026. Analysis only: no code, content or configuration changed. Shareable page with screenshots and
wireframes: https://claude.ai/artifact/1acb2sU3Hfbm11KrV9wrKq (private to Jordan until he shares it).

## Conclusion

The three complaints hold up when measured. On a phone, header and banner take half or more of the first screen on all
11 of the 13 measured pages that have a banner. On four pages a navy statistics band follows, the near colour of the
footer, so the first screen ends in what looks like the end of the page. About pages show the main menu and a second
row of six links; the other four sections reach their sub-pages four other ways.

Recommendation: Option B (one menu that opens to each section's pages, with breadcrumbs; About's pill row removed)
together with Option A (a compact title strip in place of the tall banner), then Option D (card-led section pages with
less prose) section by section as communications staff rewrite the copy. No URL changes. Jordan to choose.

## Method

- Live site, headless Chromium (the repo's Playwright, run from a scratch folder; no build in this checkout), 390 × 844
  and 1280 × 800. First-screen screenshots of each page are in the artifact.
- Pages: `/`, `/about`, `/data-platforms`, `/learn-train`, `/community`, `/hire-cuahsi`, `/about/governance`,
  `/about/membership`, `/about/impact`, `/about/impact/hydrolearn-ciroh-hackathon-2026`,
  `/community/events/gordon-catchment-science-2027`, `/community/news/summer-institute-gathering-agu-2026`,
  `/about/team/brianna-kearns`.
- "Banner" is the first `<section>` in `<main>` (PageHero; on About pages it includes SectionNav). "First link" is the
  first link or button in `<main>` below the banner and outside a `<nav>`. Words: `<main>` only.
- Not done: 768px; keyboard and screen-reader checks; visit data.

## Measurements

| Page | Header + banner, phone | Same, desktop | First link, phone (screens) | Words | Words in first phone screen | Phone screens long | Navigation on page |
|---|---|---|---|---|---|---|---|
| Home | 100% | 95% | 2.4 | 532 | 45 | 10.7 | header |
| About | 92% | 85% | 2.4 | 516 | 52 | 7.0 | header + About row |
| Data & Computing | 57% + navy 43% | 53% | 1.5 | 305 | 45 | 7.8 | header + 2 inline links |
| Learn & Train | 58% + navy 42% | 59% | 1.1 | 401 | 44 | 6.6 | header |
| Community | 71% | 66% | 1.4 | 796 | 89 | 9.0 | header |
| Hire CUAHSI | 54% | 55% | 1.1 | 489 | 80 | 5.7 | header |
| Governance | 59% | 54% | 3.2 | 216 | 56 | 5.3 | header + About row |
| Membership | 68% | 63% | 1.1 | 678 | 91 | 10.7 | header + About row |
| Impact index | 75% + navy 25% | 70% | 1.3 | 2,979 | 38 | 30.2 | header + About row |
| Impact story | 70% | 62% | 1.9 | 251 | 65 | 3.7 | header |
| Event | 8% (no banner) | 13% | 0.1 | 157 | 117 | 3.3 | header |
| News item | 8% (no banner) | 13% | 0.1 | 106 | 78 | 2.6 | header |
| Team profile | 50% | 41% | 0.9 | 71 | 66 | 2.6 | header |

Header: 67px on a phone (logo, search, menu; the CUAHSI wordmark is hidden below 640px), 103px on desktop (36px
utility strip + 66px bar; 11 interactive items). Footer: 21 links.

## Findings

1. **False bottom.** `StatsBand` (`bg-navy`, #0F2E44) sits directly under the banner on Home, Data & Computing,
   Learn & Train and Impact; the footer is `bg-navy-deep` (#0A2032). On Data & Computing and Learn & Train at 390px,
   banner plus band fill the whole first screen. The band shows the same four figures on all four pages. Elsewhere the
   banner ends in a thin rule over cream (About at 1280px: 85% banner, then only the top edge of the next block).
2. **Doubled navigation in About.** Header item, SectionNav pill and the kicker ("About · Governance") all mark the
   location. The phone menu lists only the five sections, and with it open the pill row shows beneath. Impact stories
   and team profiles sit under `/about/` but have no pill row. Other sections: Data & Computing uses two inline links in
   its banner, Learn & Train and Hire none, Community cards. `/learn-train/graduate-programs` is linked only from
   `AppFooter.vue` (checked with grep).
3. **Text-heavy.** 0 of 6 landing pages show a picture in the first phone screen. Community's banner lead is about 60
   words. Membership: 678 words, no subheadings. About: 516 words, one subheading. Impact index: 51 stories on one page,
   30 phone screens. The home page photo sits below the hero text on phones.
4. **Wayfinding.** No breadcrumbs (0 of 13). Four back-link labels on detail pages. Governance's first link is 3.2
   phone screens down; the board cards are not links.
5. **Templates.** Impact stories and team profiles use the tall banner; events and news have none and are the quickest
   pages to read. Each page passes its own spacing to `PageHero` (see its header comment), so banner sizes differ.

## Options

**A. Compact title strip.** Breadcrumb, title, one sentence; content in the first screen; StatsBand lighter, home only.
Fixes the false bottom and scroll distance; leaves the second menu (quieter) and text density. Cost: `PageHero` compact
form, `StatsBand`, a Breadcrumb component, the 29 pages using PageHero plus story and profile templates. Small. No URL
change.

**B. One opening menu.** Each header item opens a panel of that section's pages with one-line descriptions and a
featured link; phone menu becomes an accordion; SectionNav removed; breadcrumbs. Fixes the doubled navigation, hidden
pages and wayfinding; leaves banners and text. Cost: `AppHeader.vue` rewritten, one shared list of menu entries,
SectionNav removed from 7 About pages, Breadcrumb added. Medium. Risks: must open on click and close on Escape, not on
hover alone; cap entries per section. No URL change.

**C. Task-first.** Home page opens on six task tiles linking to existing pages; a fuller version adds audience pages
and a header switcher. Fixes home-page wayfinding only; the audience version adds a second classification beside the
sections. Cost: small (tiles) or large (audience pages, which are new URLs and need Jordan's approval under rule 8).
Needs visit data to choose the tasks.

**D. Card-led section pages.** Landing pages become a title, a grid of picture tiles, a "latest" row and the prose at
the bottom. Fixes text density, false bottom and scroll distance; needs photographs and rewritten copy. Cost: a Tile
component and six landing pages; mostly editorial work. No URL change.

## Staging plan (B + A, then D)

Each step is one PR (reviewer, log file, screenshot comparison, deploy preview). Copy changes are proposed by
communications staff and go in the same section's PR.

1. Menu entries and one-line descriptions agreed by communications staff (no code). Review: the list.
2. Header menu, Breadcrumb component, SectionNav removed from About. Review: each menu at 1280px by mouse and keyboard
   (Tab, Enter, Escape); phone accordion at 390px; one navigation on About pages.
3. Home: compact hero with photo in the first screen, StatsBand lower and light, task tiles. Review: first screen at both
   widths; the tasks named.
4. About: compact strip on 7 pages, stories and profiles; navy band off Impact. Review: each page at 390px.
5. Data & Computing (3 pages). Review: each platform reachable from the first screen.
6. Learn & Train (5 pages). Review: graduate programs in the menu.
7. Community (6 pages; event and news templates get the breadcrumb). Review: shortened overview lead; one event, one
   news item, the job board.
8. Hire CUAHSI, Contact, Support, Critical Zone Science; a last consistency pass.

## Noticed (outside the three complaints)

- The CUAHSI wordmark beside the logo is hidden on phones (`hidden sm:flex` in `AppHeader.vue`).
- Jobs sits in the desktop utility strip, not with Community.

## Decision

Jordan, 12 December 2026: go with B + A, then D, as staged above. Not yet started; the build happens in the main
session as reviewed PRs, beginning with step 1 (menu entries agreed by communications staff).
