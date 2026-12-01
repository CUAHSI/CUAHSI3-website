#!/usr/bin/env node
// Critical Zone network diagram layout (epic ticket T20, CUAHSI/CUAHSI3-website#98, PR 2 of 2). Reads content/critical-zone/people.json
// and writes assets/cz_network_layout.json, which components/CzNetwork.vue draws as an inline SVG (names placed by
// composables/useNetworkLabels.ts).
//   Lines   two people are joined when they are on the same listed product (paper, dataset, software or model); the weight is the
//           number of such products. A product with more than 20 people of this list on it draws no lines (cross-network synthesis
//           papers would join everyone on them). This counts people on the list, not all authors: the people rule's cut-off (more than
//           20 authors) decided who is on the list, and those products are still in each person's products.
//   People  everyone in people.json with at least one line (Jordan, 30 November 2026: "keep nodes with no connections out").
//   Groups  communities found in the network itself (Louvain modularity), not observatories (Jordan: "it's really about the density of
//           the network ... not forcing arbitrary divisions"). A community of at least MIN_GROUP people that the layout put together
//           becomes a zoom stop (see "zoom stops").
//   Layout  one force layout over everyone (LinLog, as in ForceAtlas2); nothing is placed by community. Seeded, so a re-run gives
//           the same picture.
// Usage: node scripts/cz_network.mjs [--out assets/cz_network_layout.json] [--preview .agent/cz_network/preview.svg] [--seed 1]
// No dependencies.

import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt }
const OUT = opt('out', 'assets/cz_network_layout.json')
const PREVIEW = opt('preview', '')
const MAX_ON_PRODUCT = 20, MIN_GROUP = 12, SHARE = 0.4, NAMED = 30
const W = 1600, H = 1200

// seeded random numbers (mulberry32)
let seed = Number(opt('seed', '1')) >>> 0
const rand = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

const people = JSON.parse(fs.readFileSync('content/critical-zone/people.json', 'utf8'))
const products = JSON.parse(fs.readFileSync('content/critical-zone/products.json', 'utf8'))
const sitesOf = new Map(products.map(p => [(p.doi || p.url).toLowerCase(), p.sites || []]))

// ---- who belongs to which observatory or cluster (the diagram's toggles; Jordan, 1 December 2026) ------------------------
// A PI or co-PI belongs to the observatory or cluster their award's title names: an observatory by name, a CZNet cluster or the Hub by
// the phrases in composables/useCzLabels.ts (CZ_CLUSTER_TITLES, read from that file so the two lists cannot drift). An award for the
// whole network (the National Office, data management, the international network, SAVI) names none. Anyone else, and a PI whose awards
// name none, belongs to each observatory or cluster that at least AFFIL_MIN of their listed products are tagged with ('national' aside).
const AFFIL_MIN = 2
const OBSERVATORY_TITLES = [
  ['boulder', /Boulder Creek/], ['calhoun', /Calhoun/], ['catalina-jemez', /Catalina|Jemez|Water, Energy and Carbon in the Critical Zone|Energy, Water and Carbon in the Critical Zone/],
  ['christina', /Christina|carbon and mineral fluxes/], ['eel', /Eel River/], ['iml', /Intensively Managed Landscapes \(IML-CZO\)|IML-CZO/],
  ['luquillo', /Luquillo/], ['reynolds', /Reynolds Creek/], ['shale-hills', /Shale Hills|Shale-Hills/], ['sierra', /Southern Sierra|Sierra Nevada/],
]
const labelsTs = fs.readFileSync('composables/useCzLabels.ts', 'utf8')
const titlesBlock = labelsTs.slice(labelsTs.indexOf('const CZ_CLUSTER_TITLES'), labelsTs.indexOf(']\n', labelsTs.indexOf('const CZ_CLUSTER_TITLES')) + 1)
const clusterTitles = [...titlesBlock.matchAll(/\['([a-z0-9-]+)', '([^']+)'\]/g)].map(m => [m[1], m[2]])
const CLUSTERS = ['hub', 'bedrock', 'bigdata', 'cinet', 'coastal', 'drylands', 'dust2', 'dynamic-water', 'geomicrobiology', 'urban']
if (clusterTitles.map(([k]) => k).sort().join() !== [...CLUSTERS].sort().join())   // stop rather than place people wrongly if that list changes shape
  throw new Error(`CZ_CLUSTER_TITLES in composables/useCzLabels.ts did not read as the Hub and nine clusters: ${clusterTitles.map(([k]) => k).join(', ')}`)
const awardText = new Map(JSON.parse(fs.readFileSync('content/awards/awards.json', 'utf8')).map(a => [a.id, a.text]))
const awardSite = id => { const t = awardText.get(id) || ''
  return clusterTitles.find(([, pat]) => t.includes(pat))?.[0] ?? OBSERVATORY_TITLES.find(([, re]) => re.test(t))?.[0] ?? null }
const affiliation = p => {
  const fromAwards = [...new Set((p.awards || []).map(awardSite).filter(Boolean))]
  if (fromAwards.length) return fromAwards.sort()
  const count = new Map()
  for (const k of p.products || []) for (const s of sitesOf.get(k.toLowerCase()) || []) if (s !== 'national') count.set(s, (count.get(s) || 0) + 1)
  return [...count].filter(([, n]) => n >= AFFIL_MIN).map(([s]) => s).sort()
}

// ---- the network ---------------------------------------------------------------------------------------------------------
const onProduct = new Map()
people.forEach((p, i) => (p.products || []).forEach(k => { const key = k.toLowerCase(); (onProduct.get(key) || onProduct.set(key, []).get(key)).push(i) }))
const weight = new Map()   // "i|j" (i < j) -> shared products
for (const list of onProduct.values()) {
  if (list.length < 2 || list.length > MAX_ON_PRODUCT) continue
  for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
    const k = list[a] < list[b] ? `${list[a]}|${list[b]}` : `${list[b]}|${list[a]}`; weight.set(k, (weight.get(k) || 0) + 1)
  }
}
const kept = [...new Set([...weight.keys()].flatMap(k => k.split('|').map(Number)))].sort((a, b) => a - b)
const index = new Map(kept.map((p, n) => [p, n]))
const N = kept.length
const edges = [...weight].map(([k, w]) => { const [a, b] = k.split('|').map(Number); return [index.get(a), index.get(b), w] })
const adj = Array.from({ length: N }, () => new Map())
for (const [a, b, w] of edges) { adj[a].set(b, w); adj[b].set(a, w) }

