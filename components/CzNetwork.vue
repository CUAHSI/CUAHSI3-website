<script setup lang="ts">
// The Critical Zone people network (epic CUAHSI/CUAHSI3-website#62, ticket T20, CUAHSI/CUAHSI3-website#98). The layout is computed once by
// scripts/cz_network.mjs from content/critical-zone/people.json and kept in assets/cz_network_layout.json; this draws it as an inline SVG,
// so the full view and its names are in the built page without JavaScript. With JavaScript the view can zoom to a group the network
// itself forms: double-click it (double-tap on a phone), or focus the diagram and press Enter; the arrow keys move between groups; Escape,
// or another double-click, goes back to the whole network. Names are placed by composables/useNetworkLabels.ts so none overlaps another
// (widths measured with the loaded font; the built page uses an estimate until then):
// at the whole view the most connected people, in a group every member who has room.
// Above it, a button for each observatory, the Hub and each CZNet cluster highlights the people who belong to it (Abner Bogan's suggestion
// on CUAHSI/CUAHSI3-website#98, taken up by Jordan on 1 December 2026); several can be on at once, and the lines among the highlighted
// people are drawn strong, so collaboration across clusters shows. Who belongs where is worked out by scripts/cz_network.mjs (`sites`).
import layout from '~/assets/cz_network_layout.json'

type Node = { id: string; name: string; role: string; x: number; y: number; group: number | null; named: boolean; strength: number; sites: string[] }
type Group = { sites: string[]; share: number; size: number; viewBox: number[] }
const nodes = layout.nodes as Node[]
const groups = layout.groups as Group[]
const edges = layout.edges as [number, number, number][]
const FULL: [number, number, number, number] = [0, 0, layout.width, layout.height]

const groupName = (g: Group) => g.sites.length ? g.sites.map(s => CZ_SITE_NAMES[s] ?? s).join(' and ') : 'A group'
const nf = (n: number) => n.toLocaleString('en-US')

// Lines in a few paths rather than 4,000 elements: inside a group or between groups, by weight (shared products: 1, 2, 3 or more).
const paths = (() => {
  const buckets = new Map<string, string[]>()
  for (const [a, b, w] of edges) {
    const inside = nodes[a].group !== null && nodes[a].group === nodes[b].group
    const key = `${inside ? 'in' : 'out'}-${Math.min(w, 3)}`
    ;(buckets.get(key) ?? buckets.set(key, []).get(key)!).push(`M${nodes[a].x} ${nodes[a].y}L${nodes[b].x} ${nodes[b].y}`)
  }
  return [...buckets].map(([key, d]) => ({ key, inside: key.startsWith('in'), width: Number(key.slice(-1)), d: d.join('') }))
})()

// The highlight buttons: observatories, then the Hub and the clusters, in the order of CZ_SITE_NAMES, with how many people each covers.
const siteButtons = Object.keys(CZ_SITE_NAMES).filter(s => s !== 'national')
  .map(s => ({ site: s, name: CZ_SITE_NAMES[s], count: nodes.filter(n => n.sites.includes(s)).length })).filter(b => b.count > 0)
const selected = ref<string[]>([])
const toggle = (s: string) => { selected.value = selected.value.includes(s) ? selected.value.filter(x => x !== s) : [...selected.value, s] }
const isOn = (n: Node) => !selected.value.length || n.sites.some(s => selected.value.includes(s))
// the lines among the highlighted people, drawn strong over the rest
const highlight = computed(() => {
  if (!selected.value.length) return { d: '', count: 0 }
  const on = nodes.map(isOn), parts: string[] = []
  for (const [a, b] of edges) if (on[a] && on[b]) parts.push(`M${nodes[a].x} ${nodes[a].y}L${nodes[b].x} ${nodes[b].y}`)
  return { d: parts.join(''), count: parts.length }
})

// The view, as an SVG viewBox. `current` is the group shown, or null for the whole network.
const view = ref<[number, number, number, number]>([...FULL])
const current = ref<number | null>(null)
const pixelWidth = ref(1120)   // the drawing's width on screen; 1120 until measured, which is also what the built page is laid out for
const unit = computed(() => view.value[2] / pixelWidth.value)   // SVG units per screen pixel
// dots shrink with the drawing on a narrow screen (half size on a phone), so the groups still read
const dotScale = computed(() => Math.min(1, Math.max(0.5, pixelWidth.value / 1120)))
const dotRadius = (n: Node) => (n.role === 'co-author' ? 3 : 5) * dotScale.value * unit.value
// Chart colours: deep for PIs, water for co-PIs and the old site clay for co-authors (kept: the Open Water palette has no
// warm colour to set a third role apart); links to people outside the group are a light blue, #7FC0EE, also from the old look.
const colour = (n: Node) => (n.role === 'pi' ? '#12303F' : n.role === 'co-pi' ? '#1F6FB2' : '#C0603C')

