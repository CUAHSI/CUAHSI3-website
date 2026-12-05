#!/usr/bin/env node
// Validates the files in content/ against scripts/content-schemas.mjs. Read-only.
//
//   npm run validate:content            all collections
//   npm run validate:content -- events  one collection (name as printed in the summary table)
//
// Exit code 0 if nothing failed, 1 if any file or cross-reference check failed.
// Not part of scripts/verify.sh (roadmap task 5 wires it in).
//
// What this checks is the FILES, not what the pages receive. It reads frontmatter with the same
// `yaml` package and the same call as the site's own reader (remark-mdc parseFrontMatter:
// parseDocument(text).toJSON()), so values come out the same: dates stay strings, and so on. Three
// differences, all deliberate:
//   1. The site never looks at document.errors. When the YAML is broken it keeps whatever the
//      parser recovered and carries on. This script reports every error and warning as a "YAML
//      parse failure", a separate category from schema failures.
//   2. The site then runs flat.unflatten() on the keys (a key "a.b" becomes a nested object) and
//      Nuxt Content adds its own fields (_path, _id, and a title made from the file name when
//      there is none). This script does none of that.
//   3. For JSON, the site wraps a top-level array as { body: [...] }. This script reads the array.
//   4. An empty frontmatter block (--- immediately followed by ---) is reported here as a failure;
//      the site just carries on with no fields.
//
// A people_mentioned value that is not a staff slug in full-team.json is "unresolved": board and
// community people are mentioned in newsletters but are not staff. Unresolved values are reported
// under "Unresolved, informational" in two lists, "matches a board or community profile" (on the
// profile's slug or file name) and "matches no profile file". They are not failures and do not change
// the exit code, with one exception: an unresolved value that is a near miss of a staff slug (1 or 2
// characters different, or the same words in another order) fails as a probable typo and names the slug
// it resembles. That is a heuristic; it can miss a typo that is further away.
//
// A run limited to one collection skips the cross-reference checks that need other collections.
// It says so (SKIP lines and the last line); a full run treats a skipped check as a failure.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseDocument } from 'yaml'
import { COLLECTIONS } from './content-schemas.mjs'

// --root=DIR reads DIR/content/... instead of this repo's content/ (used to test the checks on a fixture)
const rootArg = process.argv.find(a => a.startsWith('--root='))
const ROOT = rootArg ? path.resolve(rootArg.slice(7)) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
if (!fs.existsSync(ROOT)) {
  console.error(`Not found: ${ROOT}. Nothing was validated.`)
  process.exit(2)
}
process.chdir(ROOT)

const only = process.argv.slice(2).filter(a => !a.startsWith('-'))
const picked = only.length ? COLLECTIONS.filter(c => only.includes(c.name)) : COLLECTIONS
if (only.length && picked.length !== only.length) {
  console.error(`Unknown collection. Known: ${COLLECTIONS.map(c => c.name).join(', ')}`)
  process.exit(2)
}
// A collection marked `optional` may not exist yet (its schema is added by a code change and its first file by a later
// content change): that is reported under "Not validated", not treated as a failure. Any other missing file stops the run.
const notYet = []
const selected = picked.filter(c => {
  const where = c.dir ?? c.file
  if (fs.existsSync(where)) return true
  // optional only while its whole folder is absent: a folder without the expected file would let unchecked data reach a page,
  // and a run that names the collection must find it
  const folder = path.dirname(where)
  if (c.optional && !only.length && !fs.existsSync(c.dir ?? folder)) { notYet.push(`${where} (not created yet: an optional collection)`); return false }
  console.error(`Not found: ${where} (looking in ${ROOT}). Nothing was validated.`)
  process.exit(2)
})

// ---- frontmatter, mimicking the site's reader ---------------------------------------

function readFrontmatter(text) {
  if (!text.startsWith('---')) return { problems: [{ kind: 'error', text: 'no frontmatter: the file does not start with ---. The site reads no fields from it.' }], data: {} }
  const idx = text.indexOf('\n---')
  if (idx === -1) return { problems: [{ kind: 'error', text: 'frontmatter is never closed: there is no --- line after the opening one. The site reads no fields from the file.' }], data: {} }
  const fm = text.slice(4, idx - (text[idx - 1] === '\r' ? 1 : 0))
  if (!fm) return { problems: [{ kind: 'error', text: 'frontmatter is empty' }], data: {} }
  const doc = parseDocument(fm)
  const where = e => (e.linePos?.[0] ? `line ${e.linePos[0].line + 1}` : '')
  const problems = [
    ...doc.errors.map(e => ({ kind: 'error', text: `${e.code}${where(e) ? ' at ' + where(e) : ''}: ${e.message.split('\n')[0]}` })),
    ...doc.warnings.map(w => ({ kind: 'warning', text: `${w.code}${where(w) ? ' at ' + where(w) : ''}: ${w.message.split('\n')[0]}` })),
  ]
  const data = doc.toJSON()
  return { problems, data: data && typeof data === 'object' && !Array.isArray(data) ? data : {} }
}

