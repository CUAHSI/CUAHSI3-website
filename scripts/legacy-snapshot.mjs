#!/usr/bin/env node
// Web-archive snapshot of the legacy Critical Zone sites before they retire (Critical Zone epic, ticket T3; refreshed in T16).
// Writes standard WARC files (one gzip member per record) that open in ReplayWeb.page, plus lists of what was fetched.
// Read-only toward the sites: GET only, `Crawl-delay: 3` honoured per host (both sites' robots.txt said only that on
// 28 October 2026; this script does not read robots.txt).
//
//   node scripts/legacy-snapshot.mjs --out ~/Documents/R/cz-snapshot/archive --site czo-archive.criticalzone.org [--seeds inventory.csv] [--delay 3000] [--max N]
//   node scripts/legacy-snapshot.mjs --out ~/Documents/R/cz-snapshot/cznet   --site criticalzone.org --seeds inventory.csv
//   node scripts/legacy-snapshot.mjs --out ~/Documents/R/cz-snapshot/discover --discover
//
// Site mode: every page on --site (or its www. form) is fetched, no sampling (unlike legacy-crawl.mjs), starting from the
// site root and every URL for that site in --seeds (the T1 inventory CSV, first column). From each page it queues
// same-site pages, the pictures, stylesheets and scripts the page uses (from any host, so the page can be browsed), and
// the files the site itself hosts (PDF, Word, spreadsheets and the like). Files linked on other hosts are listed, not
// fetched. Guards against crawling without end: same-site URLs over 400 characters, deeper than 12 path segments, or (pages only) with
// a path segment repeated three times are skipped (skipped.csv), and at most 25 query-string forms of one path are taken.
//
// Stopping and running again: the queue is saved to state.json every 25 fetches and on Ctrl-C, and reloaded on start.
// A fetch that errors, times out or answers 429 or 5xx is retried later in the run, up to 3 tries; one that still fails
// goes to failed.csv and not to done.txt, so the next run tries it again. Each run, and each 1 GB of output, starts a new
// numbered WARC file with its own warcinfo record.
//
// Discover mode: Discover is a JavaScript app with no page per dataset (results link out to where the data lives).
// Its pages are opened in Chromium and every same-app GET response is recorded (analytics and map tiles are not), then
// the cluster list and every record of its public API (contribute.criticalzone.org/api/discovery/search, 100 at a time).
// The API pages are URLs the app itself never asks for: they keep the data, they do not replay a second results page.
//
// Output (in --out):
//   snapshot-NNNNN.warc.gz  the archive
//   fetched.csv   url, status, content_type, kind (page/asset/file by extension), bytes, sha256 of the body as stored, first referrer, title
//   links.csv     one row per link from a fetched page to a file (any host): file url, on_site, page url, page title, link text.
//                 This is the list mapping each file to the archive page and title that link it (retirement checklist, item 1).
//   failed.csv, skipped.csv, external-files.csv (distinct off-site file URLs), done.txt, state.json
import { mkdirSync, appendFileSync, writeFileSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { createHash, randomUUID } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d }
const OUT = arg('out', '')
if (!OUT) { console.error('--out is required'); process.exit(2) }
const SITE = arg('site', '')
const DISCOVER = process.argv.includes('--discover')
const DELAY = Number(arg('delay', 3000))
const SEEDS = arg('seeds', '')
const MAX = Number(arg('max', Infinity))  // stop after this many fetches (for a trial run)
const UA = 'CUAHSI-legacy-snapshot/1.0 (archiving the retiring Critical Zone sites; contact help@cuahsi.org)'
const ROLL = 1e9
const FILE_EXT = /\.(pdf|docx?|xlsx?|pptx?|zip|csv|txt|kmz?|xml|json|tif?f|nc|mp4|mov|mp3|gz|tar|rar|7z)$/i
const ASSET_EXT = /\.(css|js|mjs|png|jpe?g|gif|svg|webp|ico|bmp|woff2?|ttf|otf|eot)$/i

