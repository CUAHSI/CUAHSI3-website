<script setup lang="ts">
// The directory of graduate programs in water science: one table, from content/graduate-programs/programs.json
// (an array; Nuxt Content wraps a bare array in `.body`, so it is unwrapped here: CLAUDE.md footgun 7).
// Each row carries a "last reviewed" date; staff review the list once a year.
useHead({
  title: 'Graduate programs in water science',
  meta: [{ name: 'description', content: 'A directory of university graduate programs in water science, by degree, reviewed every year.' }]
})

type Row = { institution: string; programs: string; degrees: string[]; url?: string; last_reviewed?: string; member_institution?: string | null }
const { data } = await useAsyncData('graduate-programs-json', () =>
  queryContent('graduate-programs').where({ _extension: 'json' }).findOne().catch(() => null)
)
const rows = computed<Row[]>(() => (Array.isArray(data.value?.body) ? data.value.body : []) as Row[])
// a row at a CUAHSI member is shaded and labelled, as on the job board; the row's member_institution names the registry entry
// (composables/useMembers.ts). No name match here: a row without the field is shown as not a member
const { declaredMember } = await useMembers()
const isMember = (r: Row) => declaredMember(r.member_institution) === true

const levels = [
  { key: 'all', label: 'All degrees' },
  { key: 'masters', label: "Master's" },
  { key: 'phd', label: 'Ph.D.' },
  { key: 'undergraduate', label: 'Undergraduate' },
  { key: 'professional', label: 'Other / professional' },
]
const degreeLabel = (k: string) => levels.find(l => l.key === k)?.label ?? k

const query = ref('')
const level = ref('all')
const filtered = computed(() => rows.value.filter(r =>
  (level.value === 'all' || r.degrees.includes(level.value)) &&
  (!query.value || (r.institution + ' ' + r.programs).toLowerCase().includes(query.value.toLowerCase()))
))
// one row per program, so an institution can have several rows; the count is of institutions
const institutionCount = computed(() => new Set(filtered.value.map(r => r.institution)).size)
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Learn & Train', to: '/learn-train' }, { label: 'Graduate programs' }]">
      <template #title>Find a graduate program in water science.</template>
      <template #lead>Many universities have no hydrology department, which makes it hard to know where to start. This is a starting point: programs by institution and degree. We review each row every year; rows without a date have not been reviewed yet.</template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <div v-if="rows.length">
        <div class="flex items-center justify-between gap-4 flex-wrap mb-4">
          <p class="m-0 text-[15px] font-semibold text-steel">Institutions</p>
          <input v-model="query" type="text" aria-label="Search institutions and programs" placeholder="Search institutions or programs…"
            class="bg-white rounded-full px-[18px] py-[11px] text-[15px] w-[300px] max-w-full border border-steel outline-offset-2" />
        </div>
        <div class="flex gap-[6px] flex-wrap mb-5">
          <FilterChip v-for="l in levels" :key="l.key" variant="navy" :active="level === l.key" @click="level = l.key">{{ l.label }}</FilterChip>
        </div>
        <p class="text-[14px] text-steel mb-4" role="status" aria-live="polite">{{ institutionCount }} institution{{ institutionCount === 1 ? '' : 's' }}</p>

        <div role="table" aria-label="Graduate programs by institution" class="bg-white rounded-[22px] overflow-hidden">
          <div role="row" class="hidden min-[900px]:grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,1.4fr)_72px] gap-[16px] p-[14px_22px] border-b border-b-[rgba(18,48,63,.12)]">
            <p role="columnheader" class="m-0 text-[14px] font-semibold text-steel">Institution</p>
            <p role="columnheader" class="m-0 text-[14px] font-semibold text-steel">Programs</p>
            <p role="columnheader" class="m-0 text-[14px] font-semibold text-steel">Degrees</p>
            <p role="columnheader" class="m-0 text-[14px] font-semibold text-steel">Reviewed</p>
          </div>
          <div class="divide-y divide-[rgba(18,48,63,.12)]">
          <div v-for="r in filtered" :key="r.institution + '|' + r.programs" role="row" class="grid grid-cols-[minmax(0,1fr)] gap-[6px] p-[16px_22px] min-[900px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,1.4fr)_72px] min-[900px]:gap-[16px] items-baseline" :class="isMember(r) ? 'bg-[#EEF6FC]' : ''">
            <p role="cell" class="m-0 text-[16px] font-medium leading-[1.35]">{{ r.institution }}<template v-if="isMember(r)"> <span class="inline-block align-[1px] font-semibold text-[12px] leading-[normal] px-[9px] py-[2px] rounded-full bg-pool whitespace-nowrap">CUAHSI member</span></template></p>
            <p role="cell" class="m-0 text-[15px] leading-[1.45] text-[#24414F]">
              <a v-if="r.url" :href="r.url" target="_blank" rel="noopener" class="hover:text-water">{{ r.programs }} <span class="text-water">↗</span></a>
              <span v-else>{{ r.programs }}</span>
            </p>
            <p role="cell" class="m-0 text-[14px] leading-[1.5] text-steel">{{ r.degrees.length ? r.degrees.map(degreeLabel).join(' · ') : 'Degrees not listed' }}</p>
            <p role="cell" class="m-0 text-[14px] text-steel whitespace-nowrap [font-variant-numeric:tabular-nums]"><template v-if="r.last_reviewed"><span class="min-[900px]:hidden">Reviewed </span>{{ fmtDate(r.last_reviewed) }}</template></p>
          </div>
          </div>
        </div>
        <p v-if="!filtered.length" class="text-[15px] text-steel p-[20px_0]">No institutions match.</p>
      </div>
      <p v-else class="text-[17px] leading-[1.55] text-steel max-w-[36em]">The directory is being compiled and will appear here soon.</p>

      <p class="mt-[28px] text-[16px] leading-[1.55] text-steel max-w-[40em]">
        Know of a program that is missing or out of date?
        <NuxtLink to="/contact" class="text-water font-medium">Tell us →</NuxtLink>
      </p>
    </div>
  </div>
</template>