// ---- near misses (probable typos) ---------------------------------------------------

function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

// The closest staff slug if value is 1 or 2 characters away from it, or has the same words in another order.
function nearMiss(value, slugs) {
  const wordsKey = s => s.split('-').filter(Boolean).sort().join('-')
  let best = null
  for (const s of slugs) {
    if (s === value) continue
    const dist = editDistance(value, s)
    if (dist <= 2 && (!best || dist < best.dist)) best = { slug: s, dist, why: `${dist} character${dist === 1 ? '' : 's'} different` }
    else if (!best && wordsKey(value) === wordsKey(s)) best = { slug: s, dist: 99, why: 'same words in a different order' }
  }
  return best
}

// ---- schema issues -> readable lines ------------------------------------------------

function describe(issue) {
  const field = issue.path.length ? issue.path.join('.') : '(whole file)'
  if (issue.code === 'unrecognized_keys') return `${issue.path.length ? issue.path.join('.') + ': ' : ''}unknown key ${issue.keys.map(k => `"${k}"`).join(', ')}`
  if (issue.code === 'invalid_type' && /received undefined/.test(issue.message)) return `${field}: required, missing`
  return `${field}: ${issue.message}`
}

function lines(error) {
  const out = []
  for (const i of error.issues) {
    if (i.code === 'invalid_union' && Array.isArray(i.errors)) {
      // report the closest alternative: the one with the fewest problems
      const best = [...i.errors].sort((a, b) => a.length - b.length)[0] || []
      out.push(`(matches no allowed shape; closest shape has ${best.length} problem${best.length === 1 ? '' : 's'}:)`)
      for (const b of best) out.push('  ' + describe({ ...b, path: [...i.path, ...b.path] }))
    } else {
      out.push(describe(i))
    }
  }
  return out
}

// ---- load and check every collection ------------------------------------------------

const results = []        // one per collection
const skipped = [...notYet]   // files not validated, with the reason
const refs = {            // collected for the cross-reference section
  slugs: new Map(),       // collection name -> [{ id, slug }]
  people: [],             // { file, value, yamlFailed }
  newsletterSource: [],   // { file, value }
  relatedEvents: [],      // { file, value, own }: a slug in an event's related_events
  teamMdSlugs: [],        // { file, slug }
  awardUses: [],          // { file, value }: an id in a research story's `awards`
  productKeys: new Set(), // 'doi:<lowercase doi>' and 'url:<url>' of every product in the list
  productCount: 0,        // entries in the products list
  productsNoWhere: [],    // products with no `repository`, so the Where column has nothing to name
  highlightRanks: [],     // { label, kind, highlight, rank }: every product that is highlighted or carries highlight_rank
  productLinks: [],       // { file, doi, url, in_list }: an entry of a product's `related`
  czPeopleProducts: [],   // { file, value }: a product a person in content/critical-zone/people.json is listed on
  czPeopleOpenalex: new Map(), // OpenAlex author id -> labels of the people in content/critical-zone/people.json who carry it
  awardsUndecided: [],    // published research files with no `awards` key at all
  awardIds: [],           // ids in content/awards/awards.json
  imageUses: [],          // { file, src }: a research story's image.src
  eventImageUses: [],     // { file, src }: an event's image.src
  memberNames: [],        // names in content/members/institutions.json, the member registry
  memberUses: [],         // { file, where?, value }: a member institution named elsewhere (a rep's institution, a job's or a graduate program's member_institution; names only, no addresses)
}

