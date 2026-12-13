<script setup lang="ts">
const route = useRoute()

const { data: event } = await useAsyncData(`event-${route.params.slug}`, () =>
  queryContent('events').where({ slug: route.params.slug, published: true }).findOne().catch(() => null)
)

const notFound = computed(() => !event.value)
// A missing slug answers 404 on the server, so the prerender writes no page for a broken link and check-links.mjs reports it
if (import.meta.server && notFound.value) setResponseStatus(useRequestEvent(), 404)

useHead({
  title: computed(() => notFound.value ? 'Not found' : `${event.value?.title} · Events`),
  meta: [{ name: 'description', content: computed(() => event.value?.description ?? '') }]
})
useSharePreview({ image: () => event.value?.image?.src, description: () => event.value?.description })

// Adjacent events (upcoming sorted chronologically)
const { data: allEvents } = await useAsyncData('all-events-nav', () =>
  queryContent('events').where({ published: true }).sort({ start: 1 }).find()
)
const idx = computed(() => allEvents.value?.findIndex(e => e.slug === route.params.slug) ?? -1)
const prevEvent = computed(() => allEvents.value?.[idx.value - 1] ?? null)
const nextEvent = computed(() => allEvents.value?.[idx.value + 1] ?? null)
// Events this one belongs with (related_events, by slug), in the order the file gives; a slug with no published event is skipped
const relatedEvents = computed(() => (event.value?.related_events ?? [])
  .map((s: string) => allEvents.value?.find(e => e.slug === s))
  .filter(Boolean))

// Newsletters that mentioned this event
const { data: relatedNewsletters } = await useAsyncData(`event-newsletters-${route.params.slug}`, () =>
  queryContent('newsletter')
    .where({ published: true, programs_mentioned: { $contains: route.params.slug as string } })
    .sort({ date: -1 })
    .find()
)

// build time for the first render (it matches the server's), the real time once the page is open
const renderedAt = useState('event-rendered-at', () => Date.now())
onMounted(() => { renderedAt.value = Date.now() })
// over once it has ended, not once it has started: Register stays up while an event is under way (eventEnd)
const isPast = computed(() => event.value ? eventEnd(event.value.start, event.value.end) < new Date(renderedAt.value) : false)

const typeColors: Record<string, { bg: string; text: string }> = {
  conference: { bg: '#EFF6FF', text: '#1E40AF' },
  workshop:   { bg: '#EDE9FE', text: '#5B21B6' },
  webinar:    { bg: '#DCFCE7', text: '#15803D' },
  deadline:   { bg: '#FEF9C3', text: '#854D0E' },
  default:    { bg: '#F3F4F6', text: '#5C6E78' },
}
function typeStyle(type: string) {
  const c = typeColors[type] ?? typeColors.default
  return `font-size:12px;padding:3px 10px;border-radius:99px;background:${c.bg};color:${c.text};font-weight:600;`
}

function fmtDate(start: string, end?: string) {
  const s = eventDay(start)
  const opts: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }
  if (!end) return s.toLocaleDateString('en-US', opts)
  const e = eventDay(end)
  if (s.toISOString().slice(0, 10) === e.toISOString().slice(0, 10)) return s.toLocaleDateString('en-US', opts)
  if (s.getUTCFullYear() === e.getUTCFullYear() && s.getUTCMonth() === e.getUTCMonth())
    return `${s.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}–${e.getUTCDate()}, ${e.getUTCFullYear()}`
  return `${s.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })} – ${e.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`
}