// ---- communities (Louvain: move nodes to the neighbouring community that most raises modularity; merge; repeat) ---------------
function louvain(adjacency) {
  let graph = adjacency.map(m => new Map(m))
  let member = adjacency.map((_, i) => i)   // original node -> current super-node
  for (let level = 0; level < 10; level++) {
    const n = graph.length
    const k = graph.map(m => [...m.values()].reduce((s, w) => s + w, 0))   // includes the self-loop (key -1), which already holds twice the internal weight
    const m2 = k.reduce((s, x) => s + x, 0)
    const comm = graph.map((_, i) => i)
    const tot = [...k]
    let moved = true, any = false
    const order = graph.map((_, i) => i)
    while (moved) {
      moved = false
      for (const i of order) {
        const links = new Map()
        for (const [j, w] of graph[i]) if (j !== i && j >= 0) links.set(comm[j], (links.get(comm[j]) || 0) + w)
        const own = comm[i]
        tot[own] -= k[i]
        let best = own, gain = (links.get(own) || 0) - tot[own] * k[i] / m2
        for (const [c, w] of links) { const g = w - tot[c] * k[i] / m2; if (g > gain + 1e-12) { gain = g; best = c } }
        tot[best] += k[i]
        if (best !== own) { comm[i] = best; moved = true; any = true }
      }
    }
    if (!any) break
    const ids = [...new Set(comm)], renum = new Map(ids.map((c, i) => [c, i]))
    const next = ids.map(() => new Map())
    for (let i = 0; i < n; i++) for (const [j, w] of graph[i]) {
      const a = renum.get(comm[i]), b = j < 0 ? a : renum.get(comm[j])
      const key = a === b ? -1 : b
      next[a].set(key, (next[a].get(key) || 0) + w)
    }
    member = member.map(s => renum.get(comm[s]))
    graph = next
  }
  return member
}
const community = louvain(adj)

