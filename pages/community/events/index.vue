<script setup lang="ts">
useHead({
  title: 'Events',
  meta: [{ name: 'description', content: 'Upcoming and past events from CUAHSI — workshops, conferences, webinars, deadlines, and training programs across the water science community.' }]
})

// Fetch all events once, split client-side so the date threshold is always current
const { data: allEvents } = await useAsyncData('all-events-page', () =>
  queryContent('events')
    .where({ published: true })
    .sort({ start: 1 })
    .find()
)

// The time the page works from: the build's time on the server and for the first browser render (so the two match and the
// colours of the tags, which are set once, are right), then the real time once the page is open.
const renderedAt = useState('events-rendered-at', () => Date.now())
onMounted(() => { renderedAt.value = Date.now() })
const now = computed(() => new Date(renderedAt.value))

// An event is upcoming until it has ended (eventEnd), so one under way stays in Upcoming (its page keeps Register).
const upcoming = computed(() =>
  (allEvents.value ?? []).filter(e => eventEnd(e.start, e.end) >= now.value)
)
const past = computed(() =>
  (allEvents.value ?? [])
    .filter(e => eventEnd(e.start, e.end) < now.value)
    .reverse()
    .slice(0, 12)
)

const typeFilters = ['all', 'conference', 'workshop', 'webinar', 'deadline']
const activeFilter = ref('all')

const filteredUpcoming = computed(() =>
  activeFilter.value === 'all'
    ? upcoming.value
    : upcoming.value?.filter(e => e.type === activeFilter.value)
)
const filteredPast = computed(() =>
  activeFilter.value === 'all'
    ? past.value
    : past.value?.filter(e => e.type === activeFilter.value)
)

const typeColors: Record<string, { bg: string; text: string }> = {
  conference: { bg: '#EFF6FF', text: '#1E40AF' },
  workshop:   { bg: '#EDE9FE', text: '#5B21B6' },
  webinar:    { bg: '#DCFCE7', text: '#15803D' },
  deadline:   { bg: '#FEF9C3', text: '#854D0E' },
  default:    { bg: '#DCEEFA', text: '#12303F' },
}

function typeStyle(type: string) {
  const c = typeColors[type] ?? typeColors.default
  return `font-size:12px;font-weight:600;padding:2px 9px;border-radius:99px;background:${c.bg};color:${c.text};white-space:nowrap;`
}

