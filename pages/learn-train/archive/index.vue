<script setup lang="ts">
useHead({
  title: 'Training & Workshop Archive',
  meta: [{ name: 'description', content: 'A comprehensive record of CUAHSI workshops and training sessions — past and upcoming.' }]
})

const { data: allEvents } = await useAsyncData('archive-events', () =>
  queryContent('events').where({ published: true }).sort({ start: -1 }).find()
)

// Scope to genuinely training/workshop-type events — distinct from Community's
// full events list, which also includes deadlines, conferences, and award nominations.
const workshops = computed(() =>
  (allEvents.value ?? []).filter(e => ['workshop', 'field'].includes(e.type))
)

// The time the page works from: the build's time on the server and for the first browser render (so the two match),
// then the real time once the page is open (CLAUDE.md footgun 13; same pattern as pages/community/events/index.vue).
const renderedAt = useState('archive-rendered-at', () => Date.now())
onMounted(() => { renderedAt.value = Date.now() })
const now = computed(() => new Date(renderedAt.value))

// upcoming until a workshop has ended (eventEnd), so one under way is not filed under past years
const upcoming = computed(() => workshops.value.filter(e => eventEnd(e.start, e.end) >= now.value))
const past = computed(() => workshops.value.filter(e => eventEnd(e.start, e.end) < now.value))

// Group past workshops by year for easier scanning
const pastByYear = computed(() => {
  const map: Record<string, any[]> = {}
  for (const e of past.value) {
    const y = eventDay(e.start).getUTCFullYear().toString()
    if (!map[y]) map[y] = []
    map[y].push(e)
  }
  return Object.keys(map).sort((a, b) => Number(b) - Number(a)).map(y => ({ year: y, items: map[y] }))
})

function fmtDate(d: string) {
  return eventDay(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Learn & Train', to: '/learn-train' }, { label: 'Training & Workshop Archive' }]">
      <template #title>Every CUAHSI workshop, one place.</template>
      <template #lead>
        A comprehensive record of CUAHSI-run workshops and field training — past and upcoming. Looking for our three flagship structured programs instead?
        <NuxtLink to="/learn-train#programs" class="text-water font-medium">See Programs →</NuxtLink>
      </template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">

      <!-- Upcoming -->
      <div v-if="upcoming.length" class="mb-14">
        <h2 class="m-[0_0_18px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Upcoming</h2>
        <div class="grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
          <NuxtLink v-for="e in upcoming" :key="e.slug" :to="`/community/events/${e.slug}`"
            class="group bg-white rounded-[22px] flex flex-col p-[20px_22px]">
            <p class="m-[0_0_8px] self-start bg-pool rounded-full px-[10px] py-[3px] text-[13px] font-semibold">{{ fmtDate(e.start) }}</p>
            <p class="m-[0_0_8px] flex-1 font-medium text-[18px] leading-[1.3] group-hover:text-water">{{ e.title }}</p>
            <p v-if="e.location?.city" class="m-0 text-[14px] text-steel">{{ e.location.city }}</p>
            <p v-else-if="e.location?.mode === 'virtual'" class="m-0 text-[14px] text-steel">Virtual</p>
          </NuxtLink>
        </div>
      </div>

      <!-- Past, grouped by year -->
      <div v-if="pastByYear.length">
        <h2 class="m-[0_0_18px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Past workshops</h2>
        <div v-for="group in pastByYear" :key="group.year" class="mb-[16px] bg-white rounded-[22px] p-[18px_22px]">
          <p class="m-[0_0_6px] text-[20px] font-medium [font-variant-numeric:tabular-nums]">{{ group.year }}</p>
          <div class="flex flex-col">
            <NuxtLink v-for="e in group.items" :key="e.slug" :to="`/community/events/${e.slug}`"
              class="group flex gap-6 items-baseline p-[12px_0] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0">
              <span class="text-[14px] text-steel flex-none min-w-[90px] [font-variant-numeric:tabular-nums]">{{ fmtDate(e.start) }}</span>
              <span class="text-[16px] font-medium flex-1 leading-[1.3] group-hover:text-water">{{ e.title }}</span>
              <span v-if="e.location?.city" class="text-[14px] text-steel shrink min-w-0">{{ e.location.city }}</span>
              <span class="text-steel flex-none text-[14px]">→</span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <p v-if="!upcoming.length && !pastByYear.length" class="text-[16px] text-steel p-[24px_0]">
        No workshops recorded here yet.
      </p>

      <!-- Coverage note -->
      <div class="rounded-[22px] mt-[32px] bg-pool p-[18px_22px]">
        <p class="m-0 text-[15px] leading-[1.6] text-[#24414F]">
          This archive reflects workshops tracked in our current content system and will grow more complete over time.
          For our long-running structured programs — the Virtual University, Snow Field School, and Summer Institute — see
          <NuxtLink to="/learn-train#programs" class="text-water font-medium">Programs</NuxtLink>, which covers their full history and track record.
        </p>
      </div>
    </div>
  </div>
</template>
