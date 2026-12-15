---
paths:
  - "pages/**"
  - "components/**"
  - "composables/**"
  - "assets/**"
  - "server/**"
  - "netlify/**"
  - "app.vue"
  - "nuxt.config.ts"
  - "tailwind.config.ts"
  - "scripts/**"
  - "public/**"
  - "tests/**"
  - "playwright.config.ts"
  - "eslint.config.mjs"
---

<!-- Split from CLAUDE.md on 14 November 2026 (org issue 124). Loaded by Claude Code when a matching file is read or edited. Other tools: AGENTS.md names this file. The footgun entries below are the symptom and the fix; the history of each is in docs/footguns.md under the same number. The sections after the footguns moved unchanged. -->

# Site code rules

## Known footguns

Each one built cleanly and was wrong. Symptom and fix here; the history (when, what was tried,
what is unverified) in `docs/footguns.md`. Check the changed files against every number.

1. **`queryContent('news')` also returns `/newsletter/` content.** Nuxt Content matches
   by path prefix, and `/newsletter/2026-06` starts with `/news`. Always filter, with the trailing slash:
   ```js
   const items = computed(() =>
     (allItems.value ?? []).filter(item => item._path?.startsWith('/news/'))
   )
   ```
   Check every new `queryContent()` call for the same kind of collision. `npm run lint` fails
   `queryContent('news')` (any content folder name that starts another) in a file whose script has no `startsWith('/news/')`.
2. **`<component :is="cond ? 'a' : 'NuxtLink'">` renders but does not navigate.** Use explicit
   `v-if` / `v-else` with real `<a>` and `<NuxtLink>` tags. `npm run lint` fails a ternary `:is`, or one with the string `NuxtLink`, on `<component>`.
3. **Unverified: an apostrophe inside a static `style="..."` attribute.** Reported to crash the Vue
   compiler; not reproduced, and 231 such lines build. No check. If a build ever fails on a style
   attribute with an apostrophe, record the exact error in `docs/footguns.md`.
4. **Vue reuses DOM nodes across `v-for`, including `<img src>`.** A `:key` on a wrapping
   `<template v-for>` is not enough (Vue looks past the template to the rendered children). Symptom: the
   right content flashes, then a neighbour's replaces it. Use one stable keyed element per iteration. Do not switch
   element types mid-list.
5. **`findOne()` throws when nothing matches.** Always `.findOne().catch(() => null)`. `npm run lint` fails a `findOne()` not directly followed by `.catch`. On a
   built page where no match is a real outcome, that `null` is footgun 19.
6. **`throw createError()` inside `setup()` breaks client-side navigation in dev.**
   Use a `notFound` computed that the template renders conditionally (as in
   `pages/community/news/[slug].vue`); `verify.sh` fails a `throw createError` in `pages/` or `components/`.
7. **Bare JSON arrays in `content/` get wrapped.** Nuxt Content warns and moves the
   array into `.body`. Unwrap: `Array.isArray(data.value?.body) ? data.value.body : []`. `npm run lint` fails a file
   that queries such a folder and has no `Array.isArray(... .body)` (per file; a query whose `.where()` asks for `_extension: 'md'` is not counted).
8. **`nitro.prerender.failOnError: false` is deliberate.** Without it, a dynamic-route
   404 aborts the whole build. Leave it.
9. **A bulk edit once corrupted a template literal and broke the build.** The backtick
   balance check in `verify.sh` exists because of it. See "Bulk edits" in `AGENTS.md`.
10. **Inline styles beat classes.** Turning an inline style into a Tailwind class changes an element
    that had a class and an inline value for the same property, and wakes classes that were dead under
    it (`hover:text-white` under an inline `color`). Use the exact arbitrary form when the inline style
    was exact: `grid-cols-N` is `minmax(0,1fr)`, not `1fr`; `items-start` is `flex-start`, not `start`;
    `antialiased` adds a property; the build adds `-webkit-backdrop-filter`. An old `font:` shorthand
    needs `leading-[normal]`, never with an explicit `leading-*` on the same element. For text that had
    a plain inline `font-family`, write that family as an arbitrary value (`font-['DM_Sans']`), so the
    fallback list stays the one the inline style had (a different fallback changes arrows and ticks). No pattern finds this: check with
    `node scripts/style-compare.mjs` and `npm run visual:compare`.
11. **A build modified a tracked file: `public/robots.txt`.** `@nuxtjs/robots` renames
    `public/robots.txt` to `public/_robots.txt` on every build or dev run. The source lives at
    `assets/robots.txt`; `verify.sh` fails if `public/robots.txt` exists.