function fmtDate(start: string, end?: string) {
  const s = eventDay(start)
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }
  if (!end) return s.toLocaleDateString('en-US', opts)
  const e = eventDay(end)
  if (s.toISOString().slice(0, 10) === e.toISOString().slice(0, 10)) return s.toLocaleDateString('en-US', opts)
  if (s.getUTCFullYear() === e.getUTCFullYear() && s.getUTCMonth() === e.getUTCMonth())
    return `${s.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}–${e.getUTCDate()}, ${e.getUTCFullYear()}`
  return `${s.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })} – ${e.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`
}
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Community', to: '/community' }, { label: 'Events' }]">
      <template #title>Events</template>
      <template #lead>
        Workshops, conferences, webinars, and deadlines across the water science community.
        CUAHSI hosts, co-organizes, or participates in events year-round.
      </template>
      <p class="m-[0_0_18px] text-[16px] text-steel leading-[1.55] max-w-[40em]">
        Training sessions with a scheduled date appear here. The programs are described on
        <NuxtLink to="/learn-train" class="text-water font-medium">Learn &amp; Train</NuxtLink>.
      </p>
      <div class="flex gap-[8px] flex-wrap">
        <FilterChip v-for="f in typeFilters" :key="f" variant="gray" :active="activeFilter===f" @click="activeFilter=f">
          {{ f === 'all' ? 'All types' : f }}
        </FilterChip>
      </div>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <!-- Upcoming -->
      <section class="mb-[40px]">
        <h2 class="m-[0_0_16px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Upcoming</h2>
        <div v-if="filteredUpcoming?.length" class="flex flex-col gap-[10px]">
          <NuxtLink v-for="event in filteredUpcoming" :key="event._path"
            :to="`/community/events/${event.slug}`"
            class="group grid grid-cols-[1fr] min-[900px]:grid-cols-[64px_1fr_auto] gap-[16px] [align-items:start] bg-white rounded-[22px] p-[18px_22px]">
            <!-- Date block -->
            <div class="text-center bg-pool rounded-[14px] p-[8px_4px] w-[64px]">
              <p class="m-[0_0_2px] text-[12px] font-semibold uppercase tracking-[.04em]">
                {{ eventDay(event.start).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) }}
              </p>
              <p class="m-0 text-[24px] font-medium leading-[1] [font-variant-numeric:tabular-nums]">
                {{ eventDay(event.start).getUTCDate() }}
              </p>
            </div>
            <!-- Details -->
            <div class="min-w-0">
              <div class="flex items-center gap-[8px] mb-[6px] flex-wrap">
                <p class="m-0 text-[19px] font-medium leading-[1.3] group-hover:text-water">{{ event.title }}</p>
                <span :style="typeStyle(event.type)">{{ event.type }}</span>
                <span v-if="event.featured" class="text-[12px] font-semibold px-[9px] py-[2px] rounded-full bg-[#FFF7ED] text-[#9A3412]">featured</span>
              </div>
              <p class="m-[0_0_8px] text-[16px] text-steel leading-[1.5] max-w-[40em]">{{ event.description }}</p>
              <div class="flex gap-x-[14px] gap-y-[2px] flex-wrap text-[14px] text-steel">
                <span>{{ fmtDate(event.start, event.end) }}</span>
                <span v-if="eventTime(event.start, event.end, event.timezone)">{{ eventTime(event.start, event.end, event.timezone) }}</span>
                <span v-if="event.location?.city">{{ event.location.city }}</span>
                <span v-else-if="event.location?.mode">{{ event.location.mode }}</span>
                <span v-if="event.registration?.cost === 'free'" class="text-[#15803D] font-medium">Free</span>
                <span v-if="event.registration?.required" class="text-[#1E40AF] font-medium">Registration required</span>
              </div>
            </div>
            <!-- Arrow -->
            <span class="text-[15px] text-steel pt-[4px]">→</span>
          </NuxtLink>
        </div>
        <p v-else class="text-[16px] text-steel p-[16px_0]">No upcoming events matching this filter.</p>
      </section>

      <!-- Past -->
      <section>
        <h2 class="m-[0_0_16px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Past</h2>
        <div v-if="filteredPast?.length" class="bg-white rounded-[22px] p-[4px_22px]">
          <NuxtLink class="group grid grid-cols-[1fr] min-[900px]:grid-cols-[64px_1fr_auto] gap-[16px] [align-items:start] p-[14px_0] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0" v-for="event in filteredPast" :key="event._path"
            :to="`/community/events/${event.slug}`">
            <div class="text-center bg-ground rounded-[14px] p-[8px_4px] w-[64px] text-steel">
              <p class="m-[0_0_2px] text-[12px] font-semibold uppercase tracking-[.04em]">
                {{ eventDay(event.start).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) }}
              </p>
              <p class="m-0 text-[22px] font-medium leading-[1] [font-variant-numeric:tabular-nums]">
                {{ eventDay(event.start).getUTCDate() }}
              </p>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-[8px] mb-[3px] flex-wrap">
                <p class="m-0 text-[16px] font-medium leading-[1.35] group-hover:text-water">{{ event.title }}</p>
                <span :style="typeStyle(event.type)">{{ event.type }}</span>
              </div>
              <div class="flex gap-x-[14px] gap-y-[2px] flex-wrap text-[14px] text-steel">
                <span>{{ fmtDate(event.start, event.end) }}</span>
                <span v-if="event.location?.city">{{ event.location.city }}</span>
                <span v-else-if="event.location?.mode">{{ event.location.mode }}</span>
              </div>
            </div>
            <span class="text-[15px] text-steel pt-[4px]">→</span>
          </NuxtLink>
        </div>
        <p v-else class="text-[16px] text-steel p-[16px_0]">No past events matching this filter.</p>
      </section>
    </div>
  </div>
</template>