mkdirSync(OUT, { recursive: true })
const csvq = v => `"${String(v ?? '').replace(/"/g, '""')}"`
const row = (f, vals) => appendFileSync(join(OUT, f), vals.map(csvq).join(',') + '\n')
for (const [f, h] of [['fetched.csv', 'url,status,content_type,kind,bytes,sha256,from,title'], ['links.csv', 'file_url,on_site,page_url,page_title,link_text'],
  ['external-files.csv', 'url,first_page'], ['failed.csv', 'url,last_status,tries'], ['skipped.csv', 'url,reason,from']])
  if (!existsSync(join(OUT, f))) appendFileSync(join(OUT, f), h + '\n')
const done = new Set(existsSync(join(OUT, 'done.txt')) ? readFileSync(join(OUT, 'done.txt'), 'utf8').split('\n').filter(Boolean) : [])
const markDone = k => { if (!done.has(k)) { done.add(k); appendFileSync(join(OUT, 'done.txt'), k + '\n') } }

// ---- WARC writing: a new numbered file each run and each ROLL bytes, each opening with a warcinfo record ----
let warcN = Math.max(0, ...readdirSync(OUT).map(f => Number(f.match(/^snapshot-(\d+)\.warc\.gz$/)?.[1] ?? 0)))
let warcPath
function newWarc() {
  warcN++; warcPath = join(OUT, `snapshot-${String(warcN).padStart(5, '0')}.warc.gz`)
  const name = warcPath.split('/').pop()
  rawRecord({ 'WARC-Type': 'warcinfo', 'WARC-Filename': name, 'Content-Type': 'application/warc-fields' },
    Buffer.from(`software: CUAHSI3-website scripts/legacy-snapshot.mjs\r\nformat: WARC File Format 1.1\r\ndescription: snapshot of ${DISCOVER ? 'discover.criticalzone.org' : SITE} before retirement\r\n`))
}
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
function sha1b32(buf) {
  const h = createHash('sha1').update(buf).digest(); let bits = '', out = ''
  for (const b of h) bits += b.toString(2).padStart(8, '0')
  for (let i = 0; i < bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]
  return 'sha1:' + out
}
function rawRecord(headers, block) {
  const head = ['WARC/1.1', ...Object.entries({ 'WARC-Record-ID': `<urn:uuid:${randomUUID()}>`, 'WARC-Date': new Date().toISOString().replace(/\.\d+Z$/, 'Z'), ...headers, 'WARC-Block-Digest': sha1b32(block), 'Content-Length': block.length }).map(([k, v]) => `${k}: ${v}`)].join('\r\n')
  appendFileSync(warcPath, gzipSync(Buffer.concat([Buffer.from(head + '\r\n\r\n'), block, Buffer.from('\r\n\r\n')])))
}
function writeRecord(headers, block) { if (statSync(warcPath).size > ROLL) newWarc(); rawRecord(headers, block) }
newWarc()

// fetch() returns the decoded body (identity is asked for, but a server may still compress), so the encoding and length
// headers are rewritten to match the stored body. Header values are kept on one line each.
function writeResponse(url, status, statusText, headers, body) {
  const hs = []
  for (const [k, v] of headers) if (!/^(content-encoding|transfer-encoding|content-length)$/i.test(k)) for (const one of String(v).split('\n')) hs.push(`${k}: ${one.replace(/\r/g, '')}`)
  const http = Buffer.concat([Buffer.from(`HTTP/1.1 ${status} ${statusText || ''}\r\n${hs.join('\r\n')}${hs.length ? '\r\n' : ''}content-length: ${body.length}\r\n\r\n`), body])
  writeRecord({ 'WARC-Type': 'response', 'WARC-Target-URI': url, 'Content-Type': 'application/http; msgtype=response', 'WARC-Payload-Digest': sha1b32(body) }, http)
}
function recordFetched(url, status, ctype, kind, body, from, title) {
  row('fetched.csv', [url, status, ctype, kind, body?.length ?? 0, body ? createHash('sha256').update(body).digest('hex') : '', from, title])
  markDone(url)
}
const sleep = ms => new Promise(r => setTimeout(r, ms))
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENT[e.toLowerCase()] ?? m))
const text = s => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()

