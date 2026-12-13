<script setup lang="ts">
// Policies, reports and the record, from content/documents/documents.json (an array; Nuxt Content wraps a bare array
// in `.body`, so it is unwrapped here: CLAUDE.md footgun 7). A document is either a PDF hosted here (`file`) or
// hosted elsewhere (`url`, for example a HydroShare resource, with a `citation`). Documents with the same `series`
// are shown together as year links; a section is drawn only when it has documents.
useHead({
  title: 'Documents & policies',
  meta: [{ name: 'description', content: 'CUAHSI policies, annual reports, strategic plans, meeting minutes and historical papers.' }]
})

type Doc = { title: string; kind: string; series?: string; year?: number; date?: string; file?: string; url?: string; citation?: string; note?: string }
const { data } = await useAsyncData('documents-json', () =>
  queryContent('documents').where({ _extension: 'json' }).findOne().catch(() => null)
)
const docs = computed<Doc[]>(() => (Array.isArray(data.value?.body) ? data.value.body : []) as Doc[])
const href = (d: Doc) => d.file ?? d.url ?? '#'
const external = (d: Doc) => Boolean(d.url)
const byKind = (k: string) => docs.value.filter(d => d.kind === k)

// reports and plans: one card per series (newest year first); a document with no series is its own card
const reportCards = computed(() => {
  const cards: { title: string; items: Doc[] }[] = []
  for (const d of [...byKind('report'), ...byKind('plan')].sort((a, b) => (b.year ?? 0) - (a.year ?? 0))) {
    const title = d.series ?? d.title
    const card = cards.find(c => c.title === title)
    if (card) card.items.push(d); else cards.push({ title, items: [d] })
  }
  return cards
})
// meeting minutes: by year, newest first, each meeting by date
const minutesByYear = computed(() => {
  const map = new Map<number, Doc[]>()
  for (const d of byKind('minutes')) map.set(d.year ?? 0, [...(map.get(d.year ?? 0) ?? []), d])
  return [...map.keys()].sort((a, b) => b - a).map(y => ({ year: y, items: (map.get(y) ?? []).sort((a, b) => (a.date ?? a.title).localeCompare(b.date ?? b.title)) }))
})
const sections = computed(() => [
  { id: 'policies', label: 'Policies', show: byKind('policy').length > 0 },
  { id: 'reports', label: 'Reports and plans', show: reportCards.value.length > 0 },
  { id: 'governance', label: 'Governance', show: byKind('governance').length > 0 || minutesByYear.value.length > 0 },
  { id: 'history', label: 'Historical papers', show: byKind('historical').length > 0 },
].filter(s => s.show))
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'About', to: '/about' }, { label: 'Documents & policies' }]">
      <template #title>Our policies, reports and record.</template>
      <template #lead>The documents that say how CUAHSI works and what it has done, in one place.</template>
      <div v-if="sections.length" class="flex gap-[8px] flex-wrap">
        <a v-for="s in sections" :key="s.id" :href="'#' + s.id" class="bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">{{ s.label }}</a>
      </div>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <p v-if="!docs.length" class="text-[17px] leading-[1.55] text-steel max-w-[36em]">The documents are being added and will appear here soon.</p>

      <section v-if="byKind('policy').length" id="policies" class="mb-[64px] scroll-mt-[120px]">
        <h2 class="m-[0_0_20px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Policies</h2>
        <div class="grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
          <div v-for="d in byKind('policy')" :key="d.title" class="bg-white rounded-[22px] p-[22px]">
            <p class="m-0 font-medium text-[17px] leading-[1.25]">{{ d.title }}</p>
            <p v-if="d.note" class="m-[6px_0_0] text-[15px] leading-[1.45] text-steel">{{ d.note }}</p>
            <a :href="href(d)" target="_blank" rel="noopener" class="inline-block mt-[12px] text-[15px] font-medium text-water">{{ external(d) ? 'Open ↗' : 'Download PDF ↗' }}</a>
          </div>
        </div>
      </section>

      <section v-if="reportCards.length" id="reports" class="mb-[64px] scroll-mt-[120px]">
        <h2 class="m-[0_0_20px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Reports and plans</h2>
        <div class="grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
          <div v-for="c in reportCards" :key="c.title" class="bg-white rounded-[22px] p-[22px]">
            <p class="m-[0_0_14px] font-medium text-[17px] leading-[1.25]">{{ c.title }}</p>
            <div class="flex gap-[6px] flex-wrap">
              <a v-for="d in c.items" :key="d.title" :href="href(d)" target="_blank" rel="noopener" :title="d.title" :aria-label="d.title + (external(d) ? ' (opens another site)' : ' (PDF)')"
                class="bg-ground rounded-full px-[12px] py-[5px] text-[14px] font-medium hover:bg-pool [font-variant-numeric:tabular-nums]">{{ c.items.length > 1 ? d.year : 'Open' }}{{ external(d) ? ' ↗' : '' }}</a>
            </div>
            <details v-if="c.items.some(d => d.citation)" class="mt-[14px]">
              <summary class="text-[14px] font-medium text-steel cursor-pointer">How to cite</summary>
              <p v-for="d in c.items.filter(x => x.citation)" :key="d.title" class="m-[8px_0_0] text-[14px] leading-[1.5] text-steel">{{ d.citation }}</p>
            </details>
          </div>
        </div>
      </section>

      <section v-if="byKind('governance').length || minutesByYear.length" id="governance" class="mb-[64px] scroll-mt-[120px]">
        <h2 class="m-[0_0_20px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Governance</h2>
        <div v-if="byKind('governance').length" class="grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,1fr)] mb-[28px]">
          <div v-for="d in byKind('governance')" :key="d.title" class="bg-white rounded-[22px] p-[22px]">
            <p class="m-0 font-medium text-[17px] leading-[1.25]">{{ d.title }}</p>
            <p v-if="d.note" class="m-[6px_0_0] text-[15px] leading-[1.45] text-steel">{{ d.note }}</p>
            <a :href="href(d)" target="_blank" rel="noopener" class="inline-block mt-[12px] text-[15px] font-medium text-water">{{ external(d) ? 'Open ↗' : 'Download PDF ↗' }}</a>
          </div>
        </div>
        <div v-if="minutesByYear.length">
          <h3 class="m-[0_0_12px] font-medium text-[20px] leading-[1.25]">Meeting minutes</h3>
          <div class="bg-white rounded-[22px] divide-y divide-ground overflow-hidden">
            <div v-for="y in minutesByYear" :key="y.year" class="grid grid-cols-[1fr] gap-[8px] p-[16px_22px] sm:grid-cols-[80px_minmax(0,1fr)] sm:gap-[16px] items-baseline">
              <p class="m-0 font-semibold text-[15px] text-steel [font-variant-numeric:tabular-nums]">{{ y.year }}</p>
              <div class="flex gap-x-[18px] gap-y-[6px] flex-wrap">
                <a v-for="d in y.items" :key="d.title" :href="href(d)" target="_blank" rel="noopener" class="text-[15px] font-medium leading-[1.4] text-water">{{ d.title }}</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section v-if="byKind('historical').length" id="history" class="scroll-mt-[120px]">
        <h2 class="m-[0_0_20px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Historical papers</h2>
        <ul class="list-none p-0 m-0 bg-white rounded-[22px] divide-y divide-ground overflow-hidden">
          <li v-for="d in byKind('historical')" :key="d.title" class="p-[16px_22px]">
            <a :href="href(d)" target="_blank" rel="noopener" class="text-[16px] font-medium leading-[1.4] hover:text-water">{{ d.title }} <span class="text-water">{{ external(d) ? '↗' : '' }}</span></a>
            <p class="m-[4px_0_0] text-[14px] text-steel">{{ d.year }}</p>
            <p v-if="d.citation" class="m-[6px_0_0] text-[14px] leading-[1.5] text-steel">{{ d.citation }}</p>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
