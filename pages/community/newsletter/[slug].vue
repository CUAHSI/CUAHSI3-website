<script setup lang="ts">
const route = useRoute()

const { data: issue } = await useAsyncData(`newsletter-${route.params.slug}`, () =>
  queryContent('newsletter').where({ slug: route.params.slug, published: true }).findOne().catch(() => null)
)

const notFound = computed(() => !issue.value)
// A missing slug answers 404 on the server, so the prerender writes no page for a broken link and check-links.mjs reports it
if (import.meta.server && notFound.value) setResponseStatus(useRequestEvent(), 404)

useHead({
  title: computed(() => notFound.value ? 'Not found' : issue.value?.title),
  meta: [{ name: 'description', content: computed(() => issue.value?.summary ?? '') }]
})

// Resolve people_mentioned from full-team.json — the single source of truth for all staff.
// Individual .md files in content/team/ only exist for some staff; full-team.json has everyone.
const { data: fullTeamData } = await useAsyncData('full-team-nl', () =>
  queryContent('team').where({ _extension: 'json' }).findOne().catch(() => null)
)
const people = computed(() => {
  const slugs: string[] = issue.value?.people_mentioned ?? []
  if (!slugs.length) return []
  const allStaff: any[] = Array.isArray(fullTeamData.value?.body) ? fullTeamData.value.body : []
  return slugs
    .map(slug => allStaff.find((p: any) => p.slug === slug))
    .filter(Boolean)
})

// Events mentioned in this issue (via newsletter_source back-reference)
const { data: relatedEvents } = await useAsyncData(`nl-events-${route.params.slug}`, () =>
  queryContent('events')
    .where({ published: true, newsletter_source: { $contains: route.params.slug as string } })
    .sort({ start: 1 })
    .find()
)

// Adjacent issues for prev/next
const { data: allIssues } = await useAsyncData('nl-all', () =>
  queryContent('newsletter').where({ published: true }).sort({ date: -1 }).find()
)
const idx = computed(() => allIssues.value?.findIndex(i => i.slug === route.params.slug) ?? -1)
const prevIssue = computed(() => allIssues.value?.[idx.value + 1] ?? null)
const nextIssue = computed(() => allIssues.value?.[idx.value - 1] ?? null)

