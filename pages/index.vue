<script setup lang="ts">
useHead({
  title: 'CUAHSI — Advancing Water Science',
  meta: [{ name: 'description', content: 'CUAHSI connects researchers, students, and institutions with the data, computing, and training that make water science open, reproducible, and shared.' }]
})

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
  { name: 'CUAHSI JupyterHub', image: { src: '/site-images/tool-jupyterhub-notebook.jpg', alt: "A notebook open in CUAHSI JupyterHub: Accessing USGS water data using the dataRetrieval R package, with a photo of a USGS streamgage and a diagram of the package, and the notebook's outline in the side panel." }, kicker: 'CLOUD COMPUTE', tagline: 'Cloud notebooks for water science analysis — no local setup, ready in seconds.', tags: ['Python', 'R', 'Cloud'], cta: 'Launch compute', href: 'https://jupyterhub.cuahsi.org' },
  { name: 'Hydrologic Information System', image: { src: '/site-images/tool-his-hydroclient.jpg', alt: 'The HydroClient map after a search around Logan, Utah: clusters of monitoring sites across the valley and mountains.' }, kicker: 'TIME-SERIES DATA', tagline: 'Discover and access national time-series water data — map-based search plus standardized WaterOneFlow/WaterML services.', tags: ['WaterML', 'Time series', 'Map'], cta: 'Explore HIS', href: 'https://data.cuahsi.org/' },
]

// the member count, from the registry (content/members/institutions.json)
const { names: memberNames } = await useMembers()
const featured = computed(() => highlights.value?.find(h => h.image) ?? highlights.value?.[0])
const sideHighlights = computed(() => (highlights.value ?? []).filter(h => h !== featured.value).slice(0, 3))
</script>

