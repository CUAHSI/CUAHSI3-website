#!/usr/bin/env node
// Critical Zone people (epic ticket T20, CUAHSI/CUAHSI3-website#98): writes content/critical-zone/people.json, the people drawn in
// the network diagram, from public sources only.
//   1. NSF award API    the PI and co-PIs of every Critical Zone award in content/awards/awards.json (the same awards cz-harvest.mjs uses)
//   2. OpenAlex         the authors of every listed product that has a DOI (OPENALEX_API_KEY from the environment, sent as api_key)
//   3. HydroShare       the creators of every listed product that has a hydroshare_id
// Who is in (Jordan, 30 November 2026): every PI and co-PI, and every other author on at least 5 listed products with at least 2
// different PIs. A product with more than 20 authors does not count towards that rule (cross-network synthesis papers would make
// everyone on them look connected), but it is still listed under the person's products.
//
// Who is who: OpenAlex author ids that share an ORCID are one person, and so are ids with the same full name (first name and surname;
// OpenAlex splits some people, for example Susan L. Brantley under three ids and two ORCID records). An id with only an initial joins
// the one person with that surname and initial, if there is exactly one. A HydroShare creator is matched by ORCID, then full name, then
// surname and initial (when that names one person); otherwise it is a person of its own. A PI's NSF name is matched the same way, or
// through ALIASES below. What could not be decided is written to the check file for a person to read; nothing is merged silently.
//
// Usage:
//   OPENALEX_API_KEY=... node scripts/cz_people.mjs [--out content/critical-zone/people.json] [--check .agent/cz_people/cz_people_check.json]
//        [--cache .agent/cz_people/cache] [--delay 500] [--date YYYY-MM-DD] [--refresh]
// Every response is cached under --cache, so a second run makes no requests unless --refresh is given. The NSF API returns email
// addresses (PIs, co-PIs, program officers) whatever fields are asked for: only the PI and co-PI names are kept, before the cache is
// written. The OpenAlex key is never written to the cache, the output or the console. No dependencies.

import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const args = process.argv.slice(2)
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt }
const flag = name => args.includes(`--${name}`)
const today = opt('date', new Date().toISOString().slice(0, 10))
const OUT = opt('out', 'content/critical-zone/people.json')
const CHECK = opt('check', '.agent/cz_people/cz_people_check.json')
const CACHE = opt('cache', '.agent/cz_people/cache')
const DELAY = Number(opt('delay', '500'))
const KEY = process.env.OPENALEX_API_KEY || ''
const UA = 'CUAHSI-website-people (help@cuahsi.org)'
const MIN_PRODUCTS = 5, MIN_PIS = 2, MAX_AUTHORS = 20

// Names that are one person but share no full first name, checked by hand on 30 November 2026: each form's listed products are on the
// observatory or cluster of the person's award. The first name of each group is the one used for matching; the others are read as it.
const ALIASES = [
  ['W. Steven Holbrook', 'W Steven Holbrook', 'Holbrook, Steve', 'Steve Holbrook'],        // Bedrock cluster (2012353)
  ['Jonathan Duncan', 'J. M. Duncan', 'Duncan, Jon', 'Jon Duncan'],                        // 2012107; products on Urban, the Hub, Calhoun
  ['E. Arthur Bettis', 'Elmer Bettis III', 'Art Bettis'],                                  // IML (1331906)
  ['Athanasios N. Papanicolaou', 'Thanos Papanicolaou'],                                  // IML (1331906)
  ['S. McKenzie Skiles', 'Sara M Skiles'],                                                // Dust² (2012091)
  ['Kenneth J. Davis', 'Kenneth Davis', 'K. J. Davis', 'Ken Davis'],                       // Shale Hills (1331726); other K. Davis authors exist
  ['Frederick N. Scatena', 'Frederik N. Scatena', 'F. N. Scatena', 'Scatena, F. N.'],      // Luquillo
  ['Samantha Clem', 'Sam Clem'],                                                          // Coastal cluster (2012484)
  ['Daniel J. Bain', 'Daniel J Bain', 'Bain, DAn'],                                       // Urban cluster (2012409); every product on Urban (HydroShare writes 'Bain, DAn')
  ['Arthur F. White', 'Art F White', 'Art F. White', 'White, Art F.'],                    // co-PI on 0722476; products on Luquillo
  // Penn State (ORCID 0009-0003-5935-900X), CZO National office. OpenAlex gives 4 of his "Tim White" works the ORCID of a USGS
  // Timothy White; all 6 of those products are CZO network papers and Shale Hills datasets, so they are his.
  ['Timothy S. White', 'Timothy S White', 'Tim White'],
  ['Nathan Abramson', 'Nate Abramson', 'Abramson, Nate'],                                 // Catalina-Jemez: OpenAlex has Nathan, HydroShare Nate
  // Luquillo. OpenAlex and HydroShare also write "William G. McDowell" (ORCID 0000-0003-0937-9435, a record named William McDowell with
  // no employer) on Luquillo products; with two people to fit, every plain "William McDowell" was left unjoined.
  ['William H. McDowell', 'William H McDowell', 'McDowell, William H.', 'McDowell, William H', 'William McDowell',
    'William G. McDowell', 'McDowell, William G.', 'Bill McDowell'],
]
// ORCIDs of people who share a first name and surname with another person on the list and are not them, checked by hand on
// 30 November 2026 (their products are on other observatories or clusters): an OpenAlex id carrying one is never joined by name.
const DISTINCT_ORCIDS = new Set([
  '0000-0002-7987-6069',   // Mark Williams, Calhoun (not Mark W. Williams, Boulder Creek)
  '0000-0003-3675-929X',   // Byung Moo Lee, Big Data (not Byung Suk Lee)
])
const canon = new Map(ALIASES.flatMap(g => g.map(n => [n, g[0]])))
const aliasKey = name => canon.has((name || '').trim()) ? `alias:${canon.get(name.trim())}` : null

