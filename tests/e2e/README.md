# Smoke test: every built page

`smoke.spec.ts` opens every `*.html` file in `.output/public` in Chromium, at 390px and 1280px wide, and fails a page on:

- an uncaught error (`pageerror`) or any `console.error`;
- any console message about hydration (Vue's "Hydration completed but contains mismatches.", and the detailed warnings);
- no `<main>`, or a `<main>` with no text;
- a `<title>` containing "Nuxt".

```bash
npm run build:search
npm run test:e2e                                                      # all pages, both widths (about 80 s on the Mac); CI runs this
npx playwright test -c tests/e2e/playwright.config.ts                 # the same, written out
npx playwright test -c tests/e2e/playwright.config.ts -g '/community/jobs/$' --project 1280   # one page, one width
```

It serves the build on port 4101 (`scripts/serve-static.mjs` with `PORT=4101`), so it can run while the visual
comparison holds 4100. It takes no screenshots, so it should run on Linux too; `.github/workflows/verify.yml` runs it on every pull request after `verify.sh --build` (added 14 November 2026; the first Linux run is that PR's own CI run). The visual config at the root
(`playwright.config.ts`, `tests/visual/`) and this one do not pick up each other's tests.

What it does not count, and why (in `smoke.spec.ts`; the blocked hosts and paths in `offsite.ts`, which the scenarios use too):

- Requests to other hosts, and to the three paths that exist only on Netlify (`/api/gage/`, `/api/geo`,
  `/flooding-gages.json`), are blocked, so a run does not depend on the network. Chromium's "Failed to load resource" for
  those, and only those, is ignored. A missing file of our own still fails. One cost: the home page's gage card never
  gets its data here, so its client code beyond the "no reading" state is not exercised. (`/flooding-gages.json` is
  blocked even when `scripts/flooding-gages.mjs` has written it into the build.)
- Redirect stubs (a `<meta http-equiv="refresh">` page, the 15 under `/highlights/`) are not opened: the test checks
  that the target is a built page, which has its own test.
- `404.html` and `200.html` are Nuxt's fallback shells. Each is opened at an address that does not exist, the way
  Netlify serves `404.html`; Nuxt's own "Page not found" log line and the 404 status of that address are ignored.

## Scenarios: what a visitor does

`scenarios.spec.ts` (CQ-B2, CUAHSI/CUAHSI3-website#122) drives the controls a visitor uses, built from the audit scripts
`scripts/parity/a5-behaviour-new.mjs` and `a6-readiness-browser.mjs`. It runs with the smoke test (same config, same
`npm run test:e2e`, same CI job). Each test names the audit finding or fix it guards:

| Test | Guards |
|---|---|
| Phone menu: named, `aria-expanded`, opens and closes (390 only) | A6, October finding H4 |
| Search: results, "No results for" (read once the index has loaded), a result opens the page it names; one Search button, at both widths | A5 function 1, item 4 |
| Jobs: a type chip narrows the list to that type; expired listings show and hide | A5 function 10 |
| Events: a type chip narrows the upcoming list, not to nothing | A5 function 13 |
| Cyberseminars: a series chip narrows the list; Play loads the video in place | A5 functions 13 and 15 |
| Critical Zone papers: search, observatory filter, "Nothing matches", Clear | the products list |
| Hire CUAHSI: the member lookup | issue 9 |
| Hire CUAHSI: no form; the e-mail link's subject names the service chosen | A5 function 5, PR 227 (the dead quote form) |
| Newsletter: every Subscribe link on `/`, `/community`, `/community/newsletter` is the Mailchimp sign-up; no e-mail box on `/` | PR 227 (the dead home box, the broken Constant Contact link) |
| Events: Register shows for an event not started, and not for one that ended more than a day ago, which says it has taken place | A5 function 8 |
| Events: Register stays up while a multi-day event is under way, through its last day (the browser's clock set to the event) | A5 item 5 |
| An address with no page answers 404 and says "not found" | A6 (the 404 page) |

Each test was seen to fail with a bug put back, at one or more of its assertions, not at all of them: two builds, the
first with one bug for each of the 13 tests and the second with one for 10 of them, aimed at assertions the first did
not reach. The PR that added them lists the bugs and the assertions neither build reached. Requests the static build cannot answer are refused with the
smoke test's rule (`offsite.ts`) and nothing is submitted; the tests read addresses, they never follow one off the site.
The Register tests read `content/events/` (and fail if they read none) to pick an event that has not started, one
that ended more than a day ago, and a multi-day event, whose middle and last day they reach by setting the browser's
clock (`page.clock`), so they need no fixed date. The event page decides with `eventEnd()` in `composables/useEventDay.ts`.

```bash
npx playwright test -c tests/e2e/playwright.config.ts tests/e2e/scenarios.spec.ts   # the scenarios only, about 10 s
```

## Known failures

`known-failures.txt` lists pages that fail today, one line each: `path | 390, 1280 or both | reason`. A listed page
is expected to fail (`test.fail`); when it starts passing, the test fails ("Expected to fail, but passed") until the
line is removed, and a line naming a page that is not built fails too. So the list can only shrink. Do not add a
line to make a new failure pass: fix the page, or ask Jordan. A line naming a redirect stub or a page already named
also fails. Limit: a listed page that fails for a further reason still counts as the expected failure (for the two
shells, that hides anything else that goes wrong on the 404 page until the error page is fixed).

## Production builds and hydration mismatches

Tested 14 November 2026 with deliberate mismatches: a production build logs one generic
`console.error("Hydration completed but contains mismatches.")` for a text or node mismatch, with no detail, and
nothing at all for a mismatch in an attribute such as `style` (footgun 13). Vue only checks attributes in production
when `__VUE_PROD_HYDRATION_MISMATCH_DETAILS__` is on; with it on, the style mismatch was reported. The site does not
turn it on (that is a `nuxt.config.ts` change, rule 8). So this smoke test cannot catch a footgun-13 failure (a wrong
attribute left by hydration); the visual comparison and a person looking still have to.

Also out of its reach: anything after the page goes network-idle, and anything that only happens on scroll or click.
