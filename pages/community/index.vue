<script setup lang="ts">
useHead({
  title: 'Get involved',
  meta: [{ name: 'description', content: 'Connect with the CUAHSI water science community. Find jobs, attend events, share your work, bring CUAHSI to your campus, contribute to advisory committees, or become a member institution.' }]
})

const { data: allCommunityEvents } = await useAsyncData('community-events', () =>
  queryContent('events').where({ published: true }).sort({ start: 1 }).find()
)
const upcomingEvents = computed(() =>
  (allCommunityEvents.value ?? []).filter(e => eventEnd(e.start, e.end) >= new Date(renderedAt.value)).slice(0, 4)  // not yet ended (eventEnd)
)

const { data: allNews } = await useAsyncData('community-news', () =>
  queryContent('news')
    .where({ published: true })
    .sort({ date: -1 })
    .find()
)
// queryContent('news') matches by path PREFIX, so it also returns '/newsletter/...'.
// Filter with the trailing slash, then take 3: a limit() in the query would let
// newsletter issues use up the slots before this filter runs.
const latestNews = computed(() =>
  (allNews.value ?? []).filter(item => item._path?.startsWith('/news/')).slice(0, 3)
)

const { data: latestNewsletter } = await useAsyncData('community-newsletter', () =>
  queryContent('newsletter')
    .where({ published: true })
    .sort({ date: -1 })
    .limit(1)
    .findOne()
    .catch(() => null)
)

