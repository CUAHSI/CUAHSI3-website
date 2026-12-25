// Scenario tests: what a visitor does on the built site, one test each, from the audit scripts
// scripts/parity/a5-behaviour-new.mjs and a6-readiness-browser.mjs (CQ-B2, CUAHSI/CUAHSI3-website#122). See the README.
// Each test names the audit finding or fix it guards. Requests to other hosts are refused, so nothing leaves the machine and
// nothing is submitted: the tests read links and addresses, they never follow one to another site.
// Every test runs at both widths in the config unless it says otherwise (the phone menu exists below 768px only).
import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'
import { isOffSite } from './offsite'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '../..')
const site = path.join(repo, '.output/public')
if (!fs.existsSync(site)) throw new Error('No .output/public. Build first: npm run build:search')

const MAILCHIMP = 'https://cuahsi.us3.list-manage.com/subscribe?u=aad7e9257f329c1a46ebbd412&id=e9b95979ca'

// Refuse what the static build cannot answer (other hosts, the Netlify-only paths), with the smoke test's rule (offsite.ts).
async function open(page: Page, baseURL: string | undefined, p: string) {
  const base = baseURL!
  await page.route(url => isOffSite(url.href, base), route => route.abort())
  const res = await page.goto(p, { waitUntil: 'networkidle' })
  expect(res?.status(), `HTTP status of ${p}`).toBe(200)
}

// When an event is over, the way the site decides it (composables/useEventDay.ts, eventEnd): its end, or its start, and a
// date-only day ends at 23:59:59 UTC-12.
const eventOver = (e: { start: string; end: string }) => new Date(e.end.length === 10 ? `${e.end}T23:59:59-12:00` : e.end)

// Published events with a registration link, from content/events/, split by whether they have started.
type Ev = { slug: string; start: string; end: string; url: string }
function eventsWithRegistration(): { all: Ev[]; upcoming: Ev[]; over: Ev[]; ended: Ev[] } {
  const dir = path.join(repo, 'content/events')
  const all: Ev[] = []
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
    const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/)
    if (!m) continue
    const d = parse(m[1])
    if (d?.published && d.registration?.url && d.slug && d.start) all.push({ slug: d.slug, start: String(d.start), end: String(d.end ?? d.start), url: String(d.registration.url) })
  }
  // A broken read (the front-matter pattern, a moved field) must fail here, not skip the test.
  if (!all.length) throw new Error('read no published event with a registration link from content/events/')
  const now = Date.now()
  const byStart = (a: Ev, b: Ev) => +new Date(a.start) - +new Date(b.start)
  return {
    all: all.sort(byStart),
    upcoming: all.filter(e => +new Date(e.start) > now).sort(byStart),
    // over: ended more than a day ago (an event with no end: started), so neither the start rule nor an end rule
    // (A5 item 5, however it reads a date-only end) shows Register
    over: all.filter(e => +new Date(e.end) < now - 86_400_000).sort(byStart),
    // ended: over as the site decides it (eventOver), for the event-under-way test
    ended: all.filter(e => +eventOver(e) < now).sort(byStart)
  }
}

// A6, October finding H4: the phone menu button has a name and says whether it is open.
test('phone menu opens and closes, named, with aria-expanded', async ({ page, baseURL }, info) => {
  test.skip(info.project.name !== '390', 'the menu button is shown only below 768px')
  await open(page, baseURL, '/')
  const button = page.locator('header button[aria-controls="mobile-menu"]')
  await expect(button).toHaveAccessibleName('Open menu')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#mobile-menu')).toHaveCount(0)
  await button.click()
  await expect(button).toHaveAccessibleName('Close menu')
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  const menu = page.locator('#mobile-menu')
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('link', { name: 'Hire CUAHSI' })).toBeVisible()
  await button.click()
  await expect(page.locator('#mobile-menu')).toHaveCount(0)
})

// A5 function 1: search on the built site finds pages and takes you to one, at both widths (A5 item 4: phones had none).
test('search finds pages, says when nothing matches, and a result opens its page', async ({ page, baseURL }) => {
  await open(page, baseURL, '/')
  const trigger = page.locator('header').getByRole('button', { name: /^Search/ })
  await expect(trigger).toHaveCount(1)
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Search the site' })
  await expect(dialog).toBeVisible()
  const box = dialog.getByRole('textbox', { name: 'Search the site' })
  const results = dialog.locator('button.w-full')
  // real results first, so the search index has loaded before "No results for" is read (it shows while it loads)
  await box.fill('code of conduct')
  await expect(results.first()).toBeVisible()
  await box.fill('zzqxqxzz')
  await expect(dialog.getByText('No results for')).toBeVisible()
  await expect(results).toHaveCount(0)
  await box.fill('code of conduct')
  await expect(results.first()).toBeVisible()
  // Pagefind titles a result with its page's first <h1> (no pagefind config here), so the page opened must have that h1
  const title = (await results.first().locator('p').first().innerText()).trim()
  expect(title.length, 'result title').toBeGreaterThan(3)
  await results.first().click()
  await expect(page).toHaveURL(url => url.pathname !== '/')
  await expect(page.locator('h1').first()).toHaveText(title)
})