const sleep = ms => new Promise(r => setTimeout(r, ms))
const sha = s => crypto.createHash('sha1').update(s).digest('hex')
const stats = { requests: 0, cached: 0 }
fs.mkdirSync(CACHE, { recursive: true })

// One network GET, cached by the URL without the api_key. `keep` reduces the response before it is cached (the NSF emails).
async function get(url, keep = j => j) {
  const bare = url.replace(/[?&]api_key=[^&]*/, '')
  const file = path.join(CACHE, sha(bare).slice(0, 16) + '.json')
  if (!flag('refresh') && fs.existsSync(file)) { stats.cached++; return JSON.parse(fs.readFileSync(file, 'utf8')) }
  await sleep(DELAY)
  stats.requests++
  let res
  for (let attempt = 1; ; attempt++) {   // retry 429 and 5xx with a growing wait; any other failure stops the run
    res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } })
    if (res.status === 404) return null
    if (res.ok) break
    if ((res.status === 429 || res.status >= 500) && attempt < 4) { await sleep(DELAY * attempt * 6); stats.requests++; continue }
    throw new Error(`${res.status} for ${bare}`)
  }
  const data = keep(await res.json())
  fs.writeFileSync(file, JSON.stringify(data))
  return data
}

// ---- names ---------------------------------------------------------------------------------------------------------------
const fold = s => (s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
function parts(name) {   // { first, last } from "Susan L. Brantley", "Brantley, Susan L." or "S. L. Brantley"
  const n = canon.get((name || '').trim()) ?? (name || '').replace(/\(former\)/i, '').trim()
  let first, last
  if (n.includes(',')) { [last, first] = n.split(/,(.*)/s); } else { const t = n.split(/\s+/); last = t.pop() || ''; first = t.join(' ') }
  const l = fold(last).replace(/[^a-z]/g, '')
  const f = fold(first).replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean)
  return { last: l, first: f[0] || '', middle: f[1]?.[0] || '' }
}
// Two forms can be one person when surname and first initial agree, full first names (when both have one) agree, and middle initials
// (when both have one) agree: "Mark S. Seyfried" can be "M. S. Seyfried" but not "Mark A. Seyfried".
const compatible = (a, b) => { const x = parts(a), y = parts(b)
  return x.last === y.last && x.first[0] === y.first[0] && (x.first.length < 2 || y.first.length < 2 || x.first === y.first) && (!x.middle || !y.middle || x.middle === y.middle) }