<template>
  <div>
    <!-- ── Hero ── -->
    <PageHero container-class="mx-auto max-w-site p-[76px_40px_72px] grid grid-cols-[1fr] min-[900px]:grid-cols-[1.04fr_.96fr] gap-[60px] items-center">
        <div>
          <span class="font-mono font-bold tracking-[.14em] uppercase text-clay text-[12px]">The Shared Capacity of Water Science</span>
          <h1 class="font-['Schibsted_Grotesk'] font-bold text-[clamp(40px,5vw,62px)] leading-[1.03] tracking-[-.022em] text-navy m-[18px_0_0] [text-wrap:balance]">
            Advancing the science of water, together.
          </h1>
          <p class="font-['Hanken_Grotesk'] font-normal text-[19px] leading-[1.55] text-[#3a4d57] max-w-[520px] m-[22px_0_0]">
            CUAHSI connects researchers, students, and institutions with the data, computing, and training that make water science open, reproducible, and shared.
          </p>
          <div class="flex gap-[14px] mt-8 flex-wrap">
            <NuxtLink to="/data-platforms" class="arrow-row inline-flex items-center gap-[9px] bg-navy text-white font-semibold rounded-btn font-['Hanken_Grotesk'] text-[16px] leading-[normal] p-[15px_26px]">
              Explore data &amp; tools <span class="arr">→</span>
            </NuxtLink>
            <NuxtLink to="/community" class="inline-flex items-center bg-transparent font-semibold rounded-btn font-['Hanken_Grotesk'] text-[16px] leading-[normal] text-navy p-[15px_26px] border-[1.5px] border-[rgba(15,46,68,.22)]">
              Join the community
            </NuxtLink>
          </div>
          <div class="flex gap-[28px] mt-[38px] flex-wrap">
            <div>
              <div class="font-['Schibsted_Grotesk'] font-bold text-[22px] leading-[normal] text-navy">{{ memberNames.length }}</div>
              <div class="font-mono text-[12px] tracking-[.03em] text-muted">MEMBER INSTITUTIONS</div>
            </div>
            <div class="w-px bg-[rgba(15,33,43,.12)]"></div>
            <div>
              <div class="font-['Schibsted_Grotesk'] font-bold text-[22px] leading-[normal] text-navy">National</div>
              <div class="font-mono text-[12px] tracking-[.03em] text-muted">WATER-DATA NETWORK</div>
            </div>
            <div class="w-px bg-[rgba(15,33,43,.12)]"></div>
            <div>
              <div class="font-['Schibsted_Grotesk'] font-bold text-[22px] leading-[normal] text-navy">Open</div>
              <div class="font-mono text-[12px] tracking-[.03em] text-muted">SOURCE &amp; ACCESS</div>
            </div>
          </div>
        </div>

        <!-- Hero image + live data card -->
        <div class="relative">
          <div class="relative rounded-[16px] overflow-hidden min-h-[480px] bg-[linear-gradient(155deg,#10324c,#236193_70%)] [box-shadow:0_30px_60px_-30px_rgba(15,46,68,.5)]">
            <img src="/site-images/home-hero-field-course.jpg" width="1600" height="1200"
              alt="A field course group at the edge of a mountain stream prepares a dye tracer measurement, mixing the tracer in two barrels while others look on."
              class="absolute inset-0 w-full h-full object-cover">
          </div>
          <!-- Live gauge card: a real USGS reading, see components/GageCard.vue -->
          <GageCard />
        </div>
    </PageHero>

    <!-- ── Stats band ── -->
    <StatsBand />

    <!-- ── Job board: a slim band, so the way to the jobs is on the front page ── -->
    <JobsStrip />

    <!-- ── Find your path ── -->
    <section class="mx-auto max-w-site p-[84px_40px_20px]">
      <div class="flex justify-between items-end gap-6 mb-9 flex-wrap">
        <div>
          <span class="font-mono font-bold tracking-[.14em] uppercase text-clay text-[12px]">Find your path</span>
          <h2 class="font-['Schibsted_Grotesk'] font-bold text-[clamp(28px,3.2vw,40px)] leading-[1.08] text-navy tracking-[-.018em] m-[14px_0_0] max-w-[620px]">
            Wherever you are in water science, start here.
          </h2>
        </div>
      </div>
      <div class="grid grid-cols-[1fr] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(4,1fr)] gap-[18px]">
        <NuxtLink v-for="p in pathways" :key="p.to" :to="p.to"
          class="card-lift arrow-row bg-white flex flex-col rounded-card text-left border border-[rgba(15,33,43,.1)] p-[24px_22px_22px] min-h-[218px] no-underline">
          <span class="font-mono font-bold tracking-[.06em] uppercase text-clay text-[11px]">{{ p.tag }}</span>
          <span class="font-['Schibsted_Grotesk'] font-bold text-[22px] leading-[normal] text-navy m-[14px_0_8px] block">{{ p.title }}</span>
          <span class="font-['Hanken_Grotesk'] font-normal text-[14.5px] leading-[1.5] text-muted flex-1 block">{{ p.desc }}</span>
          <span class="arrow-row inline-flex items-center gap-[7px] mt-4 font-['Hanken_Grotesk'] font-semibold text-[14px] leading-[normal] text-water">Go there <span class="arr">→</span></span>
        </NuxtLink>
      </div>
    </section>

    <!-- ── Tools preview ── -->
    <section class="mx-auto max-w-site p-[72px_40px]">
      <div class="flex justify-between items-end gap-6 mb-[34px] flex-wrap">
        <div>
          <span class="font-mono font-bold tracking-[.14em] uppercase text-clay text-[12px]">Data &amp; computing</span>
          <h2 class="font-['Schibsted_Grotesk'] font-bold text-[clamp(28px,3.2vw,40px)] leading-[1.08] text-navy tracking-[-.018em] m-[14px_0_0]">Tools built for water science.</h2>
        </div>
        <NuxtLink to="/data-platforms" class="arrow-row inline-flex items-center gap-2 font-['Hanken_Grotesk'] font-semibold text-[15px] leading-[normal] text-water">See all platforms <span class="arr">→</span></NuxtLink>
      </div>
      <div class="grid grid-cols-[1fr] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)] gap-[18px]">
        <div v-for="t in homeTools" :key="t.name" class="card-lift bg-white flex flex-col rounded-card overflow-hidden border border-[rgba(15,33,43,.1)]">
          <div class="relative h-[158px] bg-[repeating-linear-gradient(135deg,#e7eef3_0_14px,#dfe8ee_14px_28px)] border-b border-b-[rgba(15,33,43,.08)]">
            <!-- A screenshot of the service, top left (logo and heading) kept in view; the placeholder label until one exists -->
            <img v-if="t.image" :src="t.image.src" :alt="t.image.alt" loading="lazy" class="absolute inset-0 w-full h-full object-cover object-left-top">
            <span v-else class="absolute font-mono tracking-[.06em] left-[14px] bottom-[12px] text-[10px] text-[#43657c] bg-[rgba(255,255,255,.85)] p-[5px_9px] rounded-[5px]">SCREENSHOT — {{ t.name.toUpperCase() }}</span>
          </div>
          <div class="flex flex-col flex-1 p-[22px]">
            <h3 class="font-['Schibsted_Grotesk'] font-bold text-[20px] leading-[normal] text-navy m-[0]">{{ t.name }}</h3>
            <p class="font-['Hanken_Grotesk'] font-normal text-[14.5px] leading-[1.5] text-muted m-[9px_0_16px] flex-1">{{ t.tagline }}</p>
            <div class="flex gap-[6px] flex-wrap mb-[18px]">
              <span v-for="tag in t.tags" :key="tag" class="font-mono text-[11px] text-[#1A5F9A] bg-[rgba(31,111,178,.09)] p-[4px_9px] rounded-[5px]">{{ tag }}</span>
            </div>
            <a :href="t.href" target="_blank" class="arrow-row inline-flex items-center gap-[7px] font-['Hanken_Grotesk'] font-semibold text-[14.5px] leading-[normal] text-navy">{{ t.cta }} <span class="arr">→</span></a>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Highlights ── -->
    <section class="bg-sand border-t border-t-[rgba(15,33,43,.08)] border-b border-b-[rgba(15,33,43,.08)]">
      <div class="mx-auto max-w-site p-[78px_40px]">
        <div class="flex justify-between items-end gap-6 mb-[34px] flex-wrap">
          <div>
            <span class="font-mono font-bold tracking-[.14em] uppercase text-clay text-[12px]">From the community</span>
            <h2 class="font-['Schibsted_Grotesk'] font-bold text-[clamp(28px,3.2vw,40px)] leading-[1.08] text-navy tracking-[-.018em] m-[14px_0_0]">Highlights &amp; impact.</h2>
          </div>
          <NuxtLink to="/about/impact" class="arrow-row inline-flex items-center gap-2 font-['Hanken_Grotesk'] font-semibold text-[15px] leading-[normal] text-water">All highlights <span class="arr">→</span></NuxtLink>
        </div>
        <div class="grid grid-cols-[1fr] min-[900px]:grid-cols-[1.5fr_1fr] gap-[22px]" v-if="highlights?.length">
          <!-- Featured -->
          <NuxtLink v-if="featured" :to="`/about/impact/${featured.slug}`"
            class="card-lift bg-white rounded-[16px] overflow-hidden flex flex-col text-left border border-[rgba(15,33,43,.1)] no-underline">
            <div class="relative h-[300px] bg-[linear-gradient(150deg,#10324c,#2A86C9)]" :class="featured.image ? 'overflow-hidden' : ''">
              <StoryImage v-if="featured.image" :image="featured.image" eager decorative />
              <span class="absolute font-mono font-bold tracking-[.08em] text-white rounded-[6px]" :style="`left:18px;top:16px;font-size:10.5px;background:${useCategoryColor(featured.category).color};padding:6px 11px;`">
                {{ useCategoryColor(featured.category).label.toUpperCase() }}
              </span>
              <span v-if="!featured.image" class="absolute font-mono text-[10px] rounded-[5px] left-[18px] bottom-[14px] text-[rgba(255,255,255,.85)] bg-[rgba(0,0,0,.25)] p-[5px_9px]">PHOTO — {{ featured.title.toUpperCase() }}</span>
            </div>
            <div class="p-[24px]">
              <div class="font-mono text-[11px] tracking-[.06em] text-muted mb-2">{{ fmtDate(featured.date) }}</div>
              <h3 class="font-['Schibsted_Grotesk'] font-bold text-[24px] leading-[1.2] text-navy m-[0_0_10px] tracking-[-.01em]">{{ featured.title }}</h3>
              <p class="font-['Hanken_Grotesk'] font-normal text-[15px] leading-[1.55] text-muted m-[0_0_18px]">{{ featured.excerpt }}</p>
              <span class="arrow-row inline-flex items-center gap-2 font-['Hanken_Grotesk'] font-semibold text-[14.5px] leading-[normal] text-water">Read highlight <span class="arr">→</span></span>
            </div>
          </NuxtLink>

          <!-- Side stack -->
          <div class="flex flex-col gap-[14px]">
            <NuxtLink v-for="h in sideHighlights" :key="h.slug" :to="`/about/impact/${h.slug}`"
              class="card-lift bg-white rounded-card flex-1 flex flex-col border border-[rgba(15,33,43,.1)] p-[18px_20px] no-underline min-h-0">
              <div class="flex items-center gap-2 mb-2">
                <span class="font-mono font-bold tracking-[.08em] text-white rounded-[4px]" :style="`font-size:10px;background:${useCategoryColor(h.category).color};padding:3px 8px;`">
                  {{ useCategoryColor(h.category).label.toUpperCase() }}
                </span>
                <span class="font-mono text-[10px] text-muted">{{ fmtDate(h.date) }}</span>
              </div>
              <h3 class="font-['Schibsted_Grotesk'] font-bold text-[17px] leading-[1.3] text-navy m-[0_0_6px] flex-1">{{ h.title }}</h3>
              <span class="arrow-row inline-flex items-center gap-1 mt-2 font-['Hanken_Grotesk'] font-semibold text-[13px] leading-[normal] text-water">Read <span class="arr">→</span></span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Get involved: Events + Cyberseminar ── -->
    <section class="mx-auto max-w-site p-[78px_40px]">
      <div class="grid grid-cols-[1fr] min-[900px]:grid-cols-[1fr_1fr] gap-[48px]">

        <!-- Events -->
        <div>
          <span class="font-mono font-bold tracking-[.14em] uppercase text-clay text-[12px]">Get involved</span>
          <h2 class="font-['Schibsted_Grotesk'] font-bold text-[clamp(22px,2.4vw,32px)] leading-[1.1] text-navy tracking-[-.016em] m-[14px_0_24px]">Upcoming events.</h2>
          <div class="flex flex-col gap-[1px] bg-[rgba(15,33,43,.08)] rounded-[10px] overflow-hidden">
            <div v-for="e in upcomingEvents" :key="e.slug" class="bg-paper flex gap-4 items-start p-[16px_18px]">
              <div class="text-center flex-none rounded-[6px] bg-navy text-white w-[44px] p-[7px_4px]">
                <div class="font-mono font-bold text-[10px] text-water-soft tracking-[.06em]">{{ fmtEventMon(e.start) }}</div>
                <div class="font-['Schibsted_Grotesk'] font-bold text-[22px] leading-[1]">{{ fmtEventDay(e.start) }}</div>
              </div>
              <div class="flex-1 min-w-0">
                <NuxtLink :to="`/community/events/${e.slug}`" class="font-['Hanken_Grotesk'] font-semibold text-[14.5px] leading-[normal] text-navy no-underline transition-colors">{{ e.title }}</NuxtLink>
                <div class="flex items-center gap-2 mt-1 flex-wrap">
                  <span class="font-mono text-[11px] text-muted">{{ e.location?.city || (e.location?.mode === 'virtual' ? 'Virtual' : '') }}</span>
                  <span class="font-mono text-[10px] rounded-[4px] bg-[rgba(31,111,178,.09)] text-[#1A5F9A] p-[2px_7px]">{{ e.location?.mode }}</span>
                </div>
              </div>
            </div>
          </div>
          <NuxtLink to="/community/events" class="arrow-row inline-flex items-center gap-2 mt-5 font-['Hanken_Grotesk'] font-semibold text-[14.5px] leading-[normal] text-water">All events <span class="arr">→</span></NuxtLink>
        </div>

        <!-- Latest cyberseminar -->
        <div v-if="latestSeminar">
          <span class="font-mono font-bold tracking-[.14em] uppercase text-clay text-[12px]">Latest recording</span>
          <h2 class="font-['Schibsted_Grotesk'] font-bold text-[clamp(22px,2.4vw,32px)] leading-[1.1] text-navy tracking-[-.016em] m-[14px_0_24px]">Cyberseminar archive.</h2>
          <NuxtLink to="/learn-train/cyberseminars" class="card-lift block bg-white rounded-card overflow-hidden border border-[rgba(15,33,43,.1)] no-underline">
            <div class="relative flex items-center justify-center bg-[linear-gradient(155deg,#10324c,#1F6FB2)]" :class="latestSeminar.youtube_id ? 'aspect-video' : 'h-[180px]'">
              <!-- The video's YouTube thumbnail (components/YouTubeThumb.vue), whole at 16:9 so a title slide is not cut. The card is
                   half the 1240px site less padding and gap from 900px, else the width less 80px. The title follows in the card, so alt is empty. -->
              <template v-if="latestSeminar.youtube_id">
                <YouTubeThumb :id="latestSeminar.youtube_id" alt="" wide class="absolute inset-0"
                  sizes="(min-width: 1240px) 556px, (min-width: 900px) calc((100vw - 128px) / 2), calc(100vw - 80px)" />
                <div class="absolute inset-0 bg-[rgba(0,0,0,.25)]"></div>
              </template>
              <div class="relative rounded-full bg-white flex items-center justify-center w-[52px] h-[52px] opacity-[.9]">
                <svg width="20" height="20" viewBox="0 0 20 20"><polygon points="7,4 17,10 7,16" fill="#0F2E44"/></svg>
              </div>
              <span v-if="latestSeminar.has_transcript" class="absolute font-mono font-bold text-[10px] tracking-[.06em] rounded-[4px] right-[14px] top-[14px] bg-[#1B7F46] text-white p-[4px_8px]">TRANSCRIPT ✓</span>
              <span class="absolute font-mono text-[10px] rounded-[5px] left-[14px] bottom-[12px] text-[rgba(255,255,255,.85)] bg-[rgba(0,0,0,.55)] p-[5px_9px]">{{ latestSeminar.series }}</span>
            </div>
            <div class="p-[18px_20px]">
              <div class="font-mono text-[10px] tracking-[.06em] text-muted mb-2">{{ fmtFullDate(latestSeminar.date) }}</div>
              <h3 class="font-['Schibsted_Grotesk'] font-bold text-[17px] leading-[1.3] text-navy m-[0_0_8px]">{{ latestSeminar.title }}</h3>
              <p class="line-clamp-2 font-['Hanken_Grotesk'] font-normal text-[13.5px] leading-[1.5] text-muted m-[0_0_14px]">{{ latestSeminar.description }}</p>
              <span class="arrow-row inline-flex items-center gap-2 font-['Hanken_Grotesk'] font-semibold text-[13.5px] leading-[normal] text-water">Browse archive <span class="arr">→</span></span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ── Newsletter CTA ── -->
    <section class="bg-navy">
      <div class="mx-auto max-w-site p-[64px_40px] grid grid-cols-[1fr] min-[900px]:grid-cols-[1fr_1fr] gap-[48px] items-center">
        <div>
          <span class="font-mono font-bold tracking-[.14em] uppercase text-[12px] text-[#e0a384]">Stay connected</span>
          <h2 class="font-['Schibsted_Grotesk'] font-bold text-[clamp(26px,2.8vw,38px)] leading-[1.1] text-white tracking-[-.016em] m-[14px_0_10px]">Water science news, monthly.</h2>
          <p class="font-['Hanken_Grotesk'] font-normal text-[15px] leading-[1.55] text-[#7fa4bf] max-w-[440px]">Programs, funding opportunities, community spotlights, and research updates — no spam, unsubscribe anytime.</p>
        </div>
        <div class="flex gap-3">
          <a href="https://cuahsi.us3.list-manage.com/subscribe?u=aad7e9257f329c1a46ebbd412&id=e9b95979ca" target="_blank" rel="noopener"
            class="flex-none rounded-btn font-semibold text-white no-underline font-['Hanken_Grotesk'] text-[15px] leading-[normal] bg-clay p-[14px_24px] whitespace-nowrap">Subscribe ↗</a>
        </div>
      </div>
    </section>

  </div>
</template>

<style>
@media (max-width: 640px) {
  .gauge-card { left: 12px !important; right: 12px; bottom: -20px !important; width: auto !important; }
}
.card-lift { transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease; }
.card-lift:hover { transform: translateY(-4px); box-shadow: 0 18px 40px -22px rgba(15,46,68,.35); }
.arrow-row:hover .arr { transform: translateX(5px); }
.arr { transition: transform .18s ease; display: inline-block; }
</style>