// A5 function 10: the job board's chips filter the list, and the expired listings can be shown and hidden.
test('jobs: a type chip narrows the list; expired listings show and hide', async ({ page, baseURL }) => {
  await open(page, baseURL, '/community/jobs')
  // one per listing: the title link, stretched over the card (a listing's "via" credit is a second link)
  const jobs = page.locator('main a[target="_blank"][class*="after:absolute"]')
  const all = await jobs.count()
  expect(all, 'job links on the board').toBeGreaterThan(0)
  const chip = page.getByRole('button', { name: 'Postdoc', exact: true })
  await chip.click()
  await expect(chip).toHaveAttribute('aria-pressed', 'true')
  const postdoc = await jobs.count()
  expect(postdoc, 'Postdoc listings').toBeGreaterThan(0)
  expect(postdoc, 'the Postdoc chip narrows the list').toBeLessThan(all)
  // each listing's type label sits beside its title link
  expect(await page.locator('main p:has(> a[class*="after:absolute"]) + span').allInnerTexts(), 'type of each listing shown')
    .toEqual(Array(postdoc).fill('Postdoc'))
  await page.getByRole('button', { name: 'All types', exact: true }).click()
  await expect(jobs).toHaveCount(all)
  const toggle = page.getByRole('button', { name: /^Show \d+ expired listings?$/ })
  if (await toggle.count()) {
    const n = Number((await toggle.innerText()).match(/\d+/)![0])
    await toggle.click()
    await expect(jobs).toHaveCount(all + n)
    await page.getByRole('button', { name: /^Hide \d+ expired listings?$/ }).click()
    await expect(jobs).toHaveCount(all)
  }
})

// A5 function 13: the events list's type chips filter the upcoming list.
test('events: a type chip narrows the upcoming list and All types restores it', async ({ page, baseURL }) => {
  await open(page, baseURL, '/community/events')
  const upcoming = page.locator('main h2:text-is("Upcoming") + div > a[href^="/community/events/"]')
  const all = await upcoming.count()
  expect(all, 'upcoming events').toBeGreaterThan(0)
  const chips = page.locator('main button[aria-pressed]')
  const names = (await chips.allInnerTexts()).map(t => t.trim()).filter(t => t !== 'All types')
  let narrowed = false
  for (const name of names) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true')
    const n = await upcoming.count()
    expect(n, `upcoming ${name} events`).toBeLessThanOrEqual(all)
    if (n > 0 && n < all) narrowed = true
  }
  expect(narrowed, 'at least one type chip narrows the list to some events').toBe(true)
  await page.getByRole('button', { name: 'All types', exact: true }).click()
  await expect(upcoming).toHaveCount(all)
})

// A5 functions 13 and 15: the recordings page's series chips filter the list, and Play loads the video in place.
test('cyberseminars: a series chip narrows the list; Play loads the video in place', async ({ page, baseURL }) => {
  await open(page, baseURL, '/learn-train/cyberseminars')
  const cards = page.locator('main [aria-label^="Play video:"]')
  const all = await cards.count()
  expect(all, 'recordings with a Play control').toBeGreaterThan(1)
  const series = page.locator('main button[aria-pressed]').nth(1)
  const name = (await series.innerText()).trim()
  await series.click()
  await expect(series).toHaveAttribute('aria-pressed', 'true')
  const n = await cards.count()
  expect(n, `recordings in "${name}"`).toBeGreaterThan(0)
  expect(n, `the "${name}" chip narrows the list`).toBeLessThan(all)
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await expect(cards).toHaveCount(all)
  await cards.first().click()
  await expect(page.locator('main iframe[src*="youtube-nocookie.com/embed/"]')).toHaveCount(1)
})