// ---- layout --------------------------------------------------------------------------------------------------------------
// One force layout over everyone, in the LinLog form of ForceAtlas2 (attraction grows with the log of the distance, repulsion scales
// with degree), which pulls densely linked people together and lets a big, strong group take the room it needs. Nothing is placed by
// community: groups, their sizes and their distances come from the lines alone (Jordan, 30 November 2026: "We want the network itself
// to create the clustering").
const deg = adj.map(m => m.size)
const pos = Array.from({ length: N }, () => { const t = rand() * 2 * Math.PI, r = Math.sqrt(rand()) * 400; return [r * Math.cos(t), r * Math.sin(t)] })
const KR = Number(opt('kr', '0.2')), KG = Number(opt('kg', '2')), ITERS = Number(opt('iters', '1500')), MODE = opt('mode', 'linlog')
function settle(iters, step, floor) {
for (let it = 0; it < iters; it++) {
  const d = pos.map(() => [0, 0])
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1], dist = Math.max(0.01, Math.hypot(dx, dy))
    const f = KR * (deg[i] + 1) * (deg[j] + 1) / dist
    d[i][0] += dx / dist * f; d[i][1] += dy / dist * f; d[j][0] -= dx / dist * f; d[j][1] -= dy / dist * f
  }
  for (const [a, b, w] of edges) {
    const dx = pos[a][0] - pos[b][0], dy = pos[a][1] - pos[b][1], dist = Math.max(0.01, Math.hypot(dx, dy))
    const f = MODE === 'linlog' ? w * Math.log(1 + dist) : w * dist * 0.01
    d[a][0] -= dx / dist * f; d[a][1] -= dy / dist * f; d[b][0] += dx / dist * f; d[b][1] += dy / dist * f
  }
  for (let i = 0; i < N; i++) {
    const dist = Math.max(0.01, Math.hypot(...pos[i])); d[i][0] -= pos[i][0] / dist * KG * (deg[i] + 1); d[i][1] -= pos[i][1] / dist * KG * (deg[i] + 1)
    const m = Math.max(0.01, Math.hypot(...d[i])), s = Math.min(step, m) / m
    pos[i][0] += d[i][0] * s; pos[i][1] += d[i][1] * s
  }
  step = Math.max(floor, step * 0.998)
}
}
settle(ITERS, 10, 0.5)
// Soften the extremes (Jordan, 30 November 2026, option 1): LinLog shows a group that co-authors little outside itself as a far, tight knot
// (Coastal: 18% of its lines go to other groups, the next lowest 39%). Each community is first spread about its middle to at least a
// median radius that grows with its size, then any community farther out than FAR times the typical distance is moved in along its own
// direction to that limit. Who is near whom is kept; distances are not to scale, and the caption says so.
const SPREAD = Number(opt('spread', '0.22')), FAR = Number(opt('far', '1.3'))
{
  const cx = pos.reduce((s, p) => s + p[0], 0) / N, cy = pos.reduce((s, p) => s + p[1], 0) / N
  const typical = [...pos].map(p => Math.hypot(p[0] - cx, p[1] - cy)).sort((a, b) => a - b)[N >> 1]
  const comms = [...new Set(community)].map(c => {
    const m = [...Array(N).keys()].filter(i => community[i] === c)
    const mx = m.reduce((s, i) => s + pos[i][0], 0) / m.length, my = m.reduce((s, i) => s + pos[i][1], 0) / m.length
    return { m, mx, my }
  })
  for (const g of comms) {
    const rms = g.m.map(i => Math.hypot(pos[i][0] - g.mx, pos[i][1] - g.my)).sort((a, b) => a - b)[g.m.length >> 1]   // median, so one far member does not count as spread
    const want = SPREAD * typical * Math.sqrt(g.m.length / 20)
    // the core (within the median radius) is enlarged; anyone farther out moves out by the same fixed amount, not by the same factor, so a
    // person who sits between two groups (Ashlee L. Dere, between IML and Shale Hills) stays between them instead of being flung away
    if (rms > 0 && rms < want) for (const i of g.m) {
      const dx = pos[i][0] - g.mx, dy = pos[i][1] - g.my, r = Math.hypot(dx, dy)
      const r2 = r <= rms ? r * want / rms : r + (want - rms)
      if (r > 0) { pos[i][0] = g.mx + dx / r * r2; pos[i][1] = g.my + dy / r * r2 }
    }
  }
  const dists = comms.map(g => Math.hypot(g.mx - cx, g.my - cy)).sort((a, b) => a - b)
  const limit = FAR * dists[Math.floor(dists.length * 0.75)]
  for (const g of comms) {
    const d = Math.hypot(g.mx - cx, g.my - cy)
    if (d > limit) { const k = (d - limit) / d; for (const i of g.m) { pos[i][0] -= (g.mx - cx) * k; pos[i][1] -= (g.my - cy) * k } }
  }
}
// fit to the frame with a margin
const M = 50
const xs = pos.map(p => p[0]), ys = pos.map(p => p[1])
const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
const sc = Math.min((W - 2 * M) / (x1 - x0), (H - 2 * M) / (y1 - y0))
const ox = M + ((W - 2 * M) - (x1 - x0) * sc) / 2, oy = M + ((H - 2 * M) - (y1 - y0) * sc) / 2
for (const p of pos) { p[0] = ox + (p[0] - x0) * sc; p[1] = oy + (p[1] - y0) * sc }
// no two dots on top of each other: push apart any pair closer than GAP, a few passes, inside the frame
const GAP = Number(opt('gap', '9'))
for (let pass = 0; pass < 60; pass++) { let movedAny = false
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1], dist = Math.hypot(dx, dy)
    if (dist < GAP) { const ux = dist ? dx / dist : Math.cos(i), uy = dist ? dy / dist : Math.sin(i), m = (GAP - dist) / 2; pos[i][0] -= ux * m; pos[i][1] -= uy * m; pos[j][0] += ux * m; pos[j][1] += uy * m; movedAny = true }
  }
  for (const p of pos) { p[0] = Math.min(W - M / 2, Math.max(M / 2, p[0])); p[1] = Math.min(H - M / 2, Math.max(M / 2, p[1])) }
  if (!movedAny) break
}
const commIds = [...new Set(community)].sort((a, b) => community.filter(c => c === b).length - community.filter(c => c === a).length)
{ // how well the layout keeps communities together: mean distance within a community over mean distance overall (lower is tighter)
  let wi = 0, nw = 0, al = 0, na = 0
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const d = Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]); al += d; na++; if (community[i] === community[j]) { wi += d; nw++ } }
  const nn = pos.map((p, i) => Math.min(...pos.map((q, j) => j === i ? Infinity : Math.hypot(p[0] - q[0], p[1] - q[1])))).sort((a, b) => a - b)
  const xsF = pos.map(p => p[0]), ysF = pos.map(p => p[1])
  console.log(`layout ${MODE} kr ${KR} kg ${KG}: within/overall distance ${(wi / nw / (al / na)).toFixed(2)}; median gap to nearest dot ${nn[N >> 1].toFixed(1)}; 90% of dots span ${Math.round(xsF.sort((a, b) => a - b)[Math.floor(N * 0.95)] - xsF[Math.floor(N * 0.05)])} x ${Math.round(ysF.sort((a, b) => a - b)[Math.floor(N * 0.95)] - ysF[Math.floor(N * 0.05)])}`)
}

