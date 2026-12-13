<script setup lang="ts">
// The catalog of water data portals: one table, from content/data-portals/portals.json (an array; Nuxt Content wraps a
// bare array in `.body`, so it is unwrapped here: CLAUDE.md footgun 7). Short columns only: name, owner, scope, link.
useHead({
  title: 'Water data portals',
  meta: [{ name: 'description', content: 'A catalog of water data portals: who runs them, what they cover, and where to find them.' }]
})

type Row = { name: string; owner?: string; scope?: string; url: string; last_reviewed?: string }
const { data } = await useAsyncData('data-portals-json', () =>
  queryContent('data-portals').where({ _extension: 'json' }).findOne().catch(() => null)
)
const rows = computed<Row[]>(() => (Array.isArray(data.value?.body) ? data.value.body : []) as Row[])

// Order: portals with a global scope first, then the USA, then every other scope alphabetically (portals with no scope last);
// within the same scope, by portal name. The order does not depend on the order of the rows in the file.
const same = (a?: string, b?: string) => (a ?? '').localeCompare(b ?? '', 'en', { sensitivity: 'base' })
const scopeRank = (s?: string) => { const t = (s ?? '').trim().toLowerCase(); return t === 'global' ? 0 : t === 'usa' ? 1 : t ? 2 : 3 }
const sorted = computed(() => [...rows.value].sort((a, b) => scopeRank(a.scope) - scopeRank(b.scope) || (scopeRank(a.scope) === 2 ? same(a.scope, b.scope) : 0) || same(a.name, b.name)))

const query = ref('')
const filtered = computed(() => sorted.value.filter(r =>
  !query.value || (r.name + ' ' + (r.owner ?? '') + ' ' + (r.scope ?? '')).toLowerCase().includes(query.value.toLowerCase())
))
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Data & Computing', to: '/data-platforms' }, { label: 'Water data portals' }]">
      <template #title>Where to find water data.</template>
      <template #lead>A catalog of portals that publish water data: who runs each one, what it covers, and a link. We review each entry every year; entries without a date have not been reviewed yet.</template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <div v-if="rows.length">
        <div class="flex items-end justify-between gap-4 flex-wrap mb-[14px]">
          <p class="m-0 text-[15px] font-semibold text-steel">Portals</p>
          <input v-model="query" type="text" aria-label="Search portals" placeholder="Search by name, owner or place…"
            class="bg-white rounded-full px-[18px] py-[11px] text-[15px] w-[300px] max-w-full border border-steel outline-offset-2" />
        </div>
        <p class="text-[14px] text-steel mb-4" role="status" aria-live="polite">{{ filtered.length }} portal{{ filtered.length === 1 ? '' : 's' }}</p>

        <div role="table" aria-label="Water data portals" class="bg-white rounded-[22px] overflow-hidden">
          <div role="row" class="hidden min-[900px]:grid grid-cols-[minmax(0,3fr)_minmax(0,2.4fr)_minmax(0,1.6fr)_auto] gap-[16px] p-[14px_22px] border-b border-b-[rgba(18,48,63,.12)]">
            <p role="columnheader" class="m-0 text-[14px] font-semibold text-steel">Portal</p>
            <p role="columnheader" class="m-0 text-[14px] font-semibold text-steel">Owner</p>
            <p role="columnheader" class="m-0 text-[14px] font-semibold text-steel">Scope</p>
            <p role="columnheader" class="m-0 text-[14px] font-semibold text-steel">Reviewed</p>
          </div>
          <div class="divide-y divide-[rgba(18,48,63,.12)]">
          <div v-for="(r, i) in filtered" :key="r.name + '|' + i" role="row" class="grid grid-cols-[minmax(0,1fr)] gap-[6px] p-[16px_22px] min-[900px]:grid-cols-[minmax(0,3fr)_minmax(0,2.4fr)_minmax(0,1.6fr)_auto] min-[900px]:gap-[16px] items-baseline">
            <p role="cell" class="m-0 text-[16px] font-medium leading-[1.35]">
              <a :href="r.url" target="_blank" rel="noopener" class="hover:text-water">{{ r.name }} <span class="text-water">↗</span></a>
            </p>
            <p role="cell" class="m-0 text-[15px] leading-[1.45] text-steel"><template v-if="r.owner"><span class="text-[13px] min-[900px]:hidden">Owner: </span>{{ r.owner }}</template></p>
            <p role="cell" class="m-0 text-[14px] leading-[1.5] text-steel"><span v-if="r.scope" class="min-[900px]:hidden">Scope: </span>{{ r.scope ?? '' }}</p>
            <p role="cell" class="m-0 text-[14px] text-steel whitespace-nowrap [font-variant-numeric:tabular-nums]"><template v-if="r.last_reviewed"><span class="min-[900px]:hidden">Reviewed </span>{{ fmtDate(r.last_reviewed) }}</template></p>
          </div>
          </div>
        </div>
        <p v-if="!filtered.length" class="text-[15px] text-steel p-[20px_0]">No portals match.</p>
      </div>
      <p v-else class="text-[17px] leading-[1.55] text-steel max-w-[36em]">The catalog is being compiled and will appear here soon.</p>

      <p class="mt-[28px] text-[16px] leading-[1.55] text-steel max-w-[40em]">
        Run a portal that is missing, or see something out of date?
        <NuxtLink to="/contact" class="text-water font-medium">Tell us →</NuxtLink>
      </p>
    </div>
  </div>
</template>