// ---- site mode ----
async function site() {
  const sameSite = h => h === SITE || h === 'www.' + SITE
  const kind = u => { const p = new URL(u).pathname; return FILE_EXT.test(p) ? 'file' : ASSET_EXT.test(p) ? 'asset' : 'page' }
  const norm = u => { const x = new URL(u); x.hash = ''; if (sameSite(x.host)) x.protocol = 'https:'; return x.href }
  const statePath = join(OUT, 'state.json')
  let queue = [], from = {}, tries = {}, perPath = {}
  if (existsSync(statePath)) ({ queue, from, tries, perPath } = JSON.parse(readFileSync(statePath, 'utf8')))
  const seen = new Set([...queue, ...done])
  const saveState = () => writeFileSync(statePath, JSON.stringify({ queue, from, tries, perPath }))
  process.on('SIGINT', () => { saveState(); console.log(`stopped; ${queue.length} queued, saved`); process.exit(130) })
  const push = (u, f) => {
    try { u = norm(u) } catch { return }
    if (seen.has(u)) return
    const x = new URL(u)
    if (sameSite(x.host)) {
      const segs = x.pathname.split('/').filter(Boolean), count = {}
      for (const s of segs) count[s] = (count[s] ?? 0) + 1
      const why = u.length > 400 ? 'over 400 characters' : segs.length > 12 ? 'deeper than 12 segments' : kind(u) === 'page' && Object.values(count).some(c => c >= 3) ? 'a page path with a segment repeated 3 times' : ''
      if (!why && x.search) { const p = x.origin + x.pathname; perPath[p] = (perPath[p] ?? 0) + 1; if (perPath[p] > 25) { seen.add(u); row('skipped.csv', [u, 'over 25 query forms of one path', f]); return } }
      if (why) { seen.add(u); row('skipped.csv', [u, why, f]); return }
    }
    seen.add(u); from[u] = f; queue.push(u)
  }
  if (!queue.length) {
    push(`https://${SITE}/`, '(seed)')
    if (SEEDS) for (const l of readFileSync(SEEDS, 'utf8').split('\n').slice(1)) { const u = (l.match(/^"([^"]*)"/)?.[1] ?? l.split(',')[0]); if (u.startsWith(`https://${SITE}/`)) push(u, '(T1 inventory)') }
  }
  const last = {}
  let n = 0
  while (queue.length && n < MAX) {
    const u = queue.shift(), h = new URL(u).host
    const wait = (last[h] ?? 0) + (sameSite(h) ? DELAY : 1000) - Date.now(); if (wait > 0) await sleep(wait)
    last[h] = Date.now()
    let res, body, err = ''
    try { res = await fetch(u, { headers: { 'User-Agent': UA, 'Accept-Encoding': 'identity' }, redirect: 'manual', signal: AbortSignal.timeout(900000) }); body = Buffer.from(await res.arrayBuffer()) }
    catch (e) { err = 'error: ' + e.message }
    if (err || res.status === 429 || res.status >= 500) {
      tries[u] = (tries[u] ?? 0) + 1
      if (tries[u] < 3) queue.push(u); else row('failed.csv', [u, err || res.status, tries[u]])
      if (res?.status === 429) last[h] = Date.now() + 60000
      if (++n % 25 === 0) saveState()
      continue
    }
    writeResponse(u, res.status, res.statusText, res.headers, body)
    const ctype = (res.headers.get('content-type') || '').split(';')[0].trim()
    let title = ''
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      const to = new URL(res.headers.get('location'), u).href
      if (sameSite(new URL(to).host) || kind(u) !== 'page') push(to, from[u] ?? u)
    } else if (res.ok && ctype === 'text/html' && sameSite(h)) {
      const html = body.toString('utf8')
      title = text(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '')
      const base = (() => { const b = html.match(/<base\s[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i); try { return b ? new URL(decode(b[1] ?? b[2] ?? b[3]), u).href : u } catch { return u } })()
      const refs = []  // [url, link text]
      const ATTR = /\b(href|src|data-src|poster|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>`=]+))/gi
      for (const m of html.matchAll(ATTR)) {
        const v = decode(m[2] ?? m[3] ?? m[4] ?? '')
        if (m[1].toLowerCase() === 'srcset') { refs.push(...v.split(',').map(x => [x.trim().split(/\s+/)[0], ''])); continue }
        let label = ''
        if (m[1].toLowerCase() === 'href') { const close = html.indexOf('</a>', m.index); const open = html.indexOf('>', m.index); if (open > -1 && close > open && close - open < 2000) label = text(html.slice(open + 1, close)) }
        refs.push([v, label])
      }
      for (const s of html.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) refs.push([decode(s[1]), ''])
      for (const [r, label] of refs) {
        if (!r || /^(mailto|tel|javascript|data):/i.test(r)) continue
        let x; try { x = new URL(r, base) } catch { continue }
        if (!/^https?:$/.test(x.protocol)) continue
        const k = kind(x.href), on = sameSite(x.host)
        if (k === 'file') row('links.csv', [norm(x.href), on ? 'yes' : 'no', u, title, label])
        if (on || k === 'asset') push(x.href, u)
        else if (k === 'file' && !done.has('ext ' + x.href)) { row('external-files.csv', [x.href, u]); markDone('ext ' + x.href) }
      }
    } else if (res.ok && ctype === 'text/css') {
      for (const s of body.toString('utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) { if (!s[1].startsWith('data:')) try { push(new URL(s[1], u).href, u) } catch {} }
    }
    recordFetched(u, res.status, ctype, kind(u), body, from[u], title)
    delete from[u]; delete tries[u]
    if (++n % 25 === 0) saveState()
    if (n % 200 === 0) console.log(`${n} fetched, ${queue.length} queued`)
  }
  saveState()
  console.log(`${n} fetches this run; ${queue.length} still queued; ${[...done].filter(k => !k.startsWith('ext ')).length} URLs in done.txt`)
}

// ---- Discover mode ----
async function discover() {
  const { chromium } = await import('@playwright/test')
  const browser = await chromium.launch(); const page = await browser.newPage({ userAgent: UA })
  const keep = u => /^https:\/\/(discover|contribute)\.criticalzone\.org\//.test(u) || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)
  const pending = []
  page.on('response', r => { const u = r.url(); if (!keep(u) || done.has(u) || r.request().method() !== 'GET') return
    pending.push(r.body().then(b => { writeResponse(u, r.status(), r.statusText(), Object.entries(r.headers()), b); recordFetched(u, r.status(), (r.headers()['content-type'] || '').split(';')[0], 'app', b, '(browser)', '') })
      .catch(e => row('failed.csv', [u, 'browser body: ' + e.message, 1]))) })
  for (const p of ['/', '/search', '/about', '/contact']) { await page.goto('https://discover.criticalzone.org' + p, { waitUntil: 'networkidle' }); await sleep(DELAY) }
  await Promise.all(pending); await browser.close()
  const api = 'https://contribute.criticalzone.org/api/discovery'
  const get = async u => { const res = await fetch(u, { headers: { 'User-Agent': UA } }); const body = Buffer.from(await res.arrayBuffer())
    writeResponse(u, res.status, res.statusText, res.headers, body); recordFetched(u, res.status, (res.headers.get('content-type') || '').split(';')[0], 'api', body, '(api)', ''); return [res, body] }
  if (!done.has(`${api}/clusters`)) await get(`${api}/clusters`)
  let total = 0
  for (let p = 1; ; p++) {
    const [res, body] = await get(`${api}/search?pageSize=100&pageNumber=${p}`)
    let n = null; try { const j = JSON.parse(body); const list = Array.isArray(j) ? j : j.docs ?? j.results ?? j.data; if (Array.isArray(list)) n = list.length } catch {}
    if (n === null) { console.log(`page ${p}: answer ${res.status} not a list of records; stopped`); break }
    total += n; console.log(`page ${p}: ${n} records`)
    if (!res.ok || n < 100) break
    await sleep(DELAY)
  }
  console.log(`${total} records from the API`)
}

await (DISCOVER ? discover() : SITE ? site() : Promise.reject(new Error('give --site <host> or --discover')))
