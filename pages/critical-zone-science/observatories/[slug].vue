<script setup lang="ts">
// One page per Critical Zone Observatory (epic CUAHSI/CUAHSI3-website#62; page structure approved on #147, option C).
// The page lists every product tagged with the observatory (CzProductList, `site`) and links to the observatory's pages on the CZO archive.
// A short narrative for the observatory, when one exists, is read from content/critical-zone/<slug>.md (ticket T9) and shown above the list;
// until then the page makes no statement about the observatory beyond what the list and the archive link show.
const OBSERVATORIES = ['boulder', 'calhoun', 'catalina-jemez', 'christina', 'eel', 'iml', 'luquillo', 'reynolds', 'shale-hills', 'sierra']

const route = useRoute()
const slug = String(route.params.slug ?? '')
const known = OBSERVATORIES.includes(slug)
const name = known ? CZ_SITE_NAMES[slug] : ''

// Not found is a flag the template renders, not a thrown error (footgun 6).
const { data: narrative } = known
  ? await useAsyncData(`cz-narrative-${slug}`, () => queryContent('critical-zone').where({ _extension: 'md', slug, published: true }).findOne().catch(() => null))
  : { data: ref(null) }

useHead({
  title: known ? `${name} Critical Zone Observatory · Critical Zone Science` : 'Not found · Critical Zone Science',
  meta: [{ name: 'description', content: known ? `Datasets, papers and reports listed for the ${name} Critical Zone Observatory, each linked to where it lives.` : 'This page was not found.' }]
})
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle v-if="known" :crumbs="[{ label: 'Home', to: '/' }, { label: 'Data & Computing', to: '/data-platforms' }, { label: 'Critical Zone Science', to: '/critical-zone-science' }, { label: name }]">
      <template #title>{{ name }}</template>
      <template #lead>{{ narrative?.summary ?? 'Datasets, papers and reports listed for this observatory, each linking to where it lives today.' }}</template>
      <p class="m-[0_0_16px] inline-block bg-pool rounded-full px-[12px] py-[4px] text-[13px] font-semibold">Critical Zone Observatory</p>
      <div class="flex gap-[8px] flex-wrap items-center">
        <span class="text-[15px] text-steel mr-[4px]">Also:</span>
        <span class="inline-flex flex-wrap items-center gap-x-[8px]"><a :href="`https://czo-archive.criticalzone.org/${slug}/`" target="_blank" rel="noopener" class="bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">this observatory's pages on the CZO archive ↗</a>
        <span class="text-[15px] text-steel">(the archive is being retired, August 2027 at the latest)</span></span>
        <NuxtLink to="/critical-zone-science/datasets" class="bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">All datasets</NuxtLink>
        <NuxtLink to="/critical-zone-science/papers" class="bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">All papers</NuxtLink>
      </div>
    </OwTitle>

    <div v-if="known" class="mx-auto site-container max-w-site">
      <article v-if="narrative" class="ow-prose max-w-[900px] mb-[48px] bg-white rounded-[28px] p-[24px] min-[900px]:p-[40px_48px]">
        <ContentRenderer :value="narrative" />
      </article>
      <CzProductList :site="slug" :label="`${name} products`" />
      <CzSuggest />
    </div>

    <div v-else class="mx-auto site-container max-w-site py-[80px]">
      <h1 class="font-medium text-[40px] leading-[1.05] tracking-[-.03em] m-[0_0_12px]">This page was not found.</h1>
      <p class="text-[17px] leading-[1.55] text-steel">
        <NuxtLink to="/critical-zone-science" class="text-water font-medium">Critical Zone Science</NuxtLink> lists the observatories.
      </p>
    </div>
  </div>
</template>