const fullKey = name => { const p = parts(name); return p.last && p.first.length > 1 ? `${p.first}|${p.last}` : null }
// "Brantley, Susan L." is shown as "Susan L. Brantley". NSF writes "Jordan S Read": a single letter gets its period. Spaces are collapsed and U+2010 hyphens made plain.
const shown = name => { let n = (canon.get(name.trim()) ?? name).replace(/\s+/g, ' ').replace(/\u2010/g, '-').trim()
  const m = n.match(/^([^,]+),\s*(.+)$/); if (m) n = `${m[2]} ${m[1]}`
  n = n.replace(/\b([A-Z])([A-Z]+)\b/g, (w, a, b) => /^(II|III|IV)$/.test(w) ? w : a + b.toLowerCase())   // NSF's "Harihar RAJARAM"
  return n.replace(/(^| )([A-Z])(?= )/g, '$1$2.') }
const initialKey = name => { const p = parts(name); return p.last && p.first ? `${p.last}|${p.first[0]}` : null }
const slugify = s => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ---- inputs --------------------------------------------------------------------------------------------------------------
const registry = JSON.parse(fs.readFileSync('content/awards/awards.json', 'utf8'))
const czAwards = registry.filter(a => a.funder === 'NSF' && /critical zone|\bCZO\b|network (cluster|hub)/i.test(a.text))
const products = JSON.parse(fs.readFileSync('content/critical-zone/products.json', 'utf8'))
const productKey = p => p.doi || p.url
const existing = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : []
const addedOn = new Map(existing.flatMap(e => [[e.id, e.date_added], ...(e.orcid ? [[`orcid:${e.orcid}`, e.date_added]] : [])]))

const nsf = new Map()   // award id -> { pi, copis }
for (const a of czAwards) {
  const r = await get(`https://api.nsf.gov/services/v1/awards/${a.number}.json`, j => {
    const w = j?.response?.award?.[0] || {}
    const strip = s => s.replace(/\s*\S+@\S+/g, '').replace(/\s*\(former\)/i, '').trim()
    return { pi: w.pdPIName ? strip(w.pdPIName) : null, copis: (w.coPDPI || []).map(strip) }
  })
  if (r) nsf.set(a.id, r)
}

const authorsOf = new Map()   // product index -> [{ oa, orcid, name, from }]
const dois = [...new Set(products.filter(p => p.doi).map(p => p.doi.toLowerCase()))]
const byDoi = new Map(products.map((p, i) => [p.doi?.toLowerCase(), i]).filter(([d]) => d))
for (let i = 0; i < dois.length; i += 50) {
  const filter = 'doi:' + dois.slice(i, i + 50).map(d => `https://doi.org/${d}`).join('|')
  const j = await get(`https://api.openalex.org/works?filter=${encodeURIComponent(filter)}&per-page=100&select=doi,authorships${KEY ? `&api_key=${KEY}` : ''}`,
    j => ({ results: (j.results || []).map(w => ({ doi: w.doi, authors: (w.authorships || []).map(a => ({ id: a.author?.id, name: a.author?.display_name, orcid: a.author?.orcid })) })) }))
  for (const w of j?.results || []) {
    const idx = byDoi.get((w.doi || '').replace('https://doi.org/', '').toLowerCase())
    if (idx === undefined) continue
    authorsOf.set(idx, w.authors.filter(a => a.name).map(a => ({ oa: a.id?.replace('https://openalex.org/', ''), orcid: a.orcid?.replace('https://orcid.org/', ''), name: a.name, from: 'openalex' })))
  }
}
for (const [i, p] of products.entries()) {
  if (!p.hydroshare_id) continue
  const j = await get(`https://www.hydroshare.org/hsapi/resource/${p.hydroshare_id}/scimeta/elements/`,
    j => ({ creators: (j.creators || []).map(c => ({ name: c.name, orcid: c.identifiers?.ORCID })) }))
  const hs = (j?.creators || []).filter(c => c.name).map(c => ({ orcid: c.orcid?.replace(/^https?:\/\/orcid\.org\//, ''), name: c.name, from: 'hydroshare' }))
  authorsOf.set(i, [...(authorsOf.get(i) || []), ...hs])
}

// ---- who is who ----------------------------------------------------------------------------------------------------------
const parent = new Map()
const find = x => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x) } return x }
const add = x => { if (!parent.has(x)) parent.set(x, x); return x }
const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent.set(rb, ra) }
const oaInfo = new Map()   // oa id -> { names: Map, orcids: Map, n }
const bump = (m, k) => { if (k) m.set(k, (m.get(k) || 0) + 1) }
for (const list of authorsOf.values()) for (const a of list) if (a.oa) {
  const o = oaInfo.get(a.oa) || oaInfo.set(a.oa, { names: new Map(), orcids: new Map(), n: 0 }).get(a.oa)
  bump(o.names, a.name); bump(o.orcids, a.orcid); o.n++
  add(`oa:${a.oa}`)
}
const anchor = new Map()   // 'orcid:..' or 'alias:..' -> a node, so everything sharing it is joined
const link = (node, k) => { if (!k) return; if (anchor.has(k)) union(anchor.get(k), node); else anchor.set(k, node) }
const check = { generated: today, pis_unmatched: [], pis_by_initial: [], joined_by_initial: [], not_joined_several_fit: [], not_joined_common_surname: [], several_orcids: [], name_only: [], possibly_same: [] }
// Full key -> [{ node, name }]. A name joins a person only when it fits every name already filed under that person's key, and only when
// exactly one person fits (entries are grouped by person, so one person's variants count once). "Mark Seyfried" fits both "Mark S." and
// "Mark A." Seyfried, so it joins neither and is listed. In the OpenAlex pass, ids with a middle-initial name are filed before the
// others, so a bare OpenAlex name meets every OpenAlex middle-initial form of its key. HydroShare and NSF names are filed one at a time in
// product order: a bare one met before a later middle-initial form can still join the one person it fits at that moment.
const fullAnchors = new Map()
const fitting = name => { const k = fullKey(name); if (!k) return []
  const byRoot = new Map()
  for (const e of fullAnchors.get(k) || []) { const r = find(e.node); (byRoot.get(r) || byRoot.set(r, []).get(r)).push(e.name) }
  return [...byRoot].filter(([, ns]) => ns.every(n => compatible(n, name))).map(([r]) => r) }