// ---- zoom stops ----------------------------------------------------------------------------------------------------------
// A community found by Louvain becomes a zoom stop only when the layout put it together: its core (the members nearest its middle, 80%
// of them) must fill less than a quarter of the picture. Its frame is that core with a margin, widened to the picture's shape. It is named
// by the observatory or cluster most of its people's products are on, when one has a clear share; otherwise by the two leading ones.
const groups = []
for (const c of commIds) {
  const members = [...Array(N).keys()].filter(i => community[i] === c)
  if (members.length < MIN_GROUP) continue
  const mx = members.reduce((s, i) => s + pos[i][0], 0) / members.length, my = members.reduce((s, i) => s + pos[i][1], 0) / members.length
  const core = members.map(i => [i, Math.hypot(pos[i][0] - mx, pos[i][1] - my)]).sort((a, b) => a[1] - b[1]).slice(0, Math.ceil(members.length * 0.8)).map(([i]) => i)
  const pad = 40
  let [gx0, gx1, gy0, gy1] = [Math.min(...core.map(i => pos[i][0])) - pad, Math.max(...core.map(i => pos[i][0])) + pad, Math.min(...core.map(i => pos[i][1])) - pad, Math.max(...core.map(i => pos[i][1])) + pad]
  const gw = gx1 - gx0, gh = gy1 - gy0
  if (gw * gh > W * H / 4) continue
  if (gw / gh < W / H) { const add = gh * W / H - gw; gx0 -= add / 2; gx1 += add / 2 } else { const add = gw * H / W - gh; gy0 -= add / 2; gy1 += add / 2 }
  const count = new Map(); let all = 0
  for (const i of members) for (const k of people[kept[i]].products || []) for (const s of sitesOf.get(k.toLowerCase()) || []) if (s !== 'national') { count.set(s, (count.get(s) || 0) + 1); all++ }
  const ranked = [...count].sort((a, b) => b[1] - a[1])
  const sites = !all ? [] : ranked[0][1] / all >= SHARE ? [ranked[0][0]] : ranked.slice(0, 2).map(([s]) => s)   // [] only if no product names a site
  groups.push({ c, sites, share: all ? Math.round(100 * ranked[0][1] / all) : 0, size: members.length, members, viewBox: [gx0, gy0, gx1 - gx0, gy1 - gy0].map(v => Math.round(v)) })
}
groups.sort((a, b) => a.viewBox[0] + a.viewBox[2] / 2 - (b.viewBox[0] + b.viewBox[2] / 2))   // left to right, so arrow keys move across
const groupOf = new Map(); groups.forEach((g, gi) => g.members.forEach(i => groupOf.set(i, gi)))
// the most connected people (by the number of products they share with others on the list) are named at full view
const strength = adj.map(m => [...m.values()].reduce((s, w) => s + w, 0))
const named = new Set([...strength.keys()].sort((a, b) => strength[b] - strength[a]).slice(0, NAMED))

