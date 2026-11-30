<script setup lang="ts">
// The Critical Zone people network (epic CUAHSI/CUAHSI3-website#62, ticket T20, CUAHSI/CUAHSI3-website#98). The layout is computed once by
// scripts/cz_network.mjs from content/critical-zone/people.json and kept in assets/cz_network_layout.json; this draws it as an inline SVG,
// so the full view and its names are in the built page without JavaScript. With JavaScript the view can zoom to a group the network
// itself forms: double-click it (double-tap on a phone), or focus the diagram and press Enter; the arrow keys move between groups; Escape,
// or another double-click, goes back to the whole network. Names are placed by composables/useNetworkLabels.ts so none overlaps another
// (widths measured with the loaded font; the built page uses an estimate until then):
// at the whole view the most connected people, in a group every member who has room.
import layout from '~/assets/cz_network_layout.json'

type Node = { id: string; name: string; role: string; x: number; y: number; group: number | null; named: boolean; strength: number }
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

// The view, as an SVG viewBox. `current` is the group shown, or null for the whole network.
const view = ref<[number, number, number, number]>([...FULL])
const current = ref<number | null>(null)
const pixelWidth = ref(1120)   // the drawing's width on screen; 1120 until measured, which is also what the built page is laid out for
const unit = computed(() => view.value[2] / pixelWidth.value)   // SVG units per screen pixel
// dots shrink with the drawing on a narrow screen (half size on a phone), so the groups still read
const dotScale = computed(() => Math.min(1, Math.max(0.5, pixelWidth.value / 1120)))
const dotRadius = (n: Node) => (n.role === 'co-author' ? 3 : 5) * dotScale.value * unit.value
const colour = (n: Node) => (n.role === 'pi' ? '#0F2E44' : n.role === 'co-pi' ? '#1F6FB2' : '#C0603C')

const animating = ref(false)
// Names' widths: estimated from their length until the font has loaded in the browser, then measured with it (12 px, weight 600).
const measureText = ref<((text: string) => number) | null>(null)
const labels = computed(() => {
  if (animating.value) return []
  const g = current.value
  const wants = (g === null ? nodes.map((n, i) => [n, i] as const).filter(([n]) => n.named) : nodes.map((n, i) => [n, i] as const).filter(([n]) => n.group === g))
    .sort((a, b) => b[0].strength - a[0].strength)
    .map(([n, i]) => ({ i, text: n.name }))
  const u = unit.value, m = measureText.value
  return placeLabels(wants, nodes.map(n => ({ x: n.x, y: n.y, r: dotRadius(n) })), 12 * u, view.value, m ? (t => m(t) * u) : undefined, 1.5 * u)
})

const caption = computed(() => current.value === null
  ? `The whole network: ${nf(nodes.length)} people and ${nf(edges.length)} co-authorship lines.`
  : `${groupName(groups[current.value])}: ${groups[current.value].size} people. Escape returns to the whole network; the arrow keys move to the next group.`)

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
  if (ctx) document.fonts.ready.then(() => { ctx.font = '600 12px "Hanken Grotesk", sans-serif'; measureText.value = (t: string) => ctx.measureText(t).width })
  if (svg.value) resize.observe(svg.value)
})
onBeforeUnmount(() => { resize?.disconnect(); cancelAnimationFrame(frame); clearTimeout(finish) })
</script>

<template>
  <figure class="m-0">
    <div tabindex="0" role="application" aria-roledescription="network diagram"
      :aria-label="`Co-authorship network of ${nodes.length} Critical Zone researchers. Press Enter to zoom to a group, the arrow keys to move between groups, Escape to return.`"
      class="rounded-[10px] border border-[rgba(15,33,43,.1)] bg-white overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-water"
      @keydown="onKey">
      <svg ref="svg" :viewBox="view.join(' ')" class="block w-full h-auto select-none touch-manipulation" aria-hidden="true"
        @dblclick="onDblClick" @pointerup="onPointerUp">
        <rect :x="view[0]" :y="view[1]" :width="view[2]" :height="view[3]" fill="#fff" />
        <path v-for="p in paths" :key="p.key" :d="p.d" fill="none" vector-effect="non-scaling-stroke"
          :stroke="p.inside ? '#1F6FB2' : '#7FC0EE'" :stroke-opacity="p.inside ? 0.28 : 0.08" :stroke-width="0.5 + 0.6 * p.width" />
        <circle v-for="n in nodes" :key="n.id" :cx="n.x" :cy="n.y" :r="dotRadius(n)" :fill="colour(n)"
          :fill-opacity="current === null || n.group === current ? 1 : 0.35" />
        <text v-for="l in labels" :key="`${current}-${l.i}`" :x="l.x" :y="l.y" :text-anchor="l.anchor" :font-size="12 * unit"
          font-family="Hanken Grotesk, sans-serif" font-weight="600" fill="#15212B" :stroke="'#fff'" :stroke-width="3 * unit"
          paint-order="stroke">{{ l.text }}</text>
      </svg>
    </div>
    <figcaption class="mt-[12px] font-['Hanken_Grotesk'] text-[14px] leading-[1.55] text-muted max-w-[720px]">
      <span aria-live="polite">{{ caption }}</span>
      <span class="block mt-[6px]">
        <span class="inline-block w-[10px] h-[10px] rounded-full bg-[#0F2E44] align-middle mr-[4px]"></span>PI
        <span class="inline-block w-[10px] h-[10px] rounded-full bg-[#1F6FB2] align-middle ml-[12px] mr-[4px]"></span>co-PI
        <span class="inline-block w-[8px] h-[8px] rounded-full bg-[#C0603C] align-middle ml-[12px] mr-[4px]"></span>co-author
      </span>
    </figcaption>
  </figure>
</template>