function fmtShort(d: string) {
  return eventDay(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="font-dm text-deep">
    <!-- Not found state -->
    <div v-if="notFound" class="mx-auto text-center max-w-[720px] p-[80px_20px]">
      <p class="m-[0_0_12px] text-[15px] text-steel">404</p>
      <h1 class="m-[0_0_12px] text-[28px] font-medium">Page not found</h1>
      <p class="m-[0_0_24px] text-[17px] text-steel">That event doesn't exist.</p>
      <NuxtLink to="/community/events" class="text-[15px] font-medium text-water">← Back to events</NuxtLink>
    </div>

    <div v-else-if="event" class="mx-auto site-container max-w-site">
      <div class="grid gap-[24px] min-[900px]:gap-[32px] pt-[20px] min-[900px]:pt-[28px] grid-cols-[1fr] min-[900px]:grid-cols-[minmax(0,1fr)_300px]">

        <!-- Main -->
        <article class="min-w-0">
          <nav aria-label="Breadcrumb" class="text-[14px] text-steel">
            <ol class="list-none m-0 p-0 flex flex-wrap items-center gap-x-[8px] gap-y-[2px]">
              <li class="flex items-center gap-x-[8px]"><NuxtLink to="/" class="hover:text-water">Home</NuxtLink><span aria-hidden="true">›</span></li>
              <li class="flex items-center gap-x-[8px]"><NuxtLink to="/community" class="hover:text-water">Community</NuxtLink><span aria-hidden="true">›</span></li>
              <li class="flex items-center gap-x-[8px]"><NuxtLink to="/community/events" class="hover:text-water">Events</NuxtLink><span aria-hidden="true">›</span></li>
              <li aria-current="page" class="max-w-[24em] truncate">{{ event.title }}</li>
            </ol>
          </nav>

          <!-- Past banner -->
          <div v-if="isPast" class="mt-[16px] bg-white rounded-full px-[16px] py-[8px] inline-block text-[14px] text-steel">
            This event has already taken place.
          </div>

          <div class="flex items-center gap-[8px] mt-[16px] flex-wrap">
            <span :style="typeStyle(event.type)">{{ event.type }}</span>
            <span v-if="event.featured" class="text-[12px] font-semibold px-[10px] py-[3px] rounded-full bg-[#FFF7ED] text-[#9A3412]">Featured</span>
          </div>

          <h1 class="m-[12px_0_0] font-medium text-[clamp(34px,5vw,52px)] leading-[1.05] tracking-[-.03em]">{{ event.title }}</h1>

          <!-- Key details strip -->
          <div class="grid gap-[14px] mt-[24px] p-[18px_22px] bg-white rounded-[22px] grid-cols-[1fr] min-[900px]:grid-cols-[repeat(auto-fit,minmax(140px,1fr))]">
            <div>
              <p class="m-[0_0_3px] text-[13px] text-steel">Date</p>
              <p class="m-0 text-[16px] font-medium">{{ fmtDate(event.start, event.end) }}</p>
            </div>
            <!-- Time when it can be worked out (it names the time zone); otherwise the time zone on its own -->
            <div v-if="eventTime(event.start, event.end, event.timezone)">
              <p class="m-[0_0_3px] text-[13px] text-steel">Time</p>
              <p class="m-0 text-[16px] font-medium">{{ eventTime(event.start, event.end, event.timezone) }}</p>
            </div>
            <div v-if="event.location?.city || event.location?.mode">
              <p class="m-[0_0_3px] text-[13px] text-steel">Location</p>
              <p class="m-0 text-[16px] font-medium">
                {{ event.location.city ?? (event.location.mode === 'virtual' ? 'Virtual' : event.location.mode) }}
              </p>
            </div>
            <div v-if="event.registration">
              <p class="m-[0_0_3px] text-[13px] text-steel">Cost</p>
              <p class="m-0 text-[16px] font-medium capitalize">{{ event.registration.cost ?? 'See details' }}</p>
            </div>
            <div v-if="event.timezone && !eventTime(event.start, event.end, event.timezone)">
              <p class="m-[0_0_3px] text-[13px] text-steel">Timezone</p>
              <p class="m-0 text-[16px] font-medium">{{ eventZone(event.start, event.timezone) }}</p>
            </div>
          </div>

          <!-- Picture (optional): a photo, cropped to 16:9 (the default fit, cover), or one graphic such as a flyer or slide with
               fit: contain, shown whole at its own shape (a portrait flyer in a 16:9 frame would print too small to read) -->
          <figure v-if="event.image" class="m-[16px_0_0]">
            <div v-if="event.image.fit === 'contain'" class="overflow-hidden rounded-[22px] bg-white">
              <img :src="event.image.src" :alt="event.image.alt" loading="eager" decoding="async" class="block w-full h-auto max-h-[720px] object-contain" />
            </div>
            <div v-else class="relative aspect-video overflow-hidden rounded-[22px] bg-[#e7eef3]">
              <StoryImage :image="event.image" eager />
            </div>
            <figcaption v-if="event.image.caption || event.image.credit" class="m-[10px_0_0_8px] text-[14px] text-steel leading-[1.5]">
              <span v-if="event.image.caption">{{ event.image.caption }}</span><span v-if="event.image.caption && event.image.credit"> · </span><span v-if="event.image.credit">{{ event.image.credit }}</span>
            </figcaption>
          </figure>

          <div class="mt-[16px] bg-white rounded-[22px] p-[24px] min-[900px]:p-[32px_36px]">
            <!-- Description -->
            <p class="m-0 text-[18px] leading-[1.65] text-[#24414F]">{{ event.description }}</p>

            <!-- Related events -->
            <div v-if="relatedEvents.length" class="mt-[28px]">
              <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Related events</p>
              <ul class="list-none p-0 m-0 flex flex-col gap-[8px]">
                <li v-for="r in relatedEvents" :key="r.slug" class="text-[16px]">
                  <NuxtLink :to="`/community/events/${r.slug}`" class="text-water font-medium">{{ r.title }}</NuxtLink>
                  <span class="text-[14px] text-steel"> · {{ fmtDate(r.start, r.end) }}</span>
                </li>
              </ul>
            </div>

            <!-- Audience -->
            <div v-if="event.audience?.length" class="mt-[28px]">
              <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Who should attend</p>
              <div class="flex gap-[6px] flex-wrap">
                <span v-for="a in event.audience" :key="a" class="text-[14px] px-[11px] py-[4px] rounded-full bg-ground">
                  {{ a }}
                </span>
              </div>
            </div>

            <!-- Tags -->
            <div v-if="event.tags?.length" class="mt-[28px]">
              <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Tags</p>
              <div class="flex gap-[6px] flex-wrap">
                <span v-for="t in event.tags" :key="t" class="text-[13px] px-[10px] py-[3px] rounded-full bg-ground text-steel">
                  {{ t }}
                </span>
              </div>
            </div>
          </div>

          <!-- Register CTA -->
          <div v-if="event.registration?.url && !isPast" class="mt-[16px] p-[22px_24px] bg-pool rounded-[22px]">
            <p class="m-[0_0_4px] text-[20px] font-medium">Registration is open</p>
            <p class="m-[0_0_14px] text-[16px] text-[#33505F]">
              {{ event.registration.cost === 'free' ? 'This event is free to attend.' : 'See the registration page for pricing details.' }}
            </p>
            <a :href="event.registration.url" target="_blank" rel="noopener"
              class="inline-block text-[15px] font-medium px-[20px] py-[10px] bg-deep text-white rounded-full hover:bg-water">
              Register →
            </a>
          </div>

          <!-- Prev/next -->
          <div class="flex justify-between gap-[16px] mt-[24px]">
            <NuxtLink v-if="prevEvent" :to="`/community/events/${prevEvent.slug}`"
              class="text-[15px] font-medium text-water max-w-[260px]">
              ← {{ prevEvent.title }}
            </NuxtLink>
            <span v-else></span>
            <NuxtLink v-if="nextEvent" :to="`/community/events/${nextEvent.slug}`"
              class="text-[15px] font-medium text-water max-w-[260px] text-right">
              {{ nextEvent.title }} →
            </NuxtLink>
          </div>
        </article>

        <!-- Sidebar -->
        <aside class="flex flex-col gap-[16px] min-[900px]:pt-[150px]">

          <!-- Quick facts -->
          <div class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Quick facts</p>
            <div class="flex flex-col gap-[10px]">
              <div>
                <p class="m-[0_0_1px] text-[13px] text-steel">Type</p>
                <p class="m-0 text-[15px] font-medium capitalize">{{ event.type }}</p>
              </div>
              <div>
                <p class="m-[0_0_1px] text-[13px] text-steel">Date</p>
                <p class="m-0 text-[15px] font-medium">{{ fmtDate(event.start, event.end) }}</p>
              </div>
              <div v-if="event.location">
                <p class="m-[0_0_1px] text-[13px] text-steel">Format</p>
                <p class="m-0 text-[15px] font-medium capitalize">{{ event.location.mode }}</p>
              </div>
              <div v-if="event.location?.city">
                <p class="m-[0_0_1px] text-[13px] text-steel">Location</p>
                <p class="m-0 text-[15px] font-medium">{{ event.location.city }}</p>
              </div>
            </div>
          </div>

          <!-- Mentioned in newsletters -->
          <div v-if="event.newsletter_source?.length" class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">In the newsletter</p>
            <div class="flex flex-col gap-[6px]">
              <NuxtLink v-for="slug in event.newsletter_source" :key="slug"
                :to="`/community/newsletter/${slug}`"
                class="text-[15px] text-water flex items-center gap-[6px]">
                <span class="w-[6px] h-[6px] rounded-[50%] bg-water shrink-0"></span>
                {{ slug.replace('-', ' ').replace(/(\d{4})\s(\w+)/, '$2 $1') }}
              </NuxtLink>
            </div>
          </div>

          <!-- Audience -->
          <div v-if="event.audience?.length" class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Audience</p>
            <div class="flex flex-col gap-[4px]">
              <span v-for="a in event.audience" :key="a" class="text-[15px] capitalize">{{ a }}</span>
            </div>
          </div>

          <!-- Nearby events -->
          <div v-if="prevEvent || nextEvent" class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Other events</p>
            <div class="flex flex-col gap-[10px]">
              <NuxtLink v-if="prevEvent" :to="`/community/events/${prevEvent.slug}`" class="group">
                <p class="m-0 text-[15px] font-medium leading-[1.35] group-hover:text-water">← {{ prevEvent.title }}</p>
                <p class="m-0 text-[13px] text-steel">{{ fmtShort(prevEvent.start) }}</p>
              </NuxtLink>
              <NuxtLink v-if="nextEvent" :to="`/community/events/${nextEvent.slug}`" class="group">
                <p class="m-0 text-[15px] font-medium leading-[1.35] group-hover:text-water">{{ nextEvent.title }} →</p>
                <p class="m-0 text-[13px] text-steel">{{ fmtShort(nextEvent.start) }}</p>
              </NuxtLink>
            </div>
          </div>

        </aside>
      </div>
    </div>
  </div>
</template>
