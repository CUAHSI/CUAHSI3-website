<script setup lang="ts">
useHead({
  title: 'Impact · About',
  meta: [{ name: 'description', content: 'What the CUAHSI community is building, measuring, and discovering.' }]
})

const { useCategoryColor } = await import('~/composables/useCategoryColor')

const { data: allHighlights } = await useAsyncData('highlights', () =>
  queryContent('research').where({ published: true }).sort({ date: -1 }).find()
)

const catDefs = [
  { key: 'all',                label: 'All',                color: '#15212B' },
  { key: 'research',           label: 'Research',           color: 'oklch(0.55 0.13 245)' },
  { key: 'cyberinfrastructure',label: 'Cyberinfrastructure',color: 'oklch(0.53 0.12 200)' },
  { key: 'data-infrastructure',label: 'Data infrastructure',color: 'oklch(0.52 0.13 290)' },
  { key: 'training',           label: 'Training & programs', color: 'oklch(0.54 0.12 150)' },
  { key: 'community',          label: 'Community',           color: 'oklch(0.56 0.13 55)' },
]

const selectedCat  = ref('all')
const selectedYear = ref('all')

const years = computed(() => {
  const ys = [...new Set((allHighlights.value ?? []).map(h => String(h.year)))]
  return ys.sort((a, b) => Number(b) - Number(a))
})

const filtered = computed(() => {
  let items = allHighlights.value ?? []
  if (selectedCat.value !== 'all')  items = items.filter(h => h.category === selectedCat.value)
  if (selectedYear.value !== 'all') items = items.filter(h => String(h.year) === selectedYear.value)
  return items
})

function colorOf(key: string) { return (catDefs.find(c => c.key === key) || catDefs[0]).color }
function fmtDate(d: string) { return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) }

</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'About', to: '/about' }, { label: 'Impact' }]">
      <template #title>What the community is building, measuring, and discovering.</template>
      <template #lead>Selected outcomes from CUAHSI programs — spanning research advances, infrastructure development, training impact, and community engagement.</template>
    </OwTitle>

    <StatsBand tiles />

    <!-- Filter bar -->
    <div class="mx-auto site-container max-w-site pt-[48px]">
      <div class="flex gap-6 flex-wrap items-start justify-between">
        <div class="flex gap-[6px] flex-wrap">
          <FilterChip v-for="c in catDefs" :key="c.key" variant="category" :color="c.color"
            :active="selectedCat === c.key"
            @click="selectedCat = c.key">
            {{ c.label }}
          </FilterChip>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-[14px] font-semibold text-steel">Year</span>
          <FilterChip variant="year" :active="selectedYear === 'all'" @click="selectedYear = 'all'">All</FilterChip>
          <FilterChip v-for="y in years" :key="y" variant="year" :active="selectedYear === y" @click="selectedYear = y">{{ y }}</FilterChip>
        </div>
      </div>
      <p class="text-[14px] text-steel mt-4 mb-6">Showing {{ filtered.length }} of {{ allHighlights?.length ?? 0 }} highlights</p>
    </div>

    <!-- Card grid -->
    <div class="mx-auto site-container max-w-site grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
      <NuxtLink v-for="h in filtered" :key="h.slug" :to="`/about/impact/${h.slug}`"
        class="group bg-white rounded-[22px] overflow-hidden flex flex-col">
        <div class="relative h-[200px] bg-[repeating-linear-gradient(135deg,#e7eef3_0_14px,#dfe8ee_14px_28px)]" :class="h.image ? (h.image.fit === 'contain' ? 'overflow-hidden !bg-none bg-white' : 'overflow-hidden') : ''">
          <StoryImage v-if="h.image" :image="h.image" decorative />
          <span class="absolute left-[12px] top-[12px] bg-white rounded-full px-[10px] py-[4px] text-[13px] font-semibold inline-flex items-center gap-[6px]">
            <span class="w-[8px] h-[8px] rounded-full" :style="`background:${colorOf(h.category)}`"></span>{{ useCategoryColor(h.category).label }}
          </span>
        </div>
        <div class="flex flex-col flex-1 p-[20px_22px_22px]">
          <p class="m-0 text-[14px] text-steel">{{ fmtDate(h.date) }}</p>
          <h2 class="m-[8px_0_10px] font-medium text-[20px] leading-[1.25] tracking-[-.01em] flex-1 group-hover:text-water">{{ h.title }}</h2>
          <p class="m-[0_0_14px] line-clamp-3 text-[15px] leading-[1.5] text-steel">{{ h.excerpt }}</p>
          <span class="text-[15px] font-medium text-water">Read highlight →</span>
        </div>
      </NuxtLink>
      <p v-if="!filtered.length" class="text-steel col-span-3 py-8 text-center text-[15px]">No highlights match this filter.</p>
    </div>
  </div>
</template>

<style>
.card-lift { transition: transform .18s ease, box-shadow .18s ease; }
.card-lift:hover { transform: translateY(-4px); box-shadow: 0 18px 40px -22px rgba(15,46,68,.35); }
.arrow-row:hover .arr { transform: translateX(5px); }
.arr { transition: transform .18s ease; display: inline-block; }
.line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.line-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
</style>