12. **Not showing data on a page does not stop the site publishing it.** `@nuxt/content` v2 writes every
    content file, whole, into `/api/_content/*.json` in the static output (taking the emails off `/member-portal`
    left all 229 there). A field that must not be public has to be removed when the file is parsed
    (`server/plugins/strip-rep-emails.ts` does it for `content/members/reps.json`); `scripts/check-member-emails.mjs`
    (in `verify.sh --build`) fails the build on any member address (plain, %40 or &#64;) in `.output/public` or `.output/server`. The dev server serves `/api/_content/*` live; the plugin covers it, the check does not.
    The file is still in the repository, which is public.
13. **A page that compares dates with `new Date()` hydrates wrong.** The browser runs on a later day than
    the build, so a date that decides which list an item is in renders differently, and items keep the
    wrong tag colour. Take the time from `useState('<page>-rendered-at', () => Date.now())` and set it to
    the real time in `onMounted`, as the job board, the home page and the events pages do. Do not call
    `new Date()` inside a `computed` that picks what to render (a handler or a one-off format is fine). `npm run lint` fails
    a clock read inside `computed()` or `ref()`/`reactive()`, at the top of the script, in a callback that runs at once (`filter`,
    `sort`), or in a template expression; not one in a named helper, a handler or a callback that runs later (`onMounted`,
    `useState`). It does not see a computed that calls a helper which reads the clock. `components/GageCard.vue` is exempt in
    its script (reason in `eslint.config.mjs`).
14. **A `watch()` on a computed, placed above what the computed reads, crashes the page and the build passes.**
    `watch()` runs the computed at once, before the `const` it reads is declared. Put a `watch()` after the
    declarations it depends on (the end of `<script setup>` is safe), and run `npm run visual:compare` after
    any change to a page's script. `npm run lint` fails a `watch()` whose source reads, directly or through a computed or
    function, a `const`, `let` or class declared below it in the script, or in the function the `watch()` is in.
15. **`window.location.search` is empty in `onMounted` on a statically generated page, though the address bar has a query.**
    Read the query with `useRoute().query` inside `onMounted` (not in `setup`; footgun 13). Write the choice
    back with `router.replace({ query })`, not `history.replaceState`, so the router and the address agree on Back.
    Seen only with `npx serve`; the cause was not isolated and Netlify was not tried. `verify.sh` fails `location.search`
    (and `location['search']`, `{ search } = location`) in the site code, a comment included; it does not see `new URL(location.href)`.
16. **An event's date printed from `new Date(start)` is a day late for an evening event.** The pages format dates with
    `timeZone: 'UTC'`, and `2026-12-09T18:00:00-08:00` is already 10 December in UTC. Print the day written in the file with
    `eventDay(start)` (`composables/useEventDay.ts`); keep `new Date(start)` for upcoming-or-past comparisons. `verify.sh` fails
    `new Date(x.start)` or `new Date(x.end)` followed directly by `.toLocale…`, `.getUTC…` or `.toISOString`; it does not see a
    helper that takes the date as an argument.
17. **A second file in a content folder empties a page that picked its file by extension.** `queryContent('x').where({ _extension: 'json' }).findOne()`
    returns the first JSON file under `content/x*`, sorted by name; with a `_path` guard after it, the page gets nothing and shows empty
    lists, and the build and the smoke test pass. Query the file by its `_path` (`where({ _path: '/x/file' })`). `verify.sh` (check 8f)
    fails the one-line form when more than one file of that extension sits under `content/<folder>*`.
18. **A link inside a markdown heading breaks hydration, and the build passes.** The content renderer wraps every `##` to `####`
    heading in its own anchor link, so `#### Town Hall: [Session](url)` nests one `<a>` in another; the browser splits them and the
    page logs "Hydration completed but contains mismatches". Put the link on the line under the heading. `verify.sh` (check 8g)
    fails a `##` to `####` line in `content/` that holds a markdown link, a reference link, a bare URL or a raw `<a>`; the smoke test catches the hydration error.
19. **A `useAsyncData` that returns `null` on a built page makes the browser fetch again, and a 404 follows.** While the page hydrates,
    Nuxt keeps the build's value only if it is not `null` or `undefined`; otherwise it re-runs the query, and the static build wrote no
    answer for it. Where no match is a real outcome on a page that is built (a profile with no `content/team/<slug>.md`), return a value
    that is not null: query a list (`.find().catch(() => [])`) and take `[0]` in a computed, as `pages/about/team/[slug].vue` does. The dev
    server warns ("must return a value"); the build passes. `verify.sh --build` (check 17, `scripts/check-null-payloads.mjs`) fails a
    built page whose stored `useAsyncData` value is `null` or `undefined`, or whose query threw during the build (no value is stored then,
    and the browser re-runs it too); the smoke test fails the console 404.

20. **A browser global called in a template expression throws, and the build passes.** A Vue template reaches only the component
    and a short list of JavaScript globals (`Math`, `Date`, `JSON`, `Intl`, `console` and a few more), so `@blur="setTimeout(...)"`
    compiles to `_ctx.setTimeout` and throws "setTimeout is not a function" each time it runs; the page logs the error and the handler
    does nothing. Put the call in a function in `<script setup>` and call that. `verify.sh` (check 8h) fails, inside `<template>`, a
    double-quoted bound attribute (`@`, `:`, any `v-` directive) or `{{ }}` on one line that names `setTimeout`, `setInterval`,
    `clearTimeout`, `clearInterval`, `window.`, `document.`, `localStorage`, `sessionStorage`, `navigator.`, `alert(` or `fetch(`. It does
    not see an expression split across lines, a single-quoted attribute, `window?.`, or other globals (`location.`, `history.`,
    `globalThis`); a string that ends a sentence with "window." or "document." is a false alarm.
21. **A link in content markdown to a file the site serves opens the 404 page, and the build passes.** The content module renders
    every markdown link as a `NuxtLink`, which routes a site path inside the app; `/documents/annual-reports/annual-report-2025.pdf`
    or `/program-images/x.png` has no page there, so a click shows the 404 page, though the file is served (a typed address or
    a reload loads it). `components/content/ProseA.vue` replaces the module's link and renders a plain `<a>` for a path whose last
    part has an extension. Keep that branch if you change it. The smoke test's scenario "a content link to a file loads the file"
    clicks one (the Virtual University map); the link check does not see this (the target exists).

## Layout: never put `grid-template-columns` in a `style` attribute

Inline styles cannot be overridden by media queries. This caused a total mobile failure
across 44 grids in 20 files. The old `.rgrid` / `.rg-*` helper classes and the `--cols`
variable were retired in the Tailwind migration (roadmap task 4). Write responsive grids
as mobile-first utilities, with the same breakpoints the old helpers had:

```html
<!-- card grid: 1 column, 2 from 640px, 3 from 900px -->
<div class="grid grid-cols-[1fr] gap-[18px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
<!-- two-track layout (hero, sidebar): stacked until 900px -->
<div class="grid grid-cols-[1fr] gap-[48px] min-[900px]:grid-cols-[minmax(0,1fr)_240px]">
```

- Use the exact track list (`1fr`, `minmax(0,1fr)`) the design needs: `grid-cols-2` writes
  `minmax(0,1fr)`, which differs from `1fr` when an item is wider than its track.
- `.site-container` (in `assets/css/global.css`): responsive horizontal padding, 40px down to 20px.
- `verify.sh` still fails on `grid-template-columns` inside a `style="..."` attribute on one line; it does not
  see a value built across several lines, so do not rely on it for those.

## Deliberate oddities. Do not fix.

- **`content/research/` renders at `/about/impact/`.** Left from an IA change. Changing
  it breaks every query and link.
- **`pages/highlights/` holds 301 redirect stubs** to `/about/impact`. They preserve
  URLs used in NSF reporting and newsletter back issues.
- **The `slug` frontmatter field drives URLs, not the filename.** Renaming a content
  file never changes its URL.

## Design tokens

One typeface, `DM Sans` (`font-dm`, also the base font on the wrapper in `app.vue` and on `body`; Google Fonts loads
weights 400, 500 and 600 only, so use `font-medium` or `font-semibold`, not `font-bold`).

Colours (the Open Water look, direction C, Jordan 12 December 2026): ground `#F3F7F8` (page background), deep `#12303F`
(text), steel `#4A6170` (secondary text), pool `#DCEEFA` (highlight), water `#1F6FB2` (links); not `slate` or `sky`,
which would replace Tailwind's scales of those names. White tiles and cards, rounded 22px (28px for large ones).
Category colors are `oklch()` values in `composables/useCategoryColor.ts`. The older fonts (Schibsted Grotesk, Hanken
Grotesk, Space Mono) and the older palette's Tailwind names (ink, navy, clay, sand, paper, muted and others) were removed
on 13 December 2026, once no class used them; the old values written as hex in pages went the same day. One is kept on
purpose: the clay `#C0603C` for co-authors in `CzNetwork` (and its light blue `#7FC0EE` for links to outside it). `<code>` now takes Tailwind's default monospace stack (it was Space Mono). The plan is in `agent/reports/261212_visual-directions.md`.
Shared pieces: `OwTitle` (breadcrumbs, heading, lead; it replaced `PageHero`, removed in step 8), `OwTile` (a photo tile with a white
label card, or a pool text tile), `StatsBand` (white figure tiles) and the `.ow-prose` class for long text (in `assets/css/global.css`).
Also `CzProductList`, `CyberseminarCard`, program photos from `composables/useProgramPhotos.ts`, `FilterChip` and the newsletter
reading style `.newsletter-prose`. Every page was converted section by section (steps 1 to 8, PRs 197 to 204).

`app.vue` wraps every page with `AppHeader`, `NuxtPage` and `AppFooter`. Pages contain
no nav or footer markup. Nav has five items: About, Data & Computing, Learn & Train,
Community, Hire CUAHSI. Each but Hire CUAHSI opens a panel of its pages; the list is `siteMenu` in
`composables/useSiteMenu.ts`, the one place to change a menu entry. `footerLinks` there (Support CUAHSI, Contact, Member
Portal) is the row at the foot of every page and under the phone menu. `/member-portal` is linked from that row and under
About (Jordan, 15 December 2026); it was once listed here as unlinked on purpose. It has no access control: org issue 219.