for (const c of selected) {
  const r = { name: c.name, total: 0, pass: 0, schemaFail: [], yamlFail: [] }
  results.push(r)

  if (c.kind === 'md') {
    const all = fs.readdirSync(c.dir).filter(f => f.endsWith('.md')).sort()
    for (const f of all.filter(f => f === 'README.md')) skipped.push(`${c.dir}/${f} (README, not content)`)
    for (const f of fs.readdirSync(c.dir, { withFileTypes: true }).filter(d => d.isDirectory() && d.name !== 'transcripts')) skipped.push(`${c.dir}/${f.name}/ (subfolder)`)
    for (const f of all.filter(f => f !== 'README.md')) {
      const file = `${c.dir}/${f}`
      r.total++
      const { data, problems } = readFrontmatter(fs.readFileSync(file, 'utf8'))
      const parsed = c.schema.safeParse(data)
      const slugOf = typeof data.slug === 'string' ? data.slug : null
      if (slugOf) (refs.slugs.get(c.name) ?? refs.slugs.set(c.name, []).get(c.name)).push({ id: file, slug: slugOf })
      if (c.name === 'team (.md)' && slugOf) refs.teamMdSlugs.push({ file, slug: slugOf })
      if (c.name === 'newsletter' || c.name === 'research' || c.name === 'news') {
        for (const v of Array.isArray(data.people_mentioned) ? data.people_mentioned : []) refs.people.push({ file, value: v, yamlFailed: problems.length > 0 })
      }
      if (c.name === 'research') {
        if (Array.isArray(data.awards)) for (const v of data.awards) refs.awardUses.push({ file, value: v })
        else if (data.published === true) refs.awardsUndecided.push(file)
        if (typeof data.image?.src === 'string') refs.imageUses.push({ file, src: data.image.src })
      }
      if (c.name === 'jobs' && typeof data.member_institution === 'string') refs.memberUses.push({ file, value: data.member_institution })
      if (c.name === 'events') {
        if (typeof data.image?.src === 'string') refs.eventImageUses.push({ file, src: data.image.src })
        for (const v of Array.isArray(data.newsletter_source) ? data.newsletter_source : []) refs.newsletterSource.push({ file, value: v })
        for (const v of Array.isArray(data.related_events) ? data.related_events : []) refs.relatedEvents.push({ file, value: v, own: data.slug })
      }
      if (problems.length) {
        r.yamlFail.push({ file, problems, siteSees: parsed.success ? [] : lines(parsed.error) })
      } else if (!parsed.success) {
        r.schemaFail.push({ file, issues: lines(parsed.error) })
      } else {
        r.pass++
      }
    }
  } else {
    r.total = 0
    let arr
    try {
      arr = JSON.parse(fs.readFileSync(c.file, 'utf8'))
    } catch (e) {
      r.total = 1
      r.yamlFail.push({ file: c.file, problems: [{ kind: 'error', text: `not valid JSON: ${e.message}` }], siteSees: [] })
      continue
    }
    if (!Array.isArray(arr)) {
      r.total = 1
      r.schemaFail.push({ file: c.file, issues: ['(whole file): expected a JSON array'] })
      continue
    }
    if (c.uniqueBy) {   // a key that must not repeat (a duplicate row would show twice)
      const seen = new Map()
      arr.forEach((entry, i) => { const k = c.uniqueBy(entry); if (k == null) return; (seen.get(k) ?? seen.set(k, []).get(k)).push(i) })
      for (const [k, idx] of seen) if (idx.length > 1) r.schemaFail.push({ file: `${c.file}[${idx.join(', ')}]`, issues: [`(duplicate): ${idx.length} entries have the same ${c.uniqueLabel ?? 'key'}: ${k}`] })
    }
    for (const u of c.uniqueKeys ?? []) {   // several keys that must not repeat (a product's DOI and its HydroShare id)
      const seen = new Map()
      arr.forEach((entry, i) => { const k = u.by(entry); if (k == null) return; (seen.get(k) ?? seen.set(k, []).get(k)).push(i) })
      for (const [k, idx] of seen) if (idx.length > 1) r.schemaFail.push({ file: `${c.file}[${idx.join(', ')}]`, issues: [`(duplicate): ${idx.length} entries have the same ${u.label}: ${k}`] })
    }
    arr.forEach((entry, i) => {
      r.total++
      const label = `${c.file}[${i}]${typeof entry?.slug === 'string' ? ` (${entry.slug})` : typeof entry?.last_name === 'string' ? ` (${entry.first_name} ${entry.last_name})` : c.name === 'critical-zone/people.json' && typeof entry?.id === 'string' ? ` (${entry.id})` : ''}`
      const parsed = c.schema.safeParse(entry)
      if (c.name === 'awards' && typeof entry?.id === 'string') refs.awardIds.push(entry.id)
      if (c.name === 'critical-zone/products.json' && Array.isArray(entry?.awards)) for (const v of entry.awards) refs.awardUses.push({ file: label, value: v })
      if (c.name === 'critical-zone/products.json') {
        refs.productCount++
        if (entry?.highlight === true || entry?.highlight_rank !== undefined) refs.highlightRanks.push({ label, kind: entry?.type === 'paper' ? 'papers' : 'datasets, software and models', highlight: entry?.highlight === true, rank: entry?.highlight_rank })
        if (typeof entry?.doi === 'string') refs.productKeys.add(`doi:${entry.doi.toLowerCase()}`)
        if (typeof entry?.url === 'string') refs.productKeys.add(`url:${entry.url}`)
        if (!(typeof entry?.repository === 'string' && entry.repository.trim()) && !(typeof entry?.url === 'string' && entry.url.includes('hydroshare.org'))) refs.productsNoWhere.push(label)
        if (Array.isArray(entry?.related)) for (const l of entry.related) refs.productLinks.push({ file: label, doi: typeof l?.doi === 'string' ? l.doi : undefined, url: typeof l?.url === 'string' ? l.url : undefined, in_list: l?.in_list, ownDoi: entry.doi, ownUrl: entry.url })
      }
      if (c.name === 'critical-zone/people.json') {
        if (Array.isArray(entry?.awards)) for (const v of entry.awards) refs.awardUses.push({ file: label, value: v })
        if (Array.isArray(entry?.products)) for (const v of entry.products) refs.czPeopleProducts.push({ file: label, value: v })
        if (Array.isArray(entry?.openalex_ids)) for (const v of entry.openalex_ids) (refs.czPeopleOpenalex.get(v) ?? refs.czPeopleOpenalex.set(v, []).get(v)).push(label)
      }
      if (c.name === 'members/institutions.json' && typeof entry?.name === 'string') refs.memberNames.push(entry.name)
      if (c.name === 'members/reps.json' && typeof entry?.institution === 'string') refs.memberUses.push({ file: c.file, where: `${c.file}[${i}]`, value: entry.institution })
      if (c.name === 'graduate-programs' && typeof entry?.member_institution === 'string') refs.memberUses.push({ file: c.file, where: label, value: entry.member_institution })
      if (typeof entry?.slug === 'string') (refs.slugs.get(c.name) ?? refs.slugs.set(c.name, []).get(c.name)).push({ id: label, slug: entry.slug })
      if (parsed.success) r.pass++
      else r.schemaFail.push({ file: label, issues: lines(parsed.error) })
    })
  }
}