const typeColors: Record<string, {bg: string; text: string}> = {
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
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

// The two big cards at the top of "ways to get involved" carry a live fact (the next event, the number of open jobs); the
// time they use is worked out again in the browser, so a build that is days old does not show a stale event or count.
const renderedAt = useState('community-rendered-at', () => Date.now())
onMounted(() => { renderedAt.value = Date.now() })
const nextEvent = computed(() => {
  const now = new Date(renderedAt.value)
  return (allCommunityEvents.value ?? []).find(e => e.type !== 'deadline' && new Date(e.start) >= now) ?? null  // "Next up": the next to start, so it stays on start
})
const { data: allJobs } = await useAsyncData('community-jobs', () =>
  queryContent('jobs').where({ published: true }).only(['deadline']).find()
)
// the job board's own rule: published, and no deadline or a deadline that has not passed
const openJobs = computed(() => {
  const now = new Date(renderedAt.value)
  return (allJobs.value ?? []).filter(j => !j.deadline || new Date(j.deadline) >= now).length
})
function shortDate(d: string) {
  return eventDay(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
}

// The smaller ways. `tile` is the colour of the icon's tile (written out whole so Tailwind sees the classes). `wide` takes
// a whole row, so the six below it still fill rows of three (and two).
const waysin = [
  {
    icon: 'calendar' as const,
    tile: 'bg-pool text-deep',
    title: 'Water Science Exchange',
    desc: 'Regional gatherings where water scientists from universities, government and industry meet in person and leave with new collaborators and new skills. The first was at the University of Missouri in November 2026. The next is April 11 to 13, 2027, at Oregon State University.',
    cta: 'See the 2027 Exchange',
    href: '/community/events/water-science-exchange-2027',
    internal: true,
    wide: true,
  },
  {
    icon: 'learn' as const,
    tile: 'bg-pool text-deep',
    title: 'Apply for training or funding',
    desc: 'Workshops, fellowships, the Virtual University, and travel grants are open to students and early-career researchers at any institution.',
    cta: 'Browse programs',
    href: '/learn-train',
    internal: true,
  },
  {
    icon: 'network' as const,
    tile: 'bg-[#F6E3DA] text-[#9A4524]',
    title: 'Make your institution a member',
    desc: 'If your university or organization is not yet a CUAHSI member, institutional membership connects your community to shared infrastructure, training, and governance.',
    cta: 'Learn about membership',
    href: '/about/membership',
    internal: true,
  },
  {
    icon: 'campus' as const,
    tile: 'bg-[#E1F0E9] text-[#14573F]',
    title: 'Bring CUAHSI to your campus',
    desc: 'CUAHSI staff offer free seminars, hands-on workshops and consultations for member institutions and for institutions considering membership, in person or virtual.',
    cta: 'See what we offer',
    href: '/community/campus-visits',
    internal: true,
  },
  {
    icon: 'mail' as const,
    tile: 'bg-[#E4E1F4] text-[#3D3480]',
    title: 'Subscribe to the newsletter',
    desc: 'Monthly updates on programs, events, funding deadlines, HydroShare highlights, and community spotlights. The archive is fully indexed on cuahsi.org.',
    cta: 'Subscribe',
    href: 'https://cuahsi.us3.list-manage.com/subscribe?u=aad7e9257f329c1a46ebbd412&id=e9b95979ca',
    internal: false,
  },
  {
    icon: 'committee' as const,
    tile: 'bg-pool text-deep',
    title: 'Serve on an advisory committee',
    desc: 'Advisory committees on informatics, education and outreach, and instrumentation are open to any interested individual regardless of membership status.',
    cta: 'Learn about governance',
    href: '/about/governance#advisory-committees',
    internal: true,
  },
  {
    icon: 'story' as const,
    tile: 'bg-[#F6E3DA] text-[#9A4524]',
    title: 'Share your CUAHSI story',
    desc: 'As CUAHSI marks its 25th anniversary, we are collecting reflections from the community. What is a CUAHSI moment that stands out for you?',
    cta: 'Send a reflection',
    href: 'mailto:commgr@cuahsi.org',
    internal: false,
  },
]
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Community' }]">
      <template #title>Connect with the water science community</template>
      <template #lead>CUAHSI community consists of students, educators, researchers, volunteer scientists, outreach coordinators, environmental and watershed organizations, and federal and state agencies. Everyone involved in water science, water-resources management, or water-resources protection has a place here.</template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site flex flex-col gap-[56px]">

      <!-- Quote -->
      <figure class="m-0 bg-white rounded-[22px] p-[26px_28px] min-[900px]:p-[32px_40px] max-w-[900px]">
        <blockquote class="m-0">
          <p class="m-[0_0_14px] text-[19px] min-[900px]:text-[21px] leading-[1.55]">
            "CUAHSI plays a one-of-a-kind and vital role connecting and engaging the academic community in the
            hydrological sciences. CUAHSI has succeeded in providing academic researchers, faculty, and graduate
            students with a consistent and well-resourced hub for academic exchange, data and modeling tools,
            conferences, training, and cross-disciplinary, trans-institutional programming."
          </p>
        </blockquote>
        <figcaption class="text-[15px] text-steel">Scott H. Ensign, Ph.D., Assistant Director and Research Scientist, Stroud Water Research Center</figcaption>
      </figure>

      <!-- Ways to get involved: two big cards with a live fact, the Water Science Exchange across a row, then six smaller ones -->
      <section>
        <h2 class="m-[0_0_18px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Pick a way in.</h2>
        <div class="grid grid-cols-[1fr] sm:grid-cols-[repeat(2,minmax(0,1fr))] min-[900px]:grid-cols-[repeat(6,minmax(0,1fr))] gap-[14px]">

          <!-- Events -->
          <NuxtLink to="/community/events" class="group flex flex-col sm:col-span-2 min-[900px]:col-span-3 rounded-[28px] bg-deep text-white p-[28px]">
            <span class="flex items-center gap-[10px] text-[15px] font-semibold text-pool"><WayIcon name="calendar" class="w-[20px] h-[20px]" /> Attend an event</span>
            <template v-if="nextEvent">
              <span class="m-[24px_0_6px] text-[14px] text-[#B9D3E3]">Next up</span>
              <span class="font-medium text-[clamp(30px,4vw,40px)] leading-[1.05] tracking-[-.02em]">{{ shortDate(nextEvent.start) }}</span>
              <span class="m-[8px_0_0] text-[17px] font-medium leading-[1.4]">{{ nextEvent.title }}</span>
            </template>
            <span v-else class="m-[24px_0_0] font-medium text-[28px] leading-[1.15] tracking-[-.015em]">Workshops, webinars, and conferences.</span>
            <span class="m-[14px_0_18px] text-[16px] leading-[1.55] text-[#D2E2EC] flex-1">Join workshops, webinars, conferences, and the annual Virtual Open House. Most CUAHSI events are free and open to the community regardless of membership.</span>
            <span class="text-[15px] font-medium group-hover:underline">See upcoming events <span aria-hidden="true">→</span></span>
          </NuxtLink>

          <!-- Jobs -->
          <NuxtLink to="/community/jobs" class="group flex flex-col sm:col-span-2 min-[900px]:col-span-3 rounded-[28px] bg-pool p-[28px]">
            <span class="flex items-center gap-[10px] text-[15px] font-semibold"><WayIcon name="briefcase" class="w-[20px] h-[20px]" /> Post or find a job</span>
            <span class="m-[24px_0_6px] text-[14px] text-[#33505F]">Job board</span>
            <span v-if="openJobs > 0" class="font-medium text-[clamp(30px,4vw,40px)] leading-[1.05] tracking-[-.02em]">{{ openJobs }} open {{ openJobs === 1 ? 'position' : 'positions' }}</span>
            <span v-else class="font-medium text-[28px] leading-[1.15] tracking-[-.015em]">Jobs across water science.</span>
            <span class="m-[14px_0_18px] text-[16px] leading-[1.55] text-[#33505F] flex-1">The CUAHSI job board lists opportunities across water science, hydrology, engineering, and data science. Postings remain active for 60 days.</span>
            <span class="text-[15px] font-medium group-hover:underline">View job board <span aria-hidden="true">→</span></span>
          </NuxtLink>

          <!-- The rest -->
          <div v-for="way in waysin" :key="way.title" class="contents">
            <NuxtLink v-if="way.internal" :to="way.href"
              class="group flex flex-col rounded-[22px] bg-white p-[22px_24px]" :class="way.wide ? 'sm:col-span-2 min-[900px]:col-span-6' : 'min-[900px]:col-span-2'">
              <span class="flex-none w-[44px] h-[44px] rounded-[12px] flex items-center justify-center m-[0_0_16px]" :class="way.tile"><WayIcon :name="way.icon" /></span>
              <span class="m-[0_0_8px] text-[19px] font-medium leading-[1.25] group-hover:text-water">{{ way.title }}</span>
              <span class="m-[0_0_14px] text-[15px] leading-[1.55] text-steel flex-1">{{ way.desc }}</span>
              <span class="text-[15px] font-medium text-water">{{ way.cta }} <span aria-hidden="true">→</span></span>
            </NuxtLink>
            <a v-else :href="way.href"
              class="group flex flex-col min-[900px]:col-span-2 rounded-[22px] bg-white p-[22px_24px]">
              <span class="flex-none w-[44px] h-[44px] rounded-[12px] flex items-center justify-center m-[0_0_16px]" :class="way.tile"><WayIcon :name="way.icon" /></span>
              <span class="m-[0_0_8px] text-[19px] font-medium leading-[1.25] group-hover:text-water">{{ way.title }}</span>
              <span class="m-[0_0_14px] text-[15px] leading-[1.55] text-steel flex-1">{{ way.desc }}</span>
              <span class="text-[15px] font-medium text-water">{{ way.cta }} <span aria-hidden="true">→</span></span>
            </a>
          </div>
        </div>
      </section>

      <!-- News + Events + Newsletter -->
      <section class="grid grid-cols-[1fr] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,minmax(0,1fr))] gap-[14px]">

        <div class="bg-white rounded-[22px] p-[22px_24px]">
          <div class="flex items-baseline justify-between mb-[10px]">
            <h2 class="m-0 text-[20px] font-medium">Latest news</h2>
            <NuxtLink to="/community/news" class="text-[14px] font-medium text-water">All news →</NuxtLink>
          </div>
          <div v-if="latestNews?.length">
            <div v-for="post in latestNews" :key="post._path" class="p-[12px_0] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0">
              <p class="m-[0_0_3px] text-[13px] text-steel">{{ fmtDate(post.date) }}</p>
              <p class="m-[0_0_3px] text-[16px] font-medium leading-[1.35]">{{ post.title }}</p>
              <p v-if="post.excerpt" class="m-0 text-[14px] text-steel leading-[1.5]">{{ post.excerpt }}</p>
            </div>
          </div>
          <p v-else class="text-[15px] text-steel">No news yet.</p>
        </div>

        <div class="bg-white rounded-[22px] p-[22px_24px]">
          <div class="flex items-baseline justify-between mb-[10px]">
            <h2 class="m-0 text-[20px] font-medium">Upcoming events</h2>
            <NuxtLink to="/community/events" class="text-[14px] font-medium text-water">All events →</NuxtLink>
          </div>
          <div v-if="upcomingEvents?.length">
            <NuxtLink v-for="event in upcomingEvents" :key="event._path"
              :to="`/community/events/${event.slug}`"
              class="group flex gap-[12px] p-[12px_0] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0">
              <div class="shrink-0 w-[44px] bg-pool rounded-[10px] text-center p-[6px_2px]">
                <p class="m-[0_0_1px] text-[11px] font-semibold uppercase tracking-[.04em]">
                  {{ eventDay(event.start).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) }}
                </p>
                <p class="m-0 text-[18px] font-medium leading-[1] [font-variant-numeric:tabular-nums]">{{ eventDay(event.start).getUTCDate() }}</p>
              </div>
              <div class="flex-1 min-w-[0]">
                <p class="m-[0_0_4px] text-[16px] font-medium leading-[1.35] group-hover:text-water">{{ event.title }}</p>
                <div class="flex gap-[6px] items-center flex-wrap">
                  <span :style="typeStyle(event.type)">{{ event.type }}</span>
                  <span v-if="event.location?.city" class="text-[13px] text-steel">{{ event.location.city }}</span>
                  <span v-else-if="event.location?.mode==='virtual'" class="text-[13px] text-steel">Virtual</span>
                </div>
              </div>
            </NuxtLink>
          </div>
          <p v-else class="text-[15px] text-steel">No upcoming events.</p>
        </div>

        <div class="flex flex-col gap-[14px]">
          <div class="bg-white rounded-[22px] p-[22px_24px]">
            <div class="flex items-baseline justify-between mb-[12px]">
              <h2 class="m-0 text-[20px] font-medium">Newsletter</h2>
              <NuxtLink to="/community/newsletter" class="text-[14px] font-medium text-water">Archive →</NuxtLink>
            </div>
            <template v-if="latestNewsletter">
              <p class="m-[0_0_6px] text-[13px] font-semibold text-steel">Latest issue</p>
              <NuxtLink :to="`/community/newsletter/${latestNewsletter.slug}`"
                class="block m-[0_0_6px] text-[17px] font-medium leading-[1.35] hover:text-water">
                {{ latestNewsletter.title }}
              </NuxtLink>
              <p class="m-[0_0_10px] text-[14px] text-steel leading-[1.5]">{{ latestNewsletter.summary }}</p>
              <div class="flex flex-wrap gap-[6px]">
                <span v-for="t in latestNewsletter.topics?.slice(0,3)" :key="t" class="text-[13px] px-[10px] py-[2px] rounded-full bg-ground">
                  {{ t.replace(/-/g, ' ') }}
                </span>
              </div>
            </template>
          </div>
          <div class="bg-pool rounded-[22px] p-[20px_24px]">
            <p class="m-[0_0_4px] text-[18px] font-medium">Stay connected</p>
            <p class="m-[0_0_12px] text-[15px] text-[#33505F] leading-[1.5]">Monthly news, events, and funding opportunities. No spam.</p>
            <a href="https://cuahsi.us3.list-manage.com/subscribe?u=aad7e9257f329c1a46ebbd412&id=e9b95979ca"
              target="_blank"
              class="inline-block text-[15px] font-medium px-[18px] py-[9px] bg-deep text-white rounded-full hover:bg-water">
              Subscribe →
            </a>
          </div>
        </div>

      </section>

      <!-- CZNet + Resources -->
      <section class="grid grid-cols-[1fr] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[14px]">

        <div class="bg-white rounded-[22px] p-[24px_26px]">
          <p class="m-[0_0_8px] text-[14px] font-semibold text-steel">Research initiative</p>
          <h2 class="m-[0_0_10px] text-[22px] font-medium leading-[1.2]">Critical Zone Collaborative Network</h2>
          <p class="m-[0_0_16px] text-[16px] text-steel leading-[1.6]">
            CUAHSI is the Coordinating Hub for the Critical Zone Collaborative Network (CZNet), the next
            phase of NSF Critical Zone research. The CZNet comprises nine Thematic Clusters studying
            how rock, soil, water, air, and life interact across diverse geological and climatic settings.
            CUAHSI hub activities enhance water data services and broaden the community.
          </p>
          <a href="https://criticalzone.org" target="_blank" rel="noopener" class="text-[15px] font-medium text-water">Visit criticalzone.org ↗</a>
          <NuxtLink to="/critical-zone-science" class="block mt-[8px] text-[15px] font-medium text-water">Find Critical Zone datasets and papers →</NuxtLink>
        </div>

        <div class="flex flex-col gap-[10px]">
          <h2 class="m-[0_0_4px] text-[22px] font-medium">Community resources</h2>
          <a href="https://www.cuahsi.org/hydrologic-instrumentation-facilities" target="_blank" rel="noopener"
            class="group bg-white rounded-[18px] p-[14px_18px] flex justify-between items-center">
            <div>
              <p class="m-[0_0_2px] text-[16px] font-medium group-hover:text-water">Hydrologic instrumentation facilities</p>
              <p class="m-0 text-[14px] text-steel">Community facilities and infrastructure available for research</p>
            </div>
            <span class="text-[15px] text-steel ml-[10px] shrink-0">↗</span>
          </a>
          <a href="https://www.cuahsi.org/community/water-data-portals" target="_blank" rel="noopener"
            class="group bg-white rounded-[18px] p-[14px_18px] flex justify-between items-center">
            <div>
              <p class="m-[0_0_2px] text-[16px] font-medium group-hover:text-water">Water data portals</p>
              <p class="m-0 text-[14px] text-steel">Web portals and websites with water resources data</p>
            </div>
            <span class="text-[15px] text-steel ml-[10px] shrink-0">↗</span>
          </a>
          <a href="https://www.youtube.com/CUAHSI" target="_blank" rel="noopener"
            class="group bg-white rounded-[18px] p-[14px_18px] flex justify-between items-center">
            <div>
              <p class="m-[0_0_2px] text-[16px] font-medium group-hover:text-water">Cyberseminar archive</p>
              <p class="m-0 text-[14px] text-steel">150+ recorded presentations from water scientists on YouTube</p>
            </div>
            <span class="text-[15px] text-steel ml-[10px] shrink-0">↗</span>
          </a>
          <a href="https://www.cuahsi.org/ongoing-research-projects" target="_blank" rel="noopener"
            class="group bg-white rounded-[18px] p-[14px_18px] flex justify-between items-center">
            <div>
              <p class="m-[0_0_2px] text-[16px] font-medium group-hover:text-water">Ongoing research projects</p>
              <p class="m-0 text-[14px] text-steel">Collaborative projects CUAHSI is actively supporting</p>
            </div>
            <span class="text-[15px] text-steel ml-[10px] shrink-0">↗</span>
          </a>
          <NuxtLink to="/community/jobs"
            class="group bg-white rounded-[18px] p-[14px_18px] flex justify-between items-center">
            <div>
              <p class="m-[0_0_2px] text-[16px] font-medium group-hover:text-water">Job board</p>
              <p class="m-0 text-[14px] text-steel">Open positions across water science and related fields</p>
            </div>
            <span class="text-[15px] text-steel ml-[10px] shrink-0">→</span>
          </NuxtLink>
        </div>

      </section>

      <!-- Donate -->
      <section class="bg-pool rounded-[28px] p-[28px_32px] flex flex-col min-[900px]:flex-row min-[900px]:items-center justify-between gap-[20px]">
        <div class="max-w-[40em]">
          <p class="m-[0_0_8px] text-[24px] font-medium">Support CUAHSI</p>
          <p class="m-0 text-[16px] text-[#33505F] leading-[1.6]">
            CUAHSI is a nonprofit organization. Donations support programs, fellowships, and infrastructure
            that benefit the entire water science community, including researchers and students at institutions
            that are not yet CUAHSI members.
          </p>
        </div>
        <NuxtLink to="/support"
          class="self-start min-[900px]:self-auto shrink-0 text-[15px] font-medium px-[22px] py-[11px] bg-deep text-white rounded-full whitespace-nowrap hover:bg-water">
          Donate →
        </NuxtLink>
      </section>

    </div>
  </div>
</template>