// The Critical Zone products list: the search box and the observatory select filter the table; nonsense says so and Clear restores.
test('Critical Zone papers: search, observatory filter, nothing-matches and Clear', async ({ page, baseURL }) => {
  await open(page, baseURL, '/critical-zone-science/papers')
  const rows = page.locator('main table tbody tr')
  const search = page.getByRole('searchbox', { name: 'Search' })
  await expect(search).toBeVisible()
  const all = await rows.count()
  expect(all, 'paper rows').toBeGreaterThan(0)
  await search.fill('soil')
  await expect.poll(() => rows.count(), { message: 'rows for "soil"' }).toBeLessThan(all)
  expect(await rows.count(), 'rows for "soil"').toBeGreaterThan(0)
  await search.fill('zzqxqxzz')
  await expect(page.getByText('Nothing matches.')).toBeVisible()
  await expect(rows).toHaveCount(0)
  await page.getByRole('button', { name: 'Clear', exact: true }).click()
  await expect(rows).toHaveCount(all)
  const select = page.getByRole('combobox', { name: 'Observatory or cluster' })
  const value = await select.locator('option').nth(1).getAttribute('value')
  await select.selectOption(value!)
  await expect.poll(() => rows.count(), { message: `rows for ${value}` }).toBeLessThan(all)
  expect(await rows.count(), `rows for ${value}`).toBeGreaterThan(0)
})

// Issue 9: the member lookup on /hire-cuahsi confirms a member institution, and offers to join otherwise.
test('hire CUAHSI: the member lookup confirms a member, and offers membership for a non-member', async ({ page, baseURL }) => {
  await open(page, baseURL, '/hire-cuahsi')
  const box = page.getByRole('textbox', { name: 'Find your institution' })
  await box.fill('zzqxqxzz')
  await expect(page.getByRole('link', { name: /Your institution can join/ })).toBeVisible()
  await box.fill('Utah')
  const match = page.locator('main button', { hasText: /Utah/ }).first()
  await expect(match).toBeVisible()
  const name = (await match.innerText()).split(' · matches ')[0].trim() // without a matched other name, if one is shown
  await match.click()
  await expect(page.getByText(`✓ ${name} is a member institution`)).toBeVisible()
})

// PR 203 (Jordan, 13 December 2026: "university" showed only a subset): every match shows, not the first 8, and the list closes
// when focus leaves the lookup or on Escape (its old close handler threw on every blur, footgun 20, and the list never closed).
test('hire CUAHSI: the member lookup lists every match and closes when left', async ({ page, baseURL }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await open(page, baseURL, '/hire-cuahsi')
  const box = page.getByRole('textbox', { name: 'Find your institution' })
  await box.fill('University')
  const matches = page.locator('main button', { hasText: /University/ })
  await expect(matches.first()).toBeVisible()
  expect(await matches.count(), 'matches for "University"').toBeGreaterThan(8)
  // Ranked (Jordan, 13 December 2026): names that start with the text come first
  await expect(matches.first()).toHaveText(/^University/)
  await page.keyboard.press('Escape')
  await expect(matches.first()).toBeHidden()
  await expect(box).toBeFocused()
  await box.click()
  await expect(matches.first()).toBeVisible()
  await page.getByRole('heading', { level: 1 }).click()
  await expect(matches.first()).toBeHidden()
  // A member's other name in the registry finds it, and the list says which name matched
  await box.fill('Penn State')
  await expect(page.locator('main button', { hasText: 'Pennsylvania State University' })).toContainText('Penn State')
  expect(errors, 'page errors').toEqual([])
})

// PR 227 (A5 finding: a quote form that submitted nothing): the quote is an e-mail link whose subject names the service chosen.
test('hire CUAHSI: no dead quote form; the e-mail link carries the chosen service', async ({ page, baseURL }) => {
  await open(page, baseURL, '/hire-cuahsi')
  await expect(page.locator('main form')).toHaveCount(0)
  const mail = page.getByRole('link', { name: 'E-mail connect@cuahsi.org' })
  // the heading names the service chosen: "Tell us what you need. <service> and other work welcome."
  const heading = page.locator('main h2', { hasText: 'Tell us what you need' })
  const serviceNamed = async () => ((await heading.innerText()).match(/Tell us what you need\. (.+) and other work welcome/) ?? [])[1]
  const before = await serviceNamed()
  const card = page.locator('main button[aria-pressed][aria-label^="Choose "]').nth(1)
  await card.click()
  await expect(card).toHaveAttribute('aria-pressed', 'true')
  const service = await serviceNamed()
  expect(service, 'the service named after choosing a card').toBeTruthy()
  expect(service, 'choosing another card changes the service').not.toBe(before)
  await expect(mail).toHaveAttribute('href', `mailto:connect@cuahsi.org?subject=${encodeURIComponent(`Quote request: ${service}`)}`)
})

// PR 227 (A5 findings: a home sign-up box that did nothing; a Constant Contact link that was broken): every Subscribe link
// goes to the one Mailchimp sign-up, and the home page has no e-mail box.
for (const p of ['/', '/community', '/community/newsletter']) {
  test(`newsletter: Subscribe on ${p} goes to the Mailchimp sign-up`, async ({ page, baseURL }) => {
    await open(page, baseURL, p)
    const links = page.locator('main a', { hasText: /Subscribe/ })
    expect(await links.count(), 'Subscribe links').toBeGreaterThan(0)
    for (const href of await links.evaluateAll(a => a.map(x => x.getAttribute('href')))) expect(href).toBe(MAILCHIMP)
    if (p === '/') await expect(page.locator('main input[type="email"]')).toHaveCount(0)
  })
}