// transcripts are listed so it is clear they were not read
if (!only.length && fs.existsSync('content/cyberseminars/transcripts')) {
  const n = fs.readdirSync('content/cyberseminars/transcripts').length
  skipped.push(`content/cyberseminars/transcripts/ (${n} files, not validated)`)
}

// ---- cross-references ---------------------------------------------------------------

const xref = []   // { title, checked, problems: [] }  problems are failures
const info = []   // { title, checked, items: [] }     informational only: never a failure, never affects the exit code
const skippedXref = []
const dupes = []
for (const [name, list] of refs.slugs) {
  const by = new Map()
  for (const { id, slug } of list) by.set(slug, [...(by.get(slug) ?? []), id])
  for (const [slug, ids] of by) if (ids.length > 1) dupes.push(`${name}: slug "${slug}" is used by ${ids.length} entries: ${ids.join(', ')}`)
}
xref.push({
  title: 'Slugs are unique within each collection',
  checked: `${[...refs.slugs.values()].reduce((a, l) => a + l.length, 0)} slugs in ${refs.slugs.size} collection(s): ${[...refs.slugs.keys()].join(', ')}`,
  problems: dupes,
})

const teamSlugs = new Set((refs.slugs.get('team/full-team.json') ?? []).map(x => x.slug))
if (teamSlugs.size && refs.people.length) {
  const bad = new Map()
  for (const p of refs.people) if (!teamSlugs.has(p.value)) bad.set(p.value, [...(bad.get(p.value) ?? []), p.file + (p.yamlFailed ? ' (file has a YAML parse failure)' : '')])
  // A people_mentioned value that is not a staff slug is "unresolved", not an error: board and
  // community people are mentioned in newsletters but are not in full-team.json. Unresolved values
  // go in two informational lists (matches a board or community profile / matches no profile).
  // One hard failure: an unresolved value that is a near miss of a staff slug (1 or 2 characters
  // different, or the same words in another order) is a probable typo and fails, naming the slug.
  const profileKeys = new Set()   // a profile counts as matching on its slug frontmatter or its file name
  for (const e of [...(refs.slugs.get('board') ?? []), ...(refs.slugs.get('community') ?? [])]) {
    profileKeys.add(e.slug)
    profileKeys.add(path.basename(e.id, '.md'))
  }
  const profilesLoaded = selected.some(c => c.name === 'board') && selected.some(c => c.name === 'community')
  const typos = [], withProfile = [], noProfile = [], unchecked = []
  for (const [v, files] of bad) {
    const near = nearMiss(v, teamSlugs)
    const used = `used in ${files.join(', ')}`
    if (near) typos.push(`"${v}" looks like a typo of the staff slug "${near.slug}" (${near.why}); ${used}`)
    else if (!profilesLoaded) unchecked.push(`"${v}"; ${used}`)
    else if (profileKeys.has(v)) withProfile.push(`"${v}"; ${used}`)
    else noProfile.push(`"${v}"; ${used}`)
  }
  const checkedText = `${refs.people.length} references in ${new Set(refs.people.map(p => p.file)).size} files, ${new Set(refs.people.map(p => p.value)).size} distinct values, against ${teamSlugs.size} staff slugs`
  xref.push({
    title: 'No people_mentioned value is a probable typo of a staff slug (news, newsletter and research)',
    checked: `${bad.size} non-staff values compared with ${teamSlugs.size} staff slugs; ${checkedText}`,
    problems: typos,
  })
  if (profilesLoaded) {
    info.push({ title: 'people_mentioned: not a staff slug, matches a board or community profile file: unresolved, informational', checked: checkedText, items: withProfile })
    info.push({ title: 'people_mentioned: not a staff slug, matches no profile file: unresolved, informational', checked: checkedText, items: noProfile })
  } else {
    info.push({ title: 'people_mentioned: not a staff slug; not compared with profiles because board and community were not both selected: unresolved, informational', checked: checkedText, items: unchecked })
  }
} else {
  skippedXref.push('people_mentioned values vs staff slugs: needs team/full-team.json and news, newsletter or research, and found none of one or the other')
}
if (teamSlugs.size && refs.teamMdSlugs.length) {
  const mdBad = refs.teamMdSlugs.filter(t => !teamSlugs.has(t.slug))
  xref.push({
    title: 'Also checked: every content/team/*.md slug exists in team/full-team.json',
    checked: `${refs.teamMdSlugs.length} files`,
    problems: mdBad.map(t => `${t.file}: slug "${t.slug}" is not in full-team.json`),
  })
} else {
  skippedXref.push('team .md slugs vs full-team.json: needs both "team (.md)" and team/full-team.json, and found none of one or the other')
}
const nlSlugs = new Set((refs.slugs.get('newsletter') ?? []).map(x => x.slug))
if (nlSlugs.size && refs.newsletterSource.length) {
  const bad = new Map()
  for (const p of refs.newsletterSource) if (!nlSlugs.has(p.value)) bad.set(p.value, [...(bad.get(p.value) ?? []), p.file])
  xref.push({
    title: 'Every events newsletter_source value is a newsletter slug',
    checked: `${refs.newsletterSource.length} references in ${new Set(refs.newsletterSource.map(p => p.file)).size} files, ${new Set(refs.newsletterSource.map(p => p.value)).size} distinct values, against ${nlSlugs.size} newsletter slugs`,
    problems: [...bad].map(([v, files]) => `"${v}" is not a newsletter slug; used in ${files.join(', ')}`),
  })
} else {
  skippedXref.push('events newsletter_source values vs newsletter slugs: needs both newsletter and events, and found none of one or the other')
}

