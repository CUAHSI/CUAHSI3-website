<script setup lang="ts">
useHead({ title: 'Cyberseminars' })
const { data: seminars } = await useAsyncData('cyberseminars', () =>
  queryContent('cyberseminars').where({ published: true }).sort({ date: -1 }).find()
)
const series = computed(() => [...new Set((seminars.value ?? []).map(s => s.series).filter(Boolean))])
const tags   = computed(() => [...new Set((seminars.value ?? []).flatMap(s => s.tags ?? []))])

const selectedSeries = ref('all')
const selectedTag    = ref('all')
const expanded       = ref<string|null>(null)

const filtered = computed(() => {
  let items = seminars.value ?? []
  if (selectedSeries.value !== 'all') items = items.filter(s => s.series === selectedSeries.value)
  if (selectedTag.value   !== 'all') items = items.filter(s => s.tags?.includes(selectedTag.value))
  return items
})

function toggle(slug: string) { expanded.value = expanded.value === slug ? null : slug }

// Changing a filter closes the open card. Otherwise a card hidden by the filter stays 'expanded', and when the filter is
// cleared it comes back open and its video starts playing on its own.
watch([selectedSeries, selectedTag], () => { expanded.value = null })
</script>
<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Learn & Train', to: '/learn-train' }, { label: 'Cyberseminars' }]">
      <template #title>350+ free recordings on water science.</template>
      <template #lead>Virtual presentations, panels, and demos from leading water scientists — all free, all archived, many with full transcripts.</template>
    </OwTitle>

    <!-- Filters -->
    <div class="mx-auto site-container max-w-site">
      <div class="flex gap-6 flex-wrap">
        <div>
          <p class="m-[0_0_8px] text-[14px] font-semibold text-steel">Series</p>
          <div class="flex gap-[6px] flex-wrap">
            <FilterChip variant="navy" :active="selectedSeries==='all'" @click="selectedSeries='all'">All</FilterChip>
            <FilterChip v-for="s in series" :key="s" variant="navy" :active="selectedSeries===s" @click="selectedSeries=s">{{ s }}</FilterChip>
          </div>
        </div>
      </div>
    </div>

    <!-- Grid -->
    <div class="mx-auto site-container max-w-site pt-[24px] grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
      <CyberseminarCard v-for="s in filtered" :key="s.slug" :seminar="s" :expanded="expanded === s.slug" @toggle="toggle(s.slug)" />
    </div>
  </div>
</template>
