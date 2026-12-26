<script setup lang="ts">
useHead({
  title: 'Water science, brought together',
  meta: [{ name: 'description', content: 'CUAHSI is a nonprofit with member universities across the U.S. and abroad. Work with people at other universities, learn new methods, and find and publish water data.' }]
})

const { names: memberNames } = await useMembers()
const memberCount = computed(() => memberNames.value.length)

const { useCategoryColor } = await import('~/composables/useCategoryColor')

// Latest highlights: the featured card takes the newest story with a picture among the 12 newest, else the newest
// (Jordan, 4 December 2026); the side cards the next three newest. Only the fields the cards print are loaded.
const { data: highlights } = await useAsyncData('home-highlights', () =>
  queryContent('research').where({ published: true }).sort({ date: -1 }).limit(12)
    .only(['slug', 'title', 'date', 'category', 'excerpt', 'image']).find()
)

// Upcoming events
const { data: allEvents } = await useAsyncData('home-events', () =>
  queryContent('events').where({ published: true }).sort({ start: 1 }).find()
)
// "Now" starts as the moment the page was built, so the browser's first render matches the built HTML (a filter on the visitor's own
// clock hid an event that had started since the build and caused a hydration mismatch); it moves to the real time once mounted.
const renderedAt = useState('home-rendered-at', () => Date.now())
onMounted(() => { renderedAt.value = Date.now() })
const upcomingEvents = computed(() => {
  const now = new Date(renderedAt.value)
  return (allEvents.value ?? []).filter(e => eventEnd(e.start, e.end) >= now).slice(0, 3)  // not yet ended (eventEnd), so one under way stays
})

// Latest cyberseminar
const { data: latestSeminar } = await useAsyncData('home-seminar', () =>
  queryContent('cyberseminars').where({ published: true }).sort({ date: -1 }).findOne().catch(() => null)
)

function fmtEventDay(d: string) { return eventDay(d).toLocaleDateString('en-US', { day: '2-digit', timeZone: 'UTC' }) }
function fmtEventMon(d: string) { return eventDay(d).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase() }
// "Bretton Woods, NH · in-person"; a virtual event with no city is just "Virtual" (the old card printed the mode twice)
function fmtEventPlace(l?: { city?: string, mode?: string }) {
  if (l?.city) return [l.city, l.mode].filter(Boolean).join(' · ')
  return l?.mode === 'virtual' ? 'Virtual' : (l?.mode ?? '')
}
function fmtDate(d: string) { return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) }
function fmtFullDate(d?: string) {
  const t = d ? new Date(d) : null
  return t && !isNaN(t.getTime()) ? t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : ''
}

const pathways = [
  { tag: 'I want to work with data', title: 'Data & Computing', desc: 'HydroShare, cloud compute, and national water-data discovery.', to: '/data-platforms' },
  { tag: 'I want to learn or teach', title: 'Learn & Train', desc: 'Cyberseminars, summer institutes, and classroom-ready material.', to: '/learn-train' },
  { tag: 'I represent an institution', title: 'Membership', desc: 'Governance, benefits, and how to join the consortium.', to: '/about/membership' },
  { tag: 'I want to see impact', title: 'Impact', desc: 'What the community is building, measuring, and discovering.', to: '/about/impact' },
]

const homeTools = [
  { name: 'HydroShare', image: { src: '/site-images/tool-hydroshare-home.jpg', alt: 'The HydroShare home page: "HydroShare is CUAHSI\'s online collaboration environment for sharing data, models, and code", above a photo of a rainbow over forested hills and the heading "Fulfill your Data Management Plan and Formally Publish your Data".' }, kicker: 'DATA REPOSITORY', tagline: 'Publish, share, and collaborate on water data and models with a citable DOI.', tags: ['Repository', 'DOI', 'Open data'], cta: 'Open HydroShare', href: 'https://www.hydroshare.org' },
  { name: 'CUAHSI JupyterHub', image: { src: '/site-images/tool-jupyterhub-notebook.jpg', alt: "A notebook open in CUAHSI JupyterHub: Accessing USGS water data using the dataRetrieval R package, with a photo of a USGS streamgage and a diagram of the package, and the notebook's outline in the side panel." }, kicker: 'CLOUD COMPUTE', tagline: 'Cloud notebooks for water science analysis. No local setup, ready in seconds.', tags: ['Python', 'R', 'Cloud'], cta: 'Launch compute', href: 'https://jupyterhub.cuahsi.org' },
  { name: 'Hydrologic Information System', image: { src: '/site-images/tool-his-hydroclient.jpg', alt: 'The HydroClient map after a search around Logan, Utah: clusters of monitoring sites across the valley and mountains.' }, kicker: 'TIME-SERIES DATA', tagline: 'Discover and access national time-series water data: map-based search plus standardized WaterOneFlow/WaterML services. It will be replaced by a community-hosted, open-source sensor data management platform, free for our early adopter pilot group.', tags: ['WaterML', 'Time series', 'Map'], cta: 'Explore HIS', href: 'https://data.cuahsi.org/' },
]