// events: every related_events slug is another event's slug
if (refs.relatedEvents.length) {
  const evSlugs = new Set((refs.slugs.get('events') ?? []).map(x => x.slug))
  xref.push({
    title: 'Every events related_events value is the slug of another event',
    checked: `${refs.relatedEvents.length} references in ${new Set(refs.relatedEvents.map(p => p.file)).size} files, against ${evSlugs.size} event slugs`,
    problems: refs.relatedEvents.filter(p => p.value === p.own || !evSlugs.has(p.value))
      .map(p => p.value === p.own ? `${p.file}: related_events names the event itself ("${p.value}")` : `${p.file}: "${p.value}" is not an event slug`),
  })
}

// the member registry: a rep's institution and every member_institution value (jobs, graduate programs) must be a name in
// content/members/institutions.json (checked when the registry was read in this run; a partial run without it skips and says so).
if (refs.memberUses.length) {
  if (!selected.some(c => c.name === 'members/institutions.json')) {
    skippedXref.push('member institutions named in reps, jobs and graduate programs vs content/members/institutions.json: the registry was not read in this partial run')
  } else {
    const registry = new Set(refs.memberNames)
    xref.push({
      title: 'Every member institution named in reps, jobs and graduate programs is in content/members/institutions.json',
      checked: `${refs.memberUses.length} values in ${new Set(refs.memberUses.map(j => j.file)).size} files against ${registry.size} member institutions`,
      problems: refs.memberUses.filter(j => !registry.has(j.value)).map(j => `${j.where ?? j.file}: "${j.value}" is not a name in content/members/institutions.json`),
    })
  }
}