// Each h4 and the blocks after it, up to the next heading, go in one <div class="nl-sub"> so the CSS can indent
// what sits under a sub-heading (global.css); the issue file stays plain markdown.
const issueGrouped = computed(() => {
  const doc = issue.value
  const children: any[] = doc?.body?.children ?? []
  if (!children.some(c => c.tag === 'h4')) return doc
  const out: any[] = []
  let group: any = null
  for (const c of children) {
    if (c.tag === 'h4') {
      group = { type: 'element', tag: 'div', props: { class: 'nl-sub' }, children: [c] }
      out.push(group)
    } else if (group && !/^h[1-3]$/.test(c.tag ?? '')) {
      group.children.push(c)
    } else {
      group = null
      out.push(c)
    }
  }
  return { ...doc, body: { ...doc.body, children: out } }
})

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="font-dm text-deep">
    <!-- Not found state -->
    <div v-if="notFound" class="mx-auto text-center max-w-[720px] p-[80px_20px]">
      <p class="m-[0_0_12px] text-[15px] text-steel">404</p>
      <h1 class="m-[0_0_12px] text-[28px] font-medium">Page not found</h1>
      <p class="m-[0_0_24px] text-[17px] text-steel">That newsletter issue doesn't exist.</p>
      <NuxtLink to="/community/newsletter" class="text-[15px] font-medium text-water">← Back to the newsletter archive</NuxtLink>
    </div>

    <div v-else-if="issue" class="mx-auto site-container max-w-site">
      <div class="grid gap-[24px] min-[900px]:gap-[32px] pt-[20px] min-[900px]:pt-[28px] grid-cols-[1fr] min-[900px]:grid-cols-[minmax(0,1fr)_300px]">

        <!-- Main content -->
        <article class="min-w-0">
          <nav aria-label="Breadcrumb" class="text-[14px] text-steel">
            <ol class="list-none m-0 p-0 flex flex-wrap items-center gap-x-[8px] gap-y-[2px]">
              <li class="flex items-center gap-x-[8px]"><NuxtLink to="/" class="hover:text-water">Home</NuxtLink><span aria-hidden="true">›</span></li>
              <li class="flex items-center gap-x-[8px]"><NuxtLink to="/community" class="hover:text-water">Community</NuxtLink><span aria-hidden="true">›</span></li>
              <li class="flex items-center gap-x-[8px]"><NuxtLink to="/community/newsletter" class="hover:text-water">Newsletter</NuxtLink><span aria-hidden="true">›</span></li>
              <li aria-current="page" class="max-w-[24em] truncate">{{ issue.title }}</li>
            </ol>
          </nav>

          <p class="m-[16px_0_0] text-[15px] text-steel">{{ fmtDate(issue.date) }}</p>
          <h1 class="m-[8px_0_0] font-medium text-[clamp(34px,5vw,52px)] leading-[1.05] tracking-[-.03em]">{{ issue.title }}</h1>
          <p class="m-[14px_0_0] text-[19px] leading-[1.5] text-steel">{{ issue.summary }}</p>

          <div class="flex flex-wrap gap-[6px] mt-[16px]">
            <span v-for="t in issue.topics" :key="t"
              class="text-[13px] font-semibold px-[10px] py-[3px] rounded-full bg-white">
              {{ t.replace(/-/g,' ') }}
            </span>
          </div>

          <!-- Rendered markdown body -->
          <div class="mt-[24px] bg-white rounded-[22px] p-[24px] min-[900px]:p-[36px_40px]">
            <ContentRenderer :value="issueGrouped" class="newsletter-prose" />
          </div>

          <!-- Prev/next -->
          <div class="flex justify-between gap-[16px] mt-[24px]">
            <NuxtLink v-if="prevIssue" :to="`/community/newsletter/${prevIssue.slug}`"
              class="text-[15px] font-medium text-water">
              ← {{ prevIssue.title }}
            </NuxtLink>
            <span v-else></span>
            <NuxtLink v-if="nextIssue" :to="`/community/newsletter/${nextIssue.slug}`"
              class="text-[15px] font-medium text-water text-right">
              {{ nextIssue.title }} →
            </NuxtLink>
          </div>
        </article>

        <!-- Sidebar -->
        <aside class="flex flex-col gap-[16px] min-[900px]:pt-[150px]">

          <!-- People mentioned -->
          <div v-if="people?.length" class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">People in this issue</p>
            <template v-for="person in people" :key="person.slug">
            <NuxtLink v-if="person.has_profile"
              :key="`person-link-${person.slug}`"
              :to="`/about/team/${person.slug}`"
              class="flex items-start gap-[10px] p-[8px_0] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0">
              <div :style="`width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:500;flex-shrink:0;background:${person._contentType==='board'?'#EEF2FF':person._contentType==='community'?'#FFF7ED':'#F0FDF4'};color:${person._contentType==='board'?'#4338CA':person._contentType==='community'?'#C2410C':'#166534'};`">
                {{ person.name.split(' ').map((n:string) => n[0]).join('').slice(0,2) }}
              </div>
              <div class="flex-1">
                <p class="m-[0_0_1px] text-[15px] font-medium">{{ person.name }} <span class="text-water">→</span></p>
                <p class="m-0 text-[13px] text-steel">{{ person.role }}</p>
              </div>
            </NuxtLink>
            <div v-else :key="`person-div-${person.slug}`"
              class="flex items-start gap-[10px] p-[8px_0] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0">
              <div :style="`width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:500;flex-shrink:0;background:${person._contentType==='board'?'#EEF2FF':person._contentType==='community'?'#FFF7ED':'#F0FDF4'};color:${person._contentType==='board'?'#4338CA':person._contentType==='community'?'#C2410C':'#166534'};`">
                {{ person.name.split(' ').map((n:string) => n[0]).join('').slice(0,2) }}
              </div>
              <div>
                <p class="m-[0_0_1px] text-[15px] font-medium">{{ person.name }}</p>
                <p class="m-0 text-[13px] text-steel">{{ person.role }}</p>
                <p v-if="person.institution" class="m-0 text-[13px] text-steel">{{ person.institution }}</p>
              </div>
            </div>
            </template>
          </div>

          <!-- Topics -->
          <div class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Topics</p>
            <div class="flex flex-col gap-[4px]">
              <span v-for="t in issue.topics" :key="t"
                class="text-[15px]">
                {{ t.replace(/-/g,' ') }}
              </span>
            </div>
          </div>

          <!-- Events mentioned -->
          <div v-if="relatedEvents?.length" class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Events in this issue</p>
            <NuxtLink v-for="event in relatedEvents" :key="event.slug"
              :to="`/community/events/${event.slug}`"
              class="group block p-[10px_0] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0">
              <div class="flex items-start justify-between gap-[6px]">
                <p class="m-0 text-[15px] font-medium leading-[1.35] flex-1 group-hover:text-water">{{ event.title }}</p>
                <span :style="`font-size:10px;padding:1px 6px;border-radius:99px;flex-shrink:0;background:${event.type==='deadline'?'#FEF9C3':event.type==='webinar'?'#E1F5EE':event.type==='workshop'?'#EDE9FE':'#EFF6FF'};color:${event.type==='deadline'?'#854D0E':event.type==='webinar'?'#0F6E56':event.type==='workshop'?'#5B21B6':'#1E40AF'};`">
                  {{ event.type }}
                </span>
              </div>
              <p class="m-[3px_0_0] text-[14px] text-steel">
                {{ eventDay(event.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) }}
                <span v-if="event.location?.city"> · {{ event.location.city }}</span>
                <span v-else-if="event.location?.mode === 'virtual'"> · Virtual</span>
                <span class="text-water ml-[4px]">→</span>
              </p>
            </NuxtLink>
          </div>

          <!-- Other issues -->
          <div class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Other issues</p>
            <div class="flex flex-col gap-[6px]">
              <NuxtLink v-if="prevIssue" :to="`/community/newsletter/${prevIssue.slug}`"
                class="text-[15px] text-water">
                ← {{ fmtDate(prevIssue.date) }}
              </NuxtLink>
              <NuxtLink v-if="nextIssue" :to="`/community/newsletter/${nextIssue.slug}`"
                class="text-[15px] text-water">
                {{ fmtDate(nextIssue.date) }} →
              </NuxtLink>
            </div>
          </div>

          <!-- Original Mailchimp link -->
          <div v-if="issue.mailchimp_url" class="bg-pool rounded-[22px] p-[18px_22px]">
            <p class="m-[0_0_4px] text-[14px] font-semibold text-[#33505F]">Original version</p>
            <a :href="issue.mailchimp_url" target="_blank" rel="noopener"
              class="text-[15px] font-medium text-deep hover:underline [word-break:break-all]">
              Mailchimp archive ↗
            </a>
          </div>
        </aside>

      </div>
    </div>
  </div>
</template>