const featured = computed(() => highlights.value?.find(h => h.image) ?? highlights.value?.[0])
const sideHighlights = computed(() => (highlights.value ?? []).filter(h => h !== featured.value).slice(0, 3))
</script>

<template>
  <div class="font-dm text-deep">
    <!-- Title, lead and the field-course photo with the live gage card (Open Water, step 8) -->
    <section class="mx-auto site-container max-w-site pt-[28px] min-[900px]:pt-[44px] grid grid-cols-[1fr] gap-[28px] items-center min-[900px]:grid-cols-[minmax(0,1.04fr)_minmax(0,.96fr)] min-[900px]:gap-[48px]">
      <div>
        <h1 class="m-0 font-medium text-[clamp(40px,5.4vw,66px)] leading-[1.02] tracking-[-.035em] [text-wrap:balance]">Water science, brought together.</h1>
        <p class="m-[20px_0_0] text-[18px] min-[900px]:text-[19px] leading-[1.55] text-steel max-w-[520px]">
          CUAHSI is a nonprofit with {{ memberCount }} member universities and organizations. Through it you can work with people at other universities, learn methods your own department may not teach, find and publish data, and see where water careers lead.
        </p>
        <div class="flex gap-[12px] mt-[28px] flex-wrap">
          <NuxtLink to="/data-platforms" class="inline-block bg-deep text-white rounded-full px-[24px] py-[14px] text-[16px] font-medium hover:bg-water">Explore data &amp; tools <span aria-hidden="true">→</span></NuxtLink>
          <NuxtLink to="/community" class="inline-block bg-white rounded-full px-[24px] py-[14px] text-[16px] font-medium hover:bg-pool">Join the community</NuxtLink>
        </div>
      </div>
      <div class="relative mb-[28px] min-[900px]:mb-0">
        <div class="relative rounded-[28px] overflow-hidden h-[340px] min-[900px]:h-[480px] bg-pool">
          <img src="/site-images/home-hero-field-course.jpg" width="1600" height="1200"
            alt="A field course group at the edge of a mountain stream prepares a dye tracer measurement, mixing the tracer in two barrels while others look on."
            class="absolute inset-0 w-full h-full object-cover">
        </div>
        <!-- Live gauge card: a real USGS reading, see components/GageCard.vue -->
        <GageCard />
      </div>
    </section>

    <div class="mt-[48px]"><StatsBand /></div>

    <!-- Job board: one line, so the way to the jobs is on the front page -->
    <JobsStrip />

    <!-- Find your path -->
    <section class="mx-auto site-container max-w-site mt-[64px]">
      <h2 class="m-[0_0_22px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Wherever you are in water science, start here.</h2>
      <div class="grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(4,1fr)]">
        <NuxtLink v-for="p in pathways" :key="p.to" :to="p.to" class="group bg-pool rounded-[22px] p-[22px_24px] flex flex-col min-h-[200px]">
          <span class="block text-[14px] leading-[1.4] text-[#33505F]">{{ p.tag }}</span>
          <span class="block mt-auto pt-[24px] font-medium text-[24px] leading-[1.15] tracking-[-.015em] group-hover:underline">{{ p.title }}</span>
          <span class="block mt-[6px] text-[15px] leading-[1.45] text-[#33505F]">{{ p.desc }}</span>
        </NuxtLink>
      </div>
    </section>

    <!-- Tools preview -->
    <section class="mx-auto site-container max-w-site mt-[64px]">
      <div class="flex justify-between items-end gap-6 mb-[22px] flex-wrap">
        <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Tools for water science.</h2>
        <NuxtLink to="/data-platforms" class="bg-white rounded-full px-[18px] py-[10px] text-[15px] font-medium hover:bg-pool">See all tools <span aria-hidden="true">→</span></NuxtLink>
      </div>
      <div class="grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
        <div v-for="t in homeTools" :key="t.name" class="bg-white flex flex-col rounded-[22px] overflow-hidden">
          <div class="relative h-[170px] bg-pool">
            <!-- A screenshot of the service, top left (logo and heading) kept in view -->
            <img v-if="t.image" :src="t.image.src" :alt="t.image.alt" loading="lazy" class="absolute inset-0 w-full h-full object-cover object-left-top">
          </div>
          <div class="flex flex-col flex-1 p-[22px_24px]">
            <h3 class="m-0 font-medium text-[21px] leading-[1.2]">{{ t.name }}</h3>
            <p class="m-[8px_0_10px] flex-1 text-[15px] leading-[1.5] text-steel">{{ t.tagline }}</p>
            <p class="m-[0_0_16px] text-[14px] text-steel">{{ t.tags.join(' · ') }}</p>
            <a :href="t.href" target="_blank" rel="noopener" class="self-start text-[15px] font-medium text-water hover:underline">{{ t.cta }} <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </div>
    </section>

    <!-- Highlights -->
    <section class="mx-auto site-container max-w-site mt-[64px]">
      <div class="flex justify-between items-end gap-6 mb-[22px] flex-wrap">
        <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Highlights &amp; impact.</h2>
        <NuxtLink to="/about/impact" class="bg-white rounded-full px-[18px] py-[10px] text-[15px] font-medium hover:bg-pool">All highlights <span aria-hidden="true">→</span></NuxtLink>
      </div>
      <div class="grid grid-cols-[1fr] gap-[16px] min-[900px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" v-if="highlights?.length">
        <!-- Featured -->
        <NuxtLink v-if="featured" :to="`/about/impact/${featured.slug}`" class="group bg-white rounded-[28px] overflow-hidden flex flex-col">
          <div class="relative h-[300px] bg-pool" :class="featured.image ? (featured.image.fit === 'contain' ? 'overflow-hidden !bg-white' : 'overflow-hidden') : ''">
            <StoryImage v-if="featured.image" :image="featured.image" eager decorative />
            <span class="absolute left-[14px] top-[14px] bg-white rounded-full px-[10px] py-[4px] text-[13px] font-semibold inline-flex items-center gap-[6px]">
              <span class="w-[8px] h-[8px] rounded-full" :style="`background:${useCategoryColor(featured.category).color}`"></span>{{ useCategoryColor(featured.category).label }}
            </span>
          </div>
          <div class="p-[22px_26px_26px]">
            <p class="m-0 text-[14px] text-steel">{{ fmtDate(featured.date) }}</p>
            <h3 class="m-[8px_0_10px] font-medium text-[26px] leading-[1.15] tracking-[-.015em] group-hover:text-water">{{ featured.title }}</h3>
            <p class="m-[0_0_16px] text-[16px] leading-[1.55] text-steel">{{ featured.excerpt }}</p>
            <span class="text-[15px] font-medium text-water">Read highlight <span aria-hidden="true">→</span></span>
          </div>
        </NuxtLink>

        <!-- Side stack -->
        <div class="flex flex-col gap-[16px]">
          <NuxtLink v-for="h in sideHighlights" :key="h.slug" :to="`/about/impact/${h.slug}`" class="group bg-white rounded-[22px] flex-1 flex flex-col p-[20px_22px] min-h-0">
            <span class="flex items-center gap-[10px] flex-wrap">
              <span class="bg-ground rounded-full px-[10px] py-[3px] text-[13px] font-semibold inline-flex items-center gap-[6px]">
                <span class="w-[8px] h-[8px] rounded-full" :style="`background:${useCategoryColor(h.category).color}`"></span>{{ useCategoryColor(h.category).label }}
              </span>
              <span class="text-[14px] text-steel">{{ fmtDate(h.date) }}</span>
            </span>
            <h3 class="m-[10px_0_8px] flex-1 font-medium text-[18px] leading-[1.3] group-hover:text-water">{{ h.title }}</h3>
            <span class="text-[15px] font-medium text-water">Read <span aria-hidden="true">→</span></span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Get involved: Events + Cyberseminar -->
    <section class="mx-auto site-container max-w-site mt-[64px]">
      <div class="grid grid-cols-[1fr] gap-[48px] min-[900px]:grid-cols-[1fr_1fr]">

        <!-- Events -->
        <div>
          <h2 class="m-[0_0_22px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Upcoming events.</h2>
          <div class="bg-white rounded-[22px] overflow-hidden">
            <div v-for="e in upcomingEvents" :key="e.slug" class="flex gap-[16px] items-start p-[16px_20px] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0">
              <div class="text-center flex-none rounded-[12px] bg-pool w-[52px] p-[7px_4px]">
                <div class="text-[12px] font-semibold tracking-[.04em] text-[#33505F]">{{ fmtEventMon(e.start) }}</div>
                <div class="font-medium text-[22px] leading-[1]">{{ fmtEventDay(e.start) }}</div>
              </div>
              <div class="flex-1 min-w-0">
                <NuxtLink :to="`/community/events/${e.slug}`" class="text-[16px] font-medium leading-[1.35] hover:text-water">{{ e.title }}</NuxtLink>
                <p class="m-[4px_0_0] text-[14px] text-steel">{{ fmtEventPlace(e.location) }}</p>
              </div>
            </div>
          </div>
          <NuxtLink to="/community/events" class="inline-block mt-[16px] bg-white rounded-full px-[18px] py-[10px] text-[15px] font-medium hover:bg-pool">All events <span aria-hidden="true">→</span></NuxtLink>
        </div>

        <!-- Latest cyberseminar -->
        <div v-if="latestSeminar">
          <h2 class="m-[0_0_22px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Cyberseminar archive.</h2>
          <NuxtLink to="/learn-train/cyberseminars" class="group block bg-white rounded-[22px] overflow-hidden">
            <div class="relative flex items-center justify-center bg-[linear-gradient(155deg,#12303F,#1F6FB2)]" :class="latestSeminar.youtube_id ? 'aspect-video' : 'h-[180px]'">
              <!-- The video's YouTube thumbnail (components/YouTubeThumb.vue), whole at 16:9 so a title slide is not cut. The card is
                   half the 1240px site less padding and gap from 900px, else the width less the page's side padding (40px a side, 20px
                   to 640px). The title follows in the card, so alt is empty. -->
              <template v-if="latestSeminar.youtube_id">
                <YouTubeThumb :id="latestSeminar.youtube_id" alt="" wide class="absolute inset-0"
                  sizes="(min-width: 1240px) 556px, (min-width: 900px) calc((100vw - 128px) / 2), (min-width: 641px) calc(100vw - 80px), calc(100vw - 40px)" />
                <div class="absolute inset-0 bg-[rgba(0,0,0,.25)]"></div>
              </template>
              <div class="relative rounded-full bg-white flex items-center justify-center w-[56px] h-[56px] transition-transform group-hover:scale-110">
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><polygon points="7,4 17,10 7,16" fill="#12303F"/></svg>
              </div>
              <span v-if="latestSeminar.has_transcript" class="absolute right-[14px] top-[14px] bg-white rounded-full px-[10px] py-[3px] text-[13px] font-semibold">Transcript ✓</span>
              <span class="absolute left-[14px] bottom-[12px] text-[13px] font-semibold text-white bg-[rgba(0,0,0,.45)] px-[10px] py-[3px] rounded-full">{{ latestSeminar.series }}</span>
            </div>
            <div class="p-[20px_22px_22px]">
              <p class="m-0 text-[14px] text-steel">{{ fmtFullDate(latestSeminar.date) }}</p>
              <h3 class="m-[8px_0_8px] font-medium text-[19px] leading-[1.3] group-hover:text-water">{{ latestSeminar.title }}</h3>
              <p class="m-[0_0_14px] line-clamp-2 text-[15px] leading-[1.5] text-steel">{{ latestSeminar.description }}</p>
              <span class="text-[15px] font-medium text-water">Browse archive <span aria-hidden="true">→</span></span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Newsletter: a pale panel (Open Water has no dark bands) -->
    <section class="mx-auto site-container max-w-site mt-[64px]">
      <div class="bg-pool rounded-[28px] p-[28px] min-[900px]:p-[44px] grid grid-cols-[1fr] gap-[22px] items-center min-[900px]:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h2 class="m-0 font-medium text-[clamp(26px,2.8vw,36px)] leading-[1.1] tracking-[-.02em]">Water science news, monthly.</h2>
          <p class="m-[10px_0_0] text-[16px] leading-[1.55] text-[#33505F] max-w-[440px]">Programs, funding opportunities, community spotlights, and research updates. No spam, unsubscribe anytime.</p>
        </div>
        <a href="https://cuahsi.us3.list-manage.com/subscribe?u=aad7e9257f329c1a46ebbd412&id=e9b95979ca" target="_blank" rel="noopener"
          class="justify-self-start inline-block bg-deep text-white rounded-full px-[24px] py-[14px] text-[16px] font-medium hover:bg-water whitespace-nowrap">Subscribe <span aria-hidden="true">↗</span></a>
      </div>
    </section>

  </div>
</template>