// awards: every id a research story lists must be in the registry. Needs research; needs the registry too, which a run
// limited to one collection may not have read (then this is skipped and said so, not failed).
if (selected.some(c => c.name === 'research' || c.name === 'critical-zone/products.json' || c.name === 'critical-zone/people.json')) {
  const registryRead = selected.some(c => c.name === 'awards')
  const known = new Set(refs.awardIds)
  const bad = new Map()
  for (const u of refs.awardUses) if (!known.has(u.value)) bad.set(u.value, [...(bad.get(u.value) ?? []), u.file])
  if (!registryRead && only.length && refs.awardUses.length) {
    skippedXref.push('research, product and Critical Zone people awards ids vs content/awards/awards.json: the registry was not read in this partial run')
  } else {
    xref.push({
      title: 'Every research, product and Critical Zone people awards id is in content/awards/awards.json',
      checked: `${refs.awardUses.length} references in ${new Set(refs.awardUses.map(u => u.file)).size} files, ${new Set(refs.awardUses.map(u => u.value)).size} distinct ids, against ${known.size} registry entries${registryRead ? '' : ' (content/awards/awards.json does not exist yet)'}`,
      problems: [...bad].map(([v, files]) => `"${v}" is not an id in content/awards/awards.json${registryRead ? '' : ' (the file does not exist yet)'}; used in ${files.join(', ')}`),
    })
  }
  const used = new Set(refs.awardUses.map(u => u.value))
  if (selected.some(c => c.name === 'research')) info.push({ title: 'awards: published research stories with no awards key (not yet decided; [] means checked, none): informational', checked: `${refs.awardsUndecided.length} files`, items: refs.awardsUndecided.length ? [`${refs.awardsUndecided.length} files, for example ${refs.awardsUndecided.slice(0, 3).map(f => path.basename(f)).join(', ')}`] : [] })
  if (registryRead && selected.some(c => c.name === 'research')) info.push({ title: 'awards: registry entries no story uses: informational', checked: `${known.size} entries`, items: [...known].filter(id => !used.has(id)) })
}

// people: one OpenAlex author id belongs to one person (two entries sharing one is the plainest sign of a person split in two).
if (selected.some(c => c.name === 'critical-zone/people.json')) {
  xref.push({
    title: 'No OpenAlex author id is on two people in content/critical-zone/people.json',
    checked: `${refs.czPeopleOpenalex.size} OpenAlex ids`,
    problems: [...refs.czPeopleOpenalex].filter(([, ls]) => ls.length > 1).map(([v, ls]) => `${v} is on ${ls.join(' and ')}`),
  })
}

// people: every product a person in content/critical-zone/people.json is listed on is in the products list (a bare DOI, compared without
// case, or a url exactly as written). Needs the products list, which a partial run may not have read.
if (refs.czPeopleProducts.length) {
  if (!selected.some(c => c.name === 'critical-zone/products.json')) {
    skippedXref.push('critical-zone people products vs content/critical-zone/products.json: the products list was not read in this partial run')
  } else {
    const has = v => refs.productKeys.has(`doi:${v.toLowerCase()}`) || refs.productKeys.has(`url:${v}`)
    xref.push({
      title: 'Every product a person in content/critical-zone/people.json is listed on is in content/critical-zone/products.json',
      checked: `${refs.czPeopleProducts.length} references in ${new Set(refs.czPeopleProducts.map(u => u.file)).size} people, against ${refs.productKeys.size} product keys`,
      problems: refs.czPeopleProducts.filter(u => !has(u.value)).map(u => `${u.file}: "${u.value}" is not a DOI or url in the products list`),
    })
  }
}