// A5 function 8: the Register button shows for an event that has not started, and not for one that ended more than a day
// ago, where the page says it has taken place. An event under way is the next test.
test('events: Register shows for an event not started, and not for one that has ended', async ({ page, baseURL }) => {
  const { upcoming, over } = eventsWithRegistration()
  test.skip(!upcoming.length || !over.length, 'needs one upcoming and one ended event with a registration link')
  // the last to start, and the last to have ended, so neither changes state during a run
  const next = upcoming[upcoming.length - 1]
  const past = over[over.length - 1]
  await open(page, baseURL, `/community/events/${next.slug}`)
  const register = page.getByRole('link', { name: /^Register/ })
  await expect(register).toBeVisible()
  await expect(register).toHaveAttribute('href', next.url)
  await open(page, baseURL, `/community/events/${past.slug}`)
  await expect(page.getByText('Registration is open')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /^Register/ })).toHaveCount(0)
  await expect(page.getByText('This event has already taken place.')).toBeVisible()
})

// A5 item 5, an event under way, on a set clock (Register used to go at the start): the browser's time is put halfway between the start and the last day of a
// multi-day event, so the test needs no event to be running today. The page takes the real time when it opens.
test('events: an event under way keeps Register, and the events list files it under Upcoming', async ({ page, baseURL }) => {
  const { ended } = eventsWithRegistration()
  // one that has already ended, so the built page (built after it) files it as past and only the page's own clock, set
  // below, can bring Register back and move it to Upcoming: the checks cannot pass on the build's HTML alone
  const span = ended.filter(e => e.end.slice(0, 10) > e.start.slice(0, 10))
  test.skip(!span.length, 'needs a multi-day event with a registration link that has ended')
  const ev = span[span.length - 1]
  const lastDay = new Date(`${ev.end.slice(0, 10)}T12:00:00Z`)
  await page.clock.setFixedTime(new Date((+new Date(ev.start) + +lastDay) / 2))
  await open(page, baseURL, `/community/events/${ev.slug}`)
  await expect(page.getByRole('link', { name: /^Register/ })).toHaveAttribute('href', ev.url)
  await expect(page.getByText('This event has already taken place.')).toHaveCount(0)
  // and on its last day, from noon UTC, which is still that day in the Americas
  await page.clock.setFixedTime(lastDay)
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.getByRole('link', { name: /^Register/ })).toHaveAttribute('href', ev.url)
  // and the events list files it under Upcoming, not Past, on that day
  await open(page, baseURL, '/community/events')
  const link = `a[href="/community/events/${ev.slug}"]`
  await expect(page.locator(`main h2:text-is("Upcoming") + div > ${link}`)).toHaveCount(1)
  await expect(page.locator(`main h2:text-is("Past") ~ * ${link}`)).toHaveCount(0)
})

// A6 (the 404 page): an address with no page answers 404 and says the page was not found. Served the way Netlify serves
// it, from 404.html. The page is error.vue (13 December 2026); before that it was Nuxt's default.
test('an address with no page answers 404 and says so', async ({ page, baseURL }) => {
  const base = baseURL!
  await page.route(url => isOffSite(url.href, base), route => route.abort())
  const missing = '/scenario-no-such-page/'
  await page.route(base + missing, route => route.fulfill({ status: 404, contentType: 'text/html', body: fs.readFileSync(path.join(site, '404.html')) }))
  const res = await page.goto(missing, { waitUntil: 'networkidle' })
  expect(res?.status()).toBe(404)
  await expect(page.getByText(/not found/i).first()).toBeVisible()
})

// Footgun 21 (13 December 2026): a link in content markdown to a file the site serves (an annual-report PDF, a full-size
// picture) was routed inside the app, which has no page there, so a click showed the 404 page. The browser must fetch the
// file itself. Here the Virtual University map, whose link opens the full-size picture.
test('a content link to a file loads the file, not the 404 page', async ({ page, baseURL }) => {
  await open(page, baseURL, '/learn-train/programs/virtual-university/')
  const link = page.locator('main .ow-prose a[href$=".png"]').first()
  const href = await link.getAttribute('href')
  expect(href, 'the map links to its full-size picture').toMatch(/^\/program-images\/.+\.png$/)
  const [res] = await Promise.all([
    page.waitForResponse(r => new URL(r.url()).pathname === href && r.request().resourceType() === 'document'),
    link.click()
  ])
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toMatch(/^image\/png/)
})