const out = {
  generated: new Date().toISOString().slice(0, 10),
  rule: { max_people_on_product: MAX_ON_PRODUCT, min_group: MIN_GROUP, name_share: SHARE, named_at_full_view: NAMED },
  width: W, height: H,
  nodes: kept.map((p, i) => ({ id: people[p].id, name: people[p].name, role: people[p].role, x: Math.round(pos[i][0] * 10) / 10, y: Math.round(pos[i][1] * 10) / 10, group: groupOf.has(i) ? groupOf.get(i) : null, named: named.has(i), strength: strength[i], sites: affiliation(people[p]) })),
  edges,
  groups: groups.map(g => ({ sites: g.sites, share: g.share, size: g.size, viewBox: g.viewBox })),
}
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(out) + '\n')
console.log(`${N} of ${people.length} people with a line; ${edges.length} lines; ${commIds.length} communities, ${groups.length} zoom stops:`)
for (const g of out.groups) console.log(`  ${String(g.size).padStart(3)} people  ${g.sites.join(' and ')} (top share ${g.share}%)`)
console.log(`wrote ${OUT} (${fs.statSync(OUT).size} bytes)`)

if (PREVIEW) {   // a quick picture for review, not used by the site
  const col = r => r === 'pi' ? '#0F2E44' : r === 'co-pi' ? '#1F6FB2' : '#C0603C'
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#FBFAF7"/>`,
    ...edges.map(([a, b, w]) => { const same = community[a] === community[b]
      return `<line x1="${out.nodes[a].x}" y1="${out.nodes[a].y}" x2="${out.nodes[b].x}" y2="${out.nodes[b].y}" stroke="${same ? '#1F6FB2' : '#7FC0EE'}" stroke-opacity="${same ? 0.3 : 0.07}" stroke-width="${Math.min(4, 0.5 + Math.log(w))}"/>` }),
    ...out.nodes.map(n => `<circle cx="${n.x}" cy="${n.y}" r="${n.role === 'co-author' ? 3.5 : 6}" fill="${col(n.role)}"/>`),
    ...out.nodes.filter(n => n.named).map(n => `<text x="${n.x + 7}" y="${n.y + 3}" font-family="Helvetica" font-size="11" font-weight="bold" fill="#15212B">${n.name}</text>`),
    ...(args.includes('--frames') ? out.groups.map(g => `<rect x="${g.viewBox[0]}" y="${g.viewBox[1]}" width="${g.viewBox[2]}" height="${g.viewBox[3]}" fill="none" stroke="#C0603C" stroke-opacity=".5"/><text x="${g.viewBox[0] + 6}" y="${g.viewBox[1] + 16}" font-family="Helvetica" font-size="13" fill="#C0603C">${g.sites.join(' and ')} (${g.size})</text>`) : []),
    '</svg>']
  fs.mkdirSync(path.dirname(PREVIEW), { recursive: true }); fs.writeFileSync(PREVIEW, svg.join('\n'))
  console.log(`preview ${PREVIEW}`)
}