// products: every `related` link points to a product in the list, or says `in_list: false`; and says so only when it is not in the list.
if (selected.some(c => c.name === 'critical-zone/products.json')) {
  const problems = []
  for (const l of refs.productLinks) {
    if (!l.doi && !l.url) continue   // the schema already reports a link with neither
    // the DOI decides when both are given; a URL is compared exactly as written
    const present = l.doi ? refs.productKeys.has(`doi:${l.doi.toLowerCase()}`) : refs.productKeys.has(`url:${l.url}`)
    const what = l.doi ? `doi ${l.doi}` : `url ${l.url}`
    const itself = l.doi ? typeof l.ownDoi === 'string' && l.ownDoi.toLowerCase() === l.doi.toLowerCase() : l.ownUrl === l.url
    if (itself) problems.push(`${l.file}: the related link to ${what} is the product itself`)
    else if (l.in_list === false && present) problems.push(`${l.file}: the related link to ${what} says in_list: false but that product is in the list`)
    else if (l.in_list !== false && !present) problems.push(`${l.file}: the related link to ${what} is not a product in the list (add in_list: false if it is not yet in it${l.doi ? '' : '; a url must match the product\'s url exactly as written'})`)
  }
  xref.push({ title: 'Every product related link points to a product in the list, or is marked in_list: false', checked: `${refs.productLinks.length} links, against ${refs.productKeys.size} product keys`, problems })
  // highlight_rank orders the front page's sample (components/CzHighlights.vue): only a highlighted product carries one, and two products of
  // the same kind (papers; the rest) never share one. Either every highlight has a rank or none does: the page says "ranked" and numbers
  // the lists only when all are ranked, so a half-ranked list would be described wrongly.
  {
    const problems = []
    const seen = new Map()
    for (const h of refs.highlightRanks) {
      if (h.rank === undefined) continue
      if (!h.highlight) problems.push(`${h.label}: has highlight_rank ${h.rank} but is not a highlight (highlight: true)`)
      const k = `${h.kind} ${h.rank}`
      if (seen.has(k)) problems.push(`${h.label}: highlight_rank ${h.rank} is also on ${seen.get(k)} (${h.kind})`)
      else seen.set(k, h.label)
    }
    const ranked = refs.highlightRanks.filter(h => h.highlight && h.rank !== undefined).length
    const highlights = refs.highlightRanks.filter(h => h.highlight).length
    if (ranked && ranked < highlights) problems.push(`${ranked} of ${highlights} highlights have a highlight_rank: give every highlight one, or none`)
    xref.push({ title: 'products: highlight_rank only on a highlight, on all highlights or none, and never repeated within papers or within the rest', checked: `${highlights} highlights, ${ranked} ranked`, problems })
  }
  // The "Where" column (components/CzProductList.vue) shows a product's `repository`: the journal for a paper, the data repository for a
  // dataset (HydroShare for a HydroShare address). A product with neither shows "DOI", "CZO archive page (retiring)" or "Link"; this lists
  // them so a new batch can fill it.
  info.push({ title: 'products: no repository, so the Where column shows "DOI", the archive or "Link": informational', checked: `${refs.productCount} products`, items: refs.productsNoWhere })
}

// images: the file a story's or an event's image.src names must exist under public/ and be small enough for a page (a picture is a promise of weight).
for (const k of [
  { collection: 'research', folder: 'story-images', uses: refs.imageUses, noun: 'stories', field: 'research' },
  { collection: 'events', folder: 'event-images', uses: refs.eventImageUses, noun: 'events', field: 'event' },
]) {
  if (!selected.some(c => c.name === k.collection)) continue
  const MAX_KB = 500
  const problems = []
  for (const u of k.uses) {
    const f = `public${u.src}`
    if (!fs.existsSync(f)) problems.push(`${u.file}: ${u.src} does not exist in public/`)
    else if (fs.statSync(f).size > MAX_KB * 1024) problems.push(`${u.file}: ${u.src} is ${Math.round(fs.statSync(f).size / 1024)} KB (limit ${MAX_KB} KB)`)
  }
  xref.push({ title: `Every ${k.field} image.src exists in public/ and is at most ${MAX_KB} KB`, checked: `${k.uses.length} ${k.noun} with an image`, problems })
  const used = new Set(k.uses.map(u => u.src))
  const orphans = fs.existsSync(`public/${k.folder}`) ? fs.readdirSync(`public/${k.folder}`).filter(n => /\.(jpe?g|png|webp|svg)$/i.test(n) && !used.has(`/${k.folder}/${n}`)) : []
  info.push({ title: `images: files in public/${k.folder}/ that no ${k.noun === 'stories' ? 'story' : 'event'} uses: informational`, checked: `${orphans.length} files`, items: orphans })
}

