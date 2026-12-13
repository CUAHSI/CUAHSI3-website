<script setup lang="ts">
const route = useRoute()
const slug = route.params.slug as string
const { data: teamData } = await useAsyncData('team-profile', () =>
  queryContent('team').where({ _extension: 'json' }).findOne().catch(() => null)
)
const person = computed(() => {
  const all: any[] = Array.isArray(teamData.value?.body) ? teamData.value.body : []
  return all.find(p => p.slug === slug) ?? null
})
const notFound = computed(() => !person.value)
useHead({ title: computed(() => person.value ? person.value.name : 'Not found') })
useSharePreview({ image: () => person.value?.photo, description: () => person.value ? `${person.value.role}, CUAHSI` : undefined, square: true })
// A list, not a single document: with no content/team/<slug>.md a single-document query gives null, which the page
// reads as "not fetched" when it hydrates, so the browser re-runs the query against a file the build never wrote
// (a 404). An empty list is kept.
const { data: profileDocs } = await useAsyncData(`team-md-${slug}`, () =>
  queryContent('team').where({ slug, _extension: 'md' }).find().catch(() => [])
)
const extendedProfile = computed(() => profileDocs.value?.[0] ?? null)
const { data: relatedHighlights } = await useAsyncData(`team-hi-${slug}`, () =>
  queryContent('research').where({ published: true, people_mentioned: { $contains: slug } }).sort({ date: -1 }).limit(4).find().catch(() => [])
)
const { data: relatedNewsletters } = await useAsyncData(`team-nl-${slug}`, () =>
  queryContent('newsletter').where({ published: true, people_mentioned: { $contains: slug } }).sort({ date: -1 }).limit(4).find().catch(() => [])
)
const { data: newsMentions } = await useAsyncData(`team-news-${slug}`, () =>
  queryContent('news').where({ published: true, people_mentioned: { $contains: slug } }).sort({ date: -1 }).only(['_path', 'slug', 'title', 'date']).find().catch(() => [])
)
// queryContent('news') also matches /newsletter/ (footgun 1), whose issues name staff too: filter, then take four
const relatedNews = computed(() => (newsMentions.value ?? []).filter(n => n._path?.startsWith('/news/')).slice(0, 4))
const { data: seminars } = await useAsyncData('team-seminars', () =>
  queryContent('cyberseminars').where({ published: true }).find().catch(() => [])
)
const firstName = computed(() => person.value?.name?.split(' ')[0] ?? '')
const lastName  = computed(() => person.value?.name?.split(' ').slice(-1)[0] ?? '')
const relatedSeminars = computed(() =>
  (seminars.value ?? []).filter((s: any) =>
    s.speakers?.some((sp: string) => sp.includes(firstName.value) && sp.includes(lastName.value))
  )
)
function fmtDate(d: string) { return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) }
</script>
<template>
  <div class="font-dm text-deep">
    <div v-if="notFound" class="mx-auto text-center max-w-[720px] p-[80px_40px]">
      <p class="text-steel mb-3 text-[15px]">404</p>
      <NuxtLink to="/about/team" class="text-[15px] font-medium text-water">← Back to team</NuxtLink>
    </div>
    <div v-else-if="person">
      <section class="mx-auto site-container max-w-site pt-[20px] pb-[36px] min-[900px]:pt-[28px] min-[900px]:pb-[44px]">
        <nav aria-label="Breadcrumb" class="text-[14px] text-steel">
          <ol class="list-none m-0 p-0 flex flex-wrap items-center gap-x-[8px]">
            <li class="flex items-center gap-x-[8px]"><NuxtLink to="/" class="hover:text-water">Home</NuxtLink><span aria-hidden="true">›</span></li>
            <li class="flex items-center gap-x-[8px]"><NuxtLink to="/about" class="hover:text-water">About</NuxtLink><span aria-hidden="true">›</span></li>
            <li class="flex items-center gap-x-[8px]"><NuxtLink to="/about/team" class="hover:text-water">Team</NuxtLink><span aria-hidden="true">›</span></li>
            <li aria-current="page">{{ person.name }}</li>
          </ol>
        </nav>
        <div class="mt-[20px] grid grid-cols-[1fr] gap-[24px] items-center min-[640px]:grid-cols-[auto_minmax(0,1fr)] min-[640px]:gap-[32px]">
          <div class="rounded-[28px] overflow-hidden flex-none w-[160px] h-[160px] min-[900px]:w-[200px] min-[900px]:h-[200px] bg-white">
            <img v-if="person.photo" :src="person.photo" :alt="person.name" class="w-full h-full object-cover object-[center_top]" />
            <div v-else class="w-full h-full flex items-center justify-center font-medium text-[44px] text-steel">{{ person.name.split(' ').map((n:string)=>n[0]).join('').slice(0,2) }}</div>
          </div>
          <div>
            <h1 class="m-0 font-medium text-[clamp(36px,5vw,56px)] leading-[1.02] tracking-[-.03em]">{{ person.name }}</h1>
            <p class="m-[10px_0_0] text-[19px] leading-[1.4] text-steel">{{ person.role }}<span v-if="person.pronouns" class="text-[15px]"> · {{ person.pronouns }}</span></p>
            <div v-if="person.links?.orcid || person.links?.google_scholar || person.links?.github || person.links?.linkedin" class="flex gap-[8px] flex-wrap mt-[16px]">
              <a v-if="person.links?.orcid" :href="person.links.orcid" target="_blank" class="bg-white rounded-full px-[14px] py-[7px] text-[14px] font-medium hover:bg-pool">ORCID</a>
              <a v-if="person.links?.google_scholar" :href="person.links.google_scholar" target="_blank" class="bg-white rounded-full px-[14px] py-[7px] text-[14px] font-medium hover:bg-pool">Google Scholar</a>
              <a v-if="person.links?.github" :href="person.links.github" target="_blank" class="bg-white rounded-full px-[14px] py-[7px] text-[14px] font-medium hover:bg-pool">GitHub</a>
              <a v-if="person.links?.linkedin" :href="person.links.linkedin" target="_blank" class="bg-white rounded-full px-[14px] py-[7px] text-[14px] font-medium hover:bg-pool">LinkedIn</a>
            </div>
          </div>
        </div>
      </section>
      <div class="mx-auto site-container max-w-site grid grid-cols-[1fr] gap-[24px] min-[900px]:grid-cols-[minmax(0,1fr)_300px]">
        <div class="bg-white rounded-[28px] p-[24px] min-[900px]:p-[36px_44px]">
          <p class="m-[0_0_20px] text-[18px] leading-[1.65] text-[#24414F]">{{ person.bio }}</p>
          <p v-if="person.fun_fact" class="m-[0_0_20px] text-[16px] leading-[1.6] p-[18px_20px] bg-pool rounded-[18px]"><strong class="font-semibold">Fun fact:</strong> {{ person.fun_fact }}</p>
          <div v-if="extendedProfile?.body?.children?.length" class="mb-[8px]">
            <ContentRenderer :value="extendedProfile" class="ow-prose" />
          </div>
          <!-- Related highlights -->
          <div v-if="relatedHighlights?.length" class="mt-[28px]">
            <h2 class="m-[0_0_12px] font-medium text-[24px] leading-[1.15] tracking-[-.02em]">Research highlights</h2>
            <div class="flex flex-col gap-[8px]">
              <NuxtLink v-for="h in relatedHighlights" :key="h.slug" :to="`/highlights/${h.slug}`"
                class="flex items-baseline gap-3 rounded-[14px] p-[12px_16px] bg-ground hover:bg-pool">
                <span class="text-[14px] text-steel flex-none [font-variant-numeric:tabular-nums]">{{ h.year }}</span>
                <span class="text-[16px] font-medium flex-1 leading-[1.3]">{{ h.title }}</span>
              </NuxtLink>
            </div>
          </div>
        </div>
        <!-- Sidebar -->
        <div>
          <div v-if="relatedNews.length" class="bg-white rounded-[22px] p-[20px] mb-[12px]">
            <h2 class="m-[0_0_8px] text-[14px] font-semibold text-steel">News</h2>
            <NuxtLink v-for="n in relatedNews" :key="n.slug" :to="`/community/news/${n.slug}`" class="block py-[9px] text-[15px] leading-[1.35] text-water border-b border-b-ground last:border-b-0">{{ n.title }}</NuxtLink>
          </div>
          <div v-if="relatedNewsletters?.length" class="bg-white rounded-[22px] p-[20px] mb-[12px]">
            <h2 class="m-[0_0_8px] text-[14px] font-semibold text-steel">Newsletter appearances</h2>
            <NuxtLink v-for="n in relatedNewsletters" :key="n.slug" :to="`/community/newsletter/${n.slug}`" class="block py-[9px] text-[15px] leading-[1.35] text-water border-b border-b-ground last:border-b-0">{{ n.title }}</NuxtLink>
          </div>
          <div v-if="relatedSeminars?.length" class="bg-white rounded-[22px] p-[20px] mb-[12px]">
            <h2 class="m-[0_0_8px] text-[14px] font-semibold text-steel">Cyberseminars</h2>
            <NuxtLink v-for="s in relatedSeminars" :key="s.slug" :to="`/learn-train/cyberseminars`" class="block py-[9px] text-[15px] leading-[1.35] text-water border-b border-b-ground last:border-b-0">{{ s.title }}</NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