const animating = ref(false)
// Names' widths: estimated from their length until the font has loaded in the browser, then measured with it (12 px, weight 600).
const measureText = ref<((text: string) => number) | null>(null)
const labels = computed(() => {
  if (animating.value) return []
  const g = current.value
  // with a highlight on, the most connected highlighted people are named at the whole view, and only highlighted members in a group
  const all = nodes.map((n, i) => [n, i] as const)
  const pool = g === null
    ? (selected.value.length ? all.filter(([n]) => isOn(n)).sort((a, b) => b[0].strength - a[0].strength).slice(0, 30) : all.filter(([n]) => n.named))
    : all.filter(([n]) => n.group === g && isOn(n))
  const wants = pool.sort((a, b) => b[0].strength - a[0].strength)
    .map(([n, i]) => ({ i, text: n.name }))
  const u = unit.value, m = measureText.value
  return placeLabels(wants, nodes.map(n => ({ x: n.x, y: n.y, r: dotRadius(n) })), 12 * u, view.value, m ? (t => m(t) * u) : undefined, 1.5 * u)
})

// What the caption announces (aria-live): where the view is, and what is highlighted, counted across the whole network. The keyboard
// help is a separate, silent line, so it is not read out again on every change.
const caption = computed(() => {
  const where = current.value === null
    ? `The whole network: ${nf(nodes.length)} people and ${nf(edges.length)} co-authorship lines.`
    : `Zoomed to ${groupName(groups[current.value])}: ${groups[current.value].size} people.`
  if (!selected.value.length) return where
  const names = siteButtons.filter(b => selected.value.includes(b.site)).map(b => b.name)
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]
  return `${where} Highlighted across the whole network: ${list}, ${nf(nodes.filter(isOn).length)} people with ${nf(highlight.value.count)} lines among them.`
})

let frame = 0
let finish: ReturnType<typeof setTimeout> | undefined
function goTo(target: [number, number, number, number], g: number | null) {
  current.value = g
  const from = [...view.value]
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { view.value = target; return }
  cancelAnimationFrame(frame)
  clearTimeout(finish)
  const t0 = performance.now(), ms = 450
  animating.value = true
  const done = () => { cancelAnimationFrame(frame); view.value = target; animating.value = false }
  const tick = (t: number) => {
    const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
    view.value = from.map((v, i) => v + (target[i] - v) * e) as [number, number, number, number]
    if (k < 1) frame = requestAnimationFrame(tick)
    else { clearTimeout(finish); animating.value = false }
  }
  frame = requestAnimationFrame(tick)
  finish = setTimeout(done, ms + 150)   // a page in a background tab gets no animation frames: end the move anyway, so the names appear
}
const zoomTo = (g: number) => goTo(groups[g].viewBox as [number, number, number, number], g)
const zoomOut = () => goTo([...FULL], null)

const svg = ref<SVGSVGElement | null>(null)
// A double-tap on a touch screen is caught here: some phone browsers (Safari on iOS) do not send it to the page as a double-click.
let lastTap = { t: 0, x: 0, y: 0 }, tapHandled = 0
function onPointerUp(ev: PointerEvent) {
  if (ev.pointerType !== 'touch') return
  const now = ev.timeStamp
  if (now - lastTap.t < 350 && Math.hypot(ev.clientX - lastTap.x, ev.clientY - lastTap.y) < 30) {
    lastTap = { t: 0, x: 0, y: 0 }; tapHandled = now; onDoubleClick(ev)
  } else lastTap = { t: now, x: ev.clientX, y: ev.clientY }
}
function onDblClick(ev: MouseEvent) { if (ev.timeStamp - tapHandled > 500) onDoubleClick(ev) }   // not twice for one double-tap
function onDoubleClick(ev: MouseEvent | PointerEvent) {
  if (current.value !== null) return zoomOut()
  const ctm = svg.value?.getScreenCTM()
  if (!ctm) return
  const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(ctm.inverse())
  // the group whose people are nearest the point: the closest member decides
  let best = -1, bestD = Infinity
  nodes.forEach(n => { if (n.group !== null) { const d = Math.hypot(n.x - p.x, n.y - p.y); if (d < bestD) { bestD = d; best = n.group } } })
  if (best >= 0) zoomTo(best)
}
function onKey(ev: KeyboardEvent) {
  if (ev.altKey || ev.metaKey || ev.ctrlKey) return   // Alt+arrow is the browser's back and forward
  if (ev.key === 'Escape' && current.value !== null) { zoomOut(); ev.preventDefault() }
  else if (ev.key === 'Enter' && current.value === null) { zoomTo(0); ev.preventDefault() }
  else if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { zoomTo(current.value === null ? 0 : (current.value + 1) % groups.length); ev.preventDefault() }
  else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { zoomTo(current.value === null ? groups.length - 1 : (current.value - 1 + groups.length) % groups.length); ev.preventDefault() }
}