// ---- print --------------------------------------------------------------------------

const pad = (s, n) => String(s).padEnd(n)
console.log('Content validation (read-only). Frontmatter parsed with yaml 2.9.0, as the site does; see the header of scripts/validate-content.mjs for the differences.\n')
console.log(`${pad('Collection', 24)}${pad('Checked', 9)}${pad('Pass', 7)}${pad('Schema fail', 13)}YAML parse fail`)
for (const r of results) console.log(`${pad(r.name, 24)}${pad(r.total, 9)}${pad(r.pass, 7)}${pad(r.schemaFail.length, 13)}${r.yamlFail.length}`)
const tot = results.reduce((a, r) => ({ n: a.n + r.total, p: a.p + r.pass, s: a.s + r.schemaFail.length, y: a.y + r.yamlFail.length }), { n: 0, p: 0, s: 0, y: 0 })
console.log(`${pad('Total', 24)}${pad(tot.n, 9)}${pad(tot.p, 7)}${pad(tot.s, 13)}${tot.y}`)
console.log('(Checked = files for markdown collections, array entries for the JSON files. A file with a YAML parse failure is not also counted as a schema failure.)')

const yamlRows = results.flatMap(r => r.yamlFail.map(f => ({ ...f, name: r.name })))
console.log(`\n== YAML parse failures: ${yamlRows.length} ==`)
if (!yamlRows.length) console.log('none')
for (const f of yamlRows) {
  console.log(`${f.file}`)
  for (const p of f.problems) console.log(`  ${p.kind}: ${p.text}`)
  if (f.siteSees.length) {
    console.log('  What was recovered from this file would also fail the schema:')
    for (const l of f.siteSees.slice(0, 4)) console.log(`    ${l}`)
    if (f.siteSees.length > 4) console.log(`    ... and ${f.siteSees.length - 4} more`)
  }
}

const schemaRows = results.flatMap(r => r.schemaFail.map(f => ({ ...f, name: r.name })))
console.log(`\n== Schema failures: ${schemaRows.length} ==`)
if (!schemaRows.length) console.log('none')
for (const r of results) {
  if (!r.schemaFail.length) continue
  console.log(`${r.name}: ${r.schemaFail.length} of ${r.total} fail`)
  for (const f of r.schemaFail) {
    console.log(`  ${f.file}`)
    for (const l of f.issues) console.log(`    ${l}`)
  }
}

console.log('\n== Cross-references ==')
let xrefFail = 0
for (const x of xref) {
  console.log(`${x.problems.length ? 'FAIL' : 'ok  '}  ${x.title} (${x.checked})`)
  for (const p of x.problems) console.log(`        ${p}`)
  xrefFail += x.problems.length
}
for (const s of skippedXref) console.log(`SKIP  ${s}`)

const unresolved = info.reduce((a, x) => a + x.items.length, 0)
console.log(`\n== Unresolved, informational (not failures; they do not change the exit code): ${unresolved} ==`)
if (!info.length) console.log('none checked')
for (const x of info) {
  console.log(`${x.items.length ? 'INFO' : 'ok  '}  ${x.title} (${x.checked})`)
  for (const i of x.items) console.log(`        ${i}`)
}

if (skipped.length) {
  console.log('\n== Not validated ==')
  for (const s of skipped) console.log(`  ${s}`)
  console.log('  Markdown bodies are never validated, only frontmatter.')
}

// A limited run may skip checks that need other collections; that is reported, not failed. A full run
// that skipped a check read no staff or newsletter slugs at all, which is a failure.
const skippedFail = only.length ? 0 : skippedXref.length
const failed = tot.s + tot.y + xrefFail + skippedFail
console.log(`\n${failed ? 'FAILED' : 'OK'}: ${tot.y} YAML parse failure(s), ${tot.s} schema failure(s), ${xrefFail} cross-reference problem(s), ${unresolved} unresolved value(s) (informational)` +
  (skippedXref.length ? `, ${skippedXref.length} cross-reference check group(s) SKIPPED${only.length ? ' (this was a partial run; run without a collection name for the full check)' : ''}.` : '.'))
process.exit(failed ? 1 : 0)
