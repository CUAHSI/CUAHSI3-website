<script setup lang="ts">
useHead({
  title: 'Critical Zone Science',
  meta: [{ name: 'description', content: 'A guide to the NSF Critical Zone Observatories (2007 to 2020) and the Critical Zone Collaborative Network (2020 on): what they were, and where the data and papers live today.' }]
})

// The numbers in the band come from content/critical-zone/products.json (a bare array, so Nuxt Content wraps it in `body`; footgun 7).
// `transform` keeps only the counts in the page payload: the file itself is large and the page does not show its rows.
const { data: stats } = await useAsyncData('cz-front-stats', () =>
  queryContent('critical-zone').where({ _path: '/critical-zone/products' }).findOne().catch(() => null),
  {
    transform: (file: any) => {
      const rows: any[] = file?._path === '/critical-zone/products' && Array.isArray(file?.body) ? file.body : []
      const added = rows.map(r => r.date_added).filter(Boolean).sort()
      return {
        products: rows.length,
        datasets: rows.filter(r => r.type === 'dataset').length,
        papers: rows.filter(r => r.type === 'paper').length,
        software: rows.filter(r => r.type === 'software' || r.type === 'model').length,
        asOf: added.length ? added[added.length - 1] : null,
      }
    },
  }
)
const nf = (n: number) => n.toLocaleString('en-US')
const asOf = computed(() => stats.value?.asOf
  ? new Date(stats.value.asOf).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  : null)

const band = computed(() => [
  ...(stats.value?.products ? [{ n: nf(stats.value.products), l: 'datasets and papers listed' }] : []),
  { n: '10', l: "Critical Zone Observatories over the program's life" },
  { n: '9', l: 'CZNet thematic clusters, plus the Hub' },
])

// The two programs, under "What the critical zone is" (ticket T9; wording approved by Jordan, 27 November 2026). Ten is the count
// of observatories with an "Established" year on the archive; the archive's own pages say nine, and the text says both.
const programs = [
  {
    kicker: '2007 TO 2020',
    title: 'The Critical Zone Observatories',
    text: "From 2007 the National Science Foundation funded Critical Zone Observatories to study how the parts of the critical zone interact, shape Earth's surface and support life. Ten observatories took part over the program's life, from California to Puerto Rico: three established in 2007, three in 2009, three in 2013 and one in 2014. The program's own pages describe it as nine observatories. It ended in November 2020 and was succeeded by the Critical Zone Collaborative Network.",
  },
  {
    kicker: '2020 ON',
    title: 'The Critical Zone Collaborative Network',
    text: "The Critical Zone Collaborative Network (CZNet) is the next phase of NSF's critical zone research. It has nine thematic clusters, research collaborations working in a wide range of geological, climatic and land-use settings, and a Coordinating Hub, housed at CUAHSI, that provides cyberinfrastructure, data management and community services to the clusters.",
  },
]

// The full lists come before the highlights and lead with their totals, so the highlights below read as a sample of them (Jordan, 16 November 2026).
const lists = computed(() => [
  { to: '/critical-zone-science/papers', kicker: 'PAPERS', title: stats.value ? `${nf(stats.value.papers)} papers` : 'All known papers', go: 'Browse all papers', text: 'Journal articles, books, reports and theses, each linking to where it was published.' },
  { to: '/critical-zone-science/datasets', kicker: 'DATASETS', title: stats.value ? `${nf(stats.value.datasets)} datasets` : 'All known datasets', go: 'Browse all datasets',
    text: `Mostly in HydroShare${stats.value?.software ? `, listed together with ${nf(stats.value.software)} software or model entries` : ''}, each linking to its repository.` },
])

const observatories = ['boulder', 'calhoun', 'catalina-jemez', 'christina', 'eel', 'iml', 'luquillo', 'reynolds', 'shale-hills', 'sierra']
  .map(slug => ({ slug, name: CZ_SITE_NAMES[slug] }))