let resize: ResizeObserver | null = null
onMounted(() => {
  const measure = () => { if (svg.value) pixelWidth.value = svg.value.getBoundingClientRect().width || 1120 }
  measure()
  resize = new ResizeObserver(measure)
  const ctx = document.createElement('canvas').getContext('2d')
  // DM Sans has an optical-size axis: the labels pin it at 12 (the class on <text> below), the size measured here, so a
  // label's drawn width matches this measure at every zoom (unpinned, it drifted up to 9% on a phone). load() asks for the
  // face itself; fonts.ready alone only waits for loads already under way.
  if (ctx) document.fonts.load('600 12px "DM Sans"').catch(() => {}).then(() => { ctx.font = '600 12px "DM Sans", sans-serif'; measureText.value = (t: string) => ctx.measureText(t).width })
  if (svg.value) resize.observe(svg.value)
})
onBeforeUnmount(() => { resize?.disconnect(); cancelAnimationFrame(frame); clearTimeout(finish) })
</script>

<template>
  <figure class="m-0">
    <div class="mb-[14px]" role="group" aria-label="Highlight the people of an observatory or cluster">
      <p class="text-[14px] leading-[1.55] text-steel m-[0_0_8px]">Highlight the people of an observatory or cluster (choose several to see how they worked together):</p>
      <ul class="list-none p-0 m-0 flex flex-wrap gap-[6px]">
        <li v-for="b in siteButtons" :key="b.site">
          <button type="button" :aria-pressed="selected.includes(b.site)" :aria-label="`${b.name}, ${b.count} people`" @click="toggle(b.site)"
            :class="selected.includes(b.site) ? 'bg-deep text-white' : 'bg-white text-deep'"
            class="text-[13px] leading-[normal] rounded-[999px] p-[5px_12px] border-0 cursor-pointer">{{ b.name }} <span class="opacity-70">{{ b.count }}</span></button>
        </li>
        <li>
          <!-- always present, and marked unavailable (aria-disabled, not disabled) when nothing is highlighted: a disabled button loses
               keyboard focus, so pressing it would drop the reader's place -->
          <button type="button" :aria-disabled="!selected.length" @click="selected = []"
            :class="selected.length ? 'cursor-pointer' : 'opacity-40 cursor-default'"
            class="text-[13px] leading-[normal] rounded-[999px] p-[5px_12px] border border-steel bg-white text-deep">Show everyone</button>
        </li>
      </ul>
    </div>
    <div tabindex="0" role="application" aria-roledescription="network diagram"
      :aria-label="`Co-authorship network of ${nodes.length} Critical Zone researchers. Press Enter to zoom to a group, the arrow keys to move between groups, Escape to return.`"
      class="rounded-[10px] border border-[rgba(15,33,43,.1)] bg-white overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-water"
      @keydown="onKey">
      <svg ref="svg" :viewBox="view.join(' ')" class="block w-full h-auto select-none touch-manipulation" aria-hidden="true"
        @dblclick="onDblClick" @pointerup="onPointerUp">
        <rect :x="view[0]" :y="view[1]" :width="view[2]" :height="view[3]" fill="#fff" />
        <path v-for="p in paths" :key="p.key" :d="p.d" fill="none" vector-effect="non-scaling-stroke"
          :stroke="p.inside ? '#1F6FB2' : '#7FC0EE'" :stroke-opacity="(p.inside ? 0.28 : 0.08) * (selected.length ? 0.35 : 1)" :stroke-width="0.5 + 0.6 * p.width" />
        <path v-if="highlight.d" :d="highlight.d" fill="none" vector-effect="non-scaling-stroke" stroke="#1F6FB2" stroke-opacity="0.45" stroke-width="1.1" />
        <circle v-for="n in nodes" :key="n.id" :cx="n.x" :cy="n.y" :r="dotRadius(n)" :fill="colour(n)"
          :fill-opacity="(current === null || n.group === current ? 1 : 0.35) * (isOn(n) ? 1 : 0.15)" />
        <text v-for="l in labels" :key="`${current}-${l.i}`" :x="l.x" :y="l.y" :text-anchor="l.anchor" :font-size="12 * unit"
          font-family="DM Sans, sans-serif" font-weight="600" fill="#12303F" :stroke="'#fff'" :stroke-width="3 * unit"
          paint-order="stroke" class="[font-variation-settings:'opsz'_12]">{{ l.text }}</text>
      </svg>
    </div>
    <figcaption class="mt-[12px] text-[14px] leading-[1.55] text-steel max-w-[720px]">
      <span aria-live="polite">{{ caption }}</span>
      <span v-if="current !== null" class="block">Escape returns to the whole network; the arrow keys move to the next group.</span>
      <span class="block mt-[6px]">
        <span class="inline-block w-[10px] h-[10px] rounded-full bg-[#12303F] align-middle mr-[4px]"></span>PI
        <span class="inline-block w-[10px] h-[10px] rounded-full bg-[#1F6FB2] align-middle ml-[12px] mr-[4px]"></span>co-PI
        <span class="inline-block w-[8px] h-[8px] rounded-full bg-[#C0603C] align-middle ml-[12px] mr-[4px]"></span>co-author
      </span>
    </figcaption>
  </figure>
</template>