const linkFull = (node, name) => { const k = fullKey(name); if (!k) return
  const roots = fitting(name)
  if (roots.length > 1) { if (!check.not_joined_several_fit.includes(name)) check.not_joined_several_fit.push(name); return }
  if (roots.length === 1) union(roots[0], node)
  ;(fullAnchors.get(k) || fullAnchors.set(k, []).get(k)).push({ node, name }) }
const findFull = name => { const roots = fitting(name); return roots.length === 1 ? find(roots[0]) : null }
const hasMiddle = o => [...o.names.keys()].some(n => parts(n).middle)
for (const [id, o] of [...oaInfo].sort((a, b) => hasMiddle(b[1]) - hasMiddle(a[1]))) {
  for (const orcid of o.orcids.keys()) link(`oa:${id}`, `orcid:${orcid}`)
  if ([...o.orcids.keys()].some(x => DISTINCT_ORCIDS.has(x))) continue
  for (const name of o.names.keys()) { link(`oa:${id}`, aliasKey(name)); linkFull(`oa:${id}`, name) }
}
// Surname and initial -> the OpenAlex ids under that form, with their names. `byInitial(name, full)` gives the one person (root) every one
// of whose names the given name fits, or null when there is none or more than one; `full` limits it to people with a full first name.
const initials = new Map()
for (const [id, o] of oaInfo) for (const name of o.names.keys()) { const k = initialKey(name); if (k) (initials.get(k) || initials.set(k, []).get(k)).push({ id, name }) }
// An initials-only name gives little to go on. With a middle initial ("D. D. Richter") it must meet a name with the same middle initial;
// with none ("J. Li") it joins no one when three or more full-named OpenAlex people (roots, so one person's variants count once) share the
// surname. Names stopped that way are listed.
const fullNamedRoots = new Map()
for (const [id, o] of oaInfo) for (const n of o.names.keys()) if (fullKey(n)) (fullNamedRoots.get(parts(n).last) || fullNamedRoots.set(parts(n).last, new Set()).get(parts(n).last)).add(find(`oa:${id}`))
const byInitial = (name, full) => {
  const bare = !fullKey(name), mid = parts(name).middle
  if (bare && !mid && (fullNamedRoots.get(parts(name).last)?.size || 0) >= 3) { if (!check.not_joined_common_surname.includes(name)) check.not_joined_common_surname.push(name); return null }
  const byRoot = new Map()
  for (const e of initials.get(initialKey(name)) || []) { const r = find(`oa:${e.id}`); (byRoot.get(r) || byRoot.set(r, []).get(r)).push(e.name) }
  const roots = [...byRoot].filter(([, ns]) => ns.every(n => compatible(n, name)) && (!full || ns.some(n => fullKey(n)))
    && (!bare || !mid || ns.some(n => n !== name && parts(n).middle === mid))).map(([r]) => r)
  return roots.length === 1 ? roots[0] : null
}
// An id known only by initials and with no ORCID joins the one full-named person it fits, if there is one.
for (const [id, o] of oaInfo) if (!o.orcids.size && [...o.names.keys()].every(n => !fullKey(n))) {
  const r = byInitial([...o.names.keys()][0], true); if (r) union(r, `oa:${id}`)
}
const resolve = a => {   // an author occurrence -> a node
  if (a.oa) return find(`oa:${a.oa}`)
  if (aliasKey(a.name) && anchor.has(aliasKey(a.name))) return find(anchor.get(aliasKey(a.name)))
  if (a.orcid && anchor.has(`orcid:${a.orcid}`)) return find(anchor.get(`orcid:${a.orcid}`))
  const several = fitting(a.name).length > 1
  const f = !several && findFull(a.name); if (f) return f
  // the one OpenAlex person this name fits, even one OpenAlex knows only by initials ("A. K. Aufdenkampe"); the full name is then
  // registered on that person, so a later form of it (an NSF PI name) finds them. Not tried for a name that fits several people.
  const r = !several && byInitial(a.name, false)
  if (r) { if (!check.joined_by_initial.some(j => j.name === a.name)) check.joined_by_initial.push({ name: a.name, from: a.from, joined: [...oaInfo.get(r.slice(3))?.names.keys() ?? []][0] ?? r }); linkFull(r, a.name); return find(r) }
  const own = add(`name:${fullKey(a.name) || initialKey(a.name) || slugify(a.name)}${a.orcid ? `#${a.orcid}` : ''}`)
  if (a.orcid) link(own, `orcid:${a.orcid}`)
  link(own, aliasKey(a.name))
  if (several) check.not_joined_several_fit.includes(a.name) || check.not_joined_several_fit.push(a.name)
  else linkFull(own, a.name)
  return find(own)
}

const people = new Map()   // root -> { names, orcids, oaIds, products: Set, from: Set }
const person = r => people.get(r) || people.set(r, { names: new Map(), nsfNames: new Map(), orcids: new Map(), oaIds: new Map(), products: new Set(), from: new Set(), awards: new Map() }).get(r)
const onProduct = new Map()   // product index -> Set of roots
for (const [i, list] of authorsOf) for (const a of list) {
  const r = resolve(a), p = person(r)
  bump(p.names, a.name); bump(p.orcids, a.orcid); if (a.oa) bump(p.oaIds, a.oa)
  p.products.add(i); p.from.add(a.from)
  ;(onProduct.get(i) || onProduct.set(i, new Set()).get(i)).add(r)
}
// Defensive: if a root were joined to another after an occurrence was filed under it, fold it in. By reading, no step does that now
// (resolve joins only before filing), so this changes nothing on the current data.
for (const [r, p] of [...people]) { const t = find(r); if (t !== r) { const q = person(t)
  for (const k of ['names', 'orcids', 'oaIds']) for (const [x, n] of p[k]) q[k].set(x, (q[k].get(x) || 0) + n)
  p.products.forEach(i => q.products.add(i)); p.from.forEach(f => q.from.add(f)); people.delete(r) } }
for (const [i, s] of onProduct) onProduct.set(i, new Set([...s].map(find)))

// A PI's name may appear on products only as initials ("C. S. Riebe"): match the one person, of any kind, with that surname and initial.
const anyInitial = new Map()
for (const [r, p] of people) for (const n of p.names.keys()) { const k = initialKey(n); if (k) (anyInitial.get(k) || anyInitial.set(k, []).get(k)).push({ r, n }) }
for (const [awardId, r] of nsf) for (const [name, role] of [[r.pi, 'pi'], ...r.copis.map(c => [c, 'co-pi'])]) {
  if (!name) continue
  const as = name
  let root = aliasKey(as) && anchor.has(aliasKey(as)) ? find(anchor.get(aliasKey(as))) : findFull(as)
  if (!root) { const s = new Set((anyInitial.get(initialKey(as)) || []).filter(e => compatible(e.n, as)).map(e => find(e.r))); root = s.size === 1 ? [...s][0] : null
    if (root) { root = find(root); check.pis_by_initial.push({ nsf_name: name, award: awardId, matched: [...person(root).names.keys()][0] }) } }
  if (!root) { root = add(`nsf:${fullKey(as) || initialKey(as)}`); linkFull(root, as); root = find(root); check.pis_unmatched.push({ nsf_name: name, award: awardId }) }
  const p = person(root); p.from.add('nsf'); bump(p.nsfNames, name)
  if (p.awards.get(awardId) !== 'pi') p.awards.set(awardId, role)
}

// ---- who is in -----------------------------------------------------------------------------------------------------------
const piRoots = new Set([...people].filter(([, p]) => p.awards.size).map(([r]) => r))
const chosen = []
for (const [r, p] of people) {
  const counted = [...p.products].filter(i => (onProduct.get(i)?.size || 0) <= MAX_AUTHORS)
  const withPis = new Set(counted.flatMap(i => [...onProduct.get(i)].filter(x => x !== r && piRoots.has(x))))
  if (piRoots.has(r) || (counted.length >= MIN_PRODUCTS && withPis.size >= MIN_PIS)) chosen.push([r, p])
}
const top = m => [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0]
// A PI or co-PI is shown by the name on the award ("Christina Tague", not the "C. Tague" of their papers); anyone else by their most
// common full name.
const displayName = p => { if (p.nsfNames.size) return shown(top(p.nsfNames))
  const full = [...p.names].filter(([n]) => fullKey(n)); return shown(top(new Map(full.length ? full : p.names))) }
const used = new Set()
const out = chosen.map(([r, p]) => {
  const name = displayName(p)
  let id = slugify(name), n = 2
  while (used.has(id)) id = `${slugify(name)}-${n++}`
  used.add(id)
  const roles = [...p.awards.values()]
  const e = { id, name }
  if (p.orcids.size) e.orcid = top(p.orcids)
  if (p.oaIds.size) e.openalex_ids = [...p.oaIds].sort((a, b) => b[1] - a[1]).map(([x]) => x)
  e.role = roles.includes('pi') ? 'pi' : roles.length ? 'co-pi' : 'co-author'
  if (roles.length) e.awards = [...p.awards.keys()].sort()
  if (p.products.size) e.products = [...p.products].sort((a, b) => a - b).map(i => productKey(products[i]))
  e.sources = ['nsf', 'openalex', 'hydroshare'].filter(s => p.from.has(s))
  e.date_added = addedOn.get(id) || (e.orcid && addedOn.get(`orcid:${e.orcid}`)) || today
  if (p.orcids.size > 1) check.several_orcids.push({ id, orcids: [...p.orcids] })
  if (!p.oaIds.size && !p.orcids.size && e.role === 'co-author') check.name_only.push({ id, products: p.products.size })
  return e
}).sort((a, b) => (parts(a.name).last + a.name < parts(b.name).last + b.name ? -1 : 1))

// Two people on the list with the same surname and first initial (Nate and Nathan, Art and Arthur): for a person to read.
for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++)
  if (initialKey(out[i].name) === initialKey(out[j].name)) check.possibly_same.push([out[i].id, out[j].id])
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
fs.mkdirSync(path.dirname(CHECK), { recursive: true })
fs.writeFileSync(CHECK, JSON.stringify(check, null, 1) + '\n')
const roleCount = r => out.filter(e => e.role === r).length
console.log(`${czAwards.length} awards; ${authorsOf.size} of ${products.length} products with authors; ${people.size} people found`)
console.log(`${out.length} written to ${OUT}: ${roleCount('pi')} pi, ${roleCount('co-pi')} co-pi, ${roleCount('co-author')} co-author`)
console.log(`check (${CHECK}): ${check.pis_unmatched.length} PI names matched no author, ${check.pis_by_initial.length} matched by surname and initial, ${check.several_orcids.length} people with more than one ORCID, ${check.name_only.length} co-authors known by name only, ${check.possibly_same.length} pairs with the same surname and initial, ${check.joined_by_initial.length} names joined by initial, ${check.not_joined_several_fit.length} names that fit several people`)
console.log(`requests ${stats.requests}, cached ${stats.cached}`)