const places = [
  {
    kicker: 'CZO ARCHIVE',
    title: 'The Critical Zone Observatories',
    text: 'The archive of the NSF Critical Zone Observatories, 2007 to 2020: their data, publications, news and people. It is being retired (August 2027 at the latest).',
    href: 'https://czo-archive.criticalzone.org',
  },
  {
    kicker: 'CZNET',
    title: 'The Critical Zone Collaborative Network',
    text: 'The network that followed the observatories from 2020: the Hub and nine thematic clusters. Its site is also being retired.',
    href: 'https://criticalzone.org',
  },
  {
    kicker: 'DISCOVER',
    title: 'Critical Zone data catalog',
    text: 'A search over Critical Zone datasets. It is being retired along with the other two sites.',
    href: 'https://discover.criticalzone.org',
  },
]
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Data & Computing', to: '/data-platforms' }, { label: 'Critical Zone Science' }]">
      <template #title>Two decades of critical zone research, and where to find it.</template>
      <template #lead>A guide to the NSF Critical Zone Observatories (2007 to 2020) and the Critical Zone Collaborative Network (2020 on): what they were, and where the data and papers live today.</template>
      <img src="/newsletter-images/2026-august/cznet-logo.png" alt="Critical Zone Collaborative Network (CZNet) logo" width="420" height="160"
        class="block w-[210px] max-w-full h-auto bg-white rounded-[14px] p-[10px_14px]">
    </OwTitle>

    <!-- Numbers -->
    <section class="mx-auto site-container max-w-site" aria-label="The Critical Zone program in numbers">
      <div class="grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(3,minmax(0,1fr))] min-[900px]:gap-[16px]">
        <div v-for="s in band" :key="s.l" class="bg-white rounded-[22px] p-[22px] min-[900px]:p-[28px]">
          <p class="m-0 font-medium text-[clamp(34px,4vw,52px)] leading-[1] tracking-[-.035em] [font-variant-numeric:tabular-nums]">{{ s.n }}</p>
          <p class="m-[10px_0_0] text-[15px] min-[900px]:text-[17px] text-steel">{{ s.l }}</p>
        </div>
      </div>
      <p v-if="asOf" class="m-[12px_0_0] text-[14px] text-steel">
        The list ({{ nf(stats!.datasets) }} datasets, {{ nf(stats!.papers) }} papers) is added to in batches; last addition {{ asOf }}.
      </p>
    </section>

    <!-- What the critical zone is, and the two programs (ticket T9; each sentence's source is in agent/reports/261127_cz-narrative-proposal.md) -->
    <div class="mx-auto site-container max-w-site pt-[48px]">
      <h2 class="font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em] m-[0_0_10px]">What the critical zone is</h2>
      <p class="text-[17px] leading-[1.55] text-steel max-w-[40em] m-[0_0_28px]">
        The critical zone is Earth's outer skin: the permeable layer from the tops of the trees to the bottom of the groundwater, where rock,
        soil, water, air and living things interact and shape the land surface. It supports all life on land, and its processes run on time
        scales from seconds to geologic time.
      </p>
      <div class="grid grid-cols-[1fr] gap-[18px] sm:grid-cols-[repeat(2,1fr)]">
        <div v-for="p in programs" :key="p.title" class="bg-white rounded-[22px] p-[22px_24px]">
          <p class="inline-block bg-pool rounded-full px-[12px] py-[4px] text-[13px] font-semibold lowercase first-letter:uppercase m-[0_0_10px]">{{ p.kicker }}</p>
          <h3 class="font-medium text-[21px] leading-[1.2] m-[0_0_8px]">{{ p.title }}</h3>
          <p class="text-[16px] leading-[1.55] text-steel m-0">{{ p.text }}</p>
        </div>
      </div>
    </div>

    <!-- The people (ticket T20): the co-authorship network of content/critical-zone/people.json, laid out by scripts/cz_network.mjs -->
    <div class="mx-auto site-container max-w-site pt-[48px]">
      <h2 class="font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em] m-[0_0_10px]">The people</h2>
      <p class="text-[17px] leading-[1.55] text-steel max-w-[40em] m-[0_0_8px]">
        Each dot is a researcher: a PI or co-PI of a Critical Zone award, or one of the co-authors who worked most often with them. A line
        joins two people who are authors of the same paper, dataset or software on the list. Groups that co-authored with each other tend to
        sit near each other; the distances are not to scale, and the few people with no co-author on the list are not shown.
      </p>
      <p class="text-[15px] leading-[1.5] text-steel max-w-[44em] m-[0_0_20px]">
        Double-click (on a phone, double-tap) a group to zoom in, and again to zoom out. With the keyboard, select the diagram and press Enter; the arrow keys move
        between groups and Escape returns to the whole network.
      </p>
      <CzNetwork />
    </div>

    <!-- The full lists -->
    <div class="mx-auto site-container max-w-site pt-[48px]">
      <h2 class="font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em] m-[0_0_10px]">The full list</h2>
      <p class="text-[17px] leading-[1.55] text-steel max-w-[40em] m-[0_0_28px]">
        Every known dataset and paper in one table you can search, filter by observatory and sort, each linking to where it lives.
      </p>
      <div class="grid grid-cols-[1fr] gap-[18px] sm:grid-cols-[repeat(2,1fr)]">
        <NuxtLink v-for="l in lists" :key="l.to" :to="l.to"
          class="group block bg-white rounded-[22px] p-[22px_24px] hover:bg-ground">
          <p class="inline-block bg-pool rounded-full px-[12px] py-[4px] text-[13px] font-semibold lowercase first-letter:uppercase m-[0_0_10px]">{{ l.kicker }}</p>
          <p class="font-medium text-[34px] leading-[1.05] tracking-[-.025em] m-[0_0_8px]">{{ l.title }}</p>
          <p class="text-[16px] leading-[1.55] text-steel m-[0_0_12px]">{{ l.text }}</p>
          <p class="text-[15px] font-medium text-water m-0">{{ l.go }} →</p>
        </NuxtLink>
      </div>
    </div>

    <!-- The most used: a sample of the full lists -->
    <CzHighlights />

    <!-- The observatories -->
    <div class="mx-auto site-container max-w-site pt-[48px]">
      <h2 class="font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em] m-[0_0_10px]">The observatories</h2>
      <p class="text-[17px] leading-[1.55] text-steel max-w-[40em] m-[0_0_20px]">
        The datasets, papers and reports listed for each of the ten Critical Zone Observatories.
      </p>
      <ul class="list-none p-0 m-0 flex flex-wrap gap-[10px]">
        <li v-for="o in observatories" :key="o.slug">
          <NuxtLink :to="`/critical-zone-science/observatories/${o.slug}`"
            class="inline-block bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">{{ o.name }}</NuxtLink>
        </li>
      </ul>
    </div>

    <!-- The network -->
    <div class="mx-auto site-container max-w-site pt-[48px]">
      <h2 class="font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em] m-[0_0_10px]">The network</h2>
      <p class="text-[17px] leading-[1.55] text-steel max-w-[40em] m-[0_0_20px]">
        The datasets, papers and software listed for the Critical Zone Collaborative Network's Hub and nine thematic clusters.
      </p>
      <NuxtLink to="/critical-zone-science/network" class="inline-block bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">The Critical Zone Collaborative Network →</NuxtLink>
    </div>

    <!-- Where the work lives now -->
    <div class="mx-auto site-container max-w-site py-[64px]">
      <h2 class="font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em] m-[0_0_10px]">Where the work lives today</h2>
      <p class="text-[17px] leading-[1.55] text-steel max-w-[40em] m-[0_0_28px]">
        The original sites remain the place to look for now. All three are being retired, the last by August 2027 at the latest.
      </p>
      <div class="grid grid-cols-[1fr] gap-[18px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
        <a v-for="p in places" :key="p.href" :href="p.href" target="_blank" rel="noopener"
          class="group block bg-white rounded-[22px] p-[22px_24px] hover:bg-ground">
          <p class="inline-block bg-pool rounded-full px-[12px] py-[4px] text-[13px] font-semibold m-[0_0_10px]">{{ p.kicker }}</p>
          <p class="font-medium text-[21px] leading-[1.2] m-[0_0_8px]">{{ p.title }} <span class="text-water">→</span></p>
          <p class="text-[16px] leading-[1.55] text-steel m-0">{{ p.text }}</p>
        </a>
      </div>
      <NuxtLink to="/critical-zone-science/about" class="inline-block mt-[28px] bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">About this section and CUAHSI's role →</NuxtLink>
    </div>

    <!-- Missing something -->
    <div class="mx-auto site-container max-w-site pb-[80px]">
      <div class="rounded-[28px] bg-white p-[28px] min-[900px]:p-[40px_48px] flex items-center justify-between gap-[32px] flex-wrap">
        <div>
          <h2 class="font-medium text-[28px] leading-[1.1] tracking-[-.02em] m-[0_0_10px]">Know of something missing?</h2>
          <p class="text-[17px] leading-[1.55] text-steel max-w-[36em] m-0">Email the title, a DOI or link, and the award or observatory to <a href="mailto:help@cuahsi.org" class="text-water font-medium">help@cuahsi.org</a>, and it will be considered for the list.</p>
        </div>
      </div>
    </div>
  </div>
</template>
