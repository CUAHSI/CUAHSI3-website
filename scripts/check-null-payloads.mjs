// After a build: no page's stored useAsyncData value is null, undefined or missing (footgun 19). While a page hydrates, Nuxt keeps
// the build's value only if it is not null, so a null re-runs the query in the browser against a file the build never wrote (a 404).
// A query that threw during the build leaves no value at all and an entry in _errors, with the same result.
// Reads every _payload.json in .output/public (devalue's flat array; its first entry names the index of the data map, wrapped as
// ["ShallowReactive", i]; a value is null when its index points at null, undefined when the index is -1), and the inline payload
// (<script id="__NUXT_DATA__">) of the index.html beside it, whose _errors map has an entry for every key, null when the query
// succeeded. A payload in any other shape is a problem too, so a change of format fails here rather than passing silently.
// Run: node scripts/check-null-payloads.mjs
import fs from 'node:fs'
import path from 'node:path'
const OUT = '.output/public'
const files = []
const walk = d => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) walk(p); else if (n === '_payload.json') files.push(p) } }
walk(OUT)
// The object a root field points at, unwrapped from ["ShallowReactive", i] or ["Reactive", i]
const field = (a, name) => {
  const head = Array.isArray(a) ? a[0] : null
  let o = head && typeof head[name] === 'number' ? a[head[name]] : null
  if (Array.isArray(o) && typeof o[0] === 'string') o = a[o[1]]
  return o && typeof o === 'object' && !Array.isArray(o) ? o : null
}
const problems = []
let keys = 0
for (const f of files) {
  const page = f.slice(OUT.length).replace(/_payload\.json$/, '')
  let a
  try { a = JSON.parse(fs.readFileSync(f, 'utf8')) } catch { problems.push(`${page}: _payload.json is not JSON`); continue }
  const data = field(a, 'data')
  if (!data) { problems.push(`${page}: _payload.json in a shape this check cannot read`); continue }
  for (const [k, i] of Object.entries(data)) {
    keys++
    if (i === -1 || a[i] === null) problems.push(`${page}: useAsyncData('${k}') is ${i === -1 ? 'undefined' : 'null'}; return a value that is not null, such as an empty list (footgun 19)`)
  }
  const html = path.join(path.dirname(f), 'index.html')
  const m = fs.existsSync(html) ? fs.readFileSync(html, 'utf8').match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/) : null
  let b
  try { b = m ? JSON.parse(m[1]) : null } catch { b = null }
  const errors = b && field(b, '_errors')
  if (!errors) { problems.push(`${page}: no readable _errors in the inline payload of index.html`); continue }
  for (const [k, i] of Object.entries(errors)) {
    if (i !== -1 && b[i] !== null) problems.push(`${page}: useAsyncData('${k}') threw during the build; catch it and return a value that is not null (footgun 19)`)
    else if (!(k in data)) problems.push(`${page}: useAsyncData('${k}') has no stored value (footgun 19)`)
  }
}
if (!files.length) problems.push('no _payload.json in the built site')
if (problems.length) { console.log(`${problems.length} payload problem(s)`); problems.forEach(p => console.log('  ' + p)); process.exit(1) }
console.log(`payloads: ${files.length} pages, ${keys} useAsyncData values, none null, none thrown`)
