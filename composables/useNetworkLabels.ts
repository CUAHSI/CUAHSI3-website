// Name placement for the Critical Zone network diagram (components/CzNetwork.vue; epic ticket T20, CUAHSI/CUAHSI3-website#98).
// Each name tries eight places around its dot (right, left, above, below, then the four corners) and takes the first one that overlaps no
// name already placed and stays inside the view, preferring a place that also covers no other dot; names carry a white outline, so one
// that must cross a dot still reads. Names are placed in the order given (the most connected first); a name with no place free of other
// names is left out rather than drawn over one (Jordan, 30 November 2026: "address the issue of overlapping names").
// Sizes are in the SVG's own units: the caller turns pixels into units for the current zoom and screen width. `width` gives a name's width
// in those units: measured from the loaded font in the browser, estimated from its length when the page is built. Each name's box includes
// its white outline (`halo`). Only people whose dot is in view are named.

export type LabelNode = { x: number; y: number; r: number }
export type LabelWant = { i: number; text: string }
export type PlacedLabel = { i: number; text: string; x: number; y: number; anchor: 'start' | 'middle' | 'end' }

type Box = { x0: number; y0: number; x1: number; y1: number }
const hits = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1
const hitsDot = (b: Box, n: LabelNode) => {
  const cx = Math.max(b.x0, Math.min(n.x, b.x1)), cy = Math.max(b.y0, Math.min(n.y, b.y1))
  return (n.x - cx) ** 2 + (n.y - cy) ** 2 < n.r * n.r
}

export function placeLabels(
  wants: LabelWant[], nodes: LabelNode[], fontSize: number, view: [number, number, number, number],
  width: (text: string) => number = text => text.length * fontSize * 0.6, halo = 0,
): PlacedLabel[] {
  const [vx, vy, vw, vh] = view
  const inView = (b: Box) => b.x0 >= vx && b.y0 >= vy && b.x1 <= vx + vw && b.y1 <= vy + vh
  const visible = nodes.map((n, i) => [n, i] as const).filter(([n]) => n.x >= vx && n.x <= vx + vw && n.y >= vy && n.y <= vy + vh)
  const placed: Box[] = []
  const out: PlacedLabel[] = []
  const h = fontSize * 1.15, gap = fontSize * 0.3
  const shown = new Set(visible.map(([, i]) => i))
  for (const want of wants) {
    if (!shown.has(want.i)) continue
    const n = nodes[want.i]
    const w = width(want.text)
    const d = n.r + gap + halo
    const tries: [number, number, PlacedLabel['anchor']][] = [
      [n.x + d, n.y, 'start'], [n.x - d, n.y, 'end'], [n.x, n.y - d - h / 2, 'middle'], [n.x, n.y + d + h / 2, 'middle'],
      [n.x + d * 0.7, n.y - d * 0.7 - h / 2, 'start'], [n.x - d * 0.7, n.y - d * 0.7 - h / 2, 'end'],
      [n.x + d * 0.7, n.y + d * 0.7 + h / 2, 'start'], [n.x - d * 0.7, n.y + d * 0.7 + h / 2, 'end'],
    ]
    const boxOf = ([x, y, anchor]: (typeof tries)[number]) => { const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2; return { x0: x0 - halo, y0: y - h / 2 - halo, x1: x0 + w + halo, y1: y + h / 2 + halo } }
    const m = fontSize * 0.2   // a margin, so two names never touch
    const free = tries.filter(t => { const b = boxOf(t); const wide = { x0: b.x0 - m, y0: b.y0 - m, x1: b.x1 + m, y1: b.y1 + m }; return inView(b) && !placed.some(p => hits(p, wide)) })
    const pick = free.find(t => !visible.some(([m, j]) => j !== want.i && hitsDot(boxOf(t), m))) ?? free[0]   // (x, y): the text's anchor on its middle line
    if (!pick) continue
    placed.push(boxOf(pick))
    out.push({ i: want.i, text: want.text, x: pick[0], y: pick[1] + fontSize * 0.35, anchor: pick[2] })   // y moved to the baseline
  }
  return out
}
