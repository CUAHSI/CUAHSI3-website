<script setup lang="ts">
useHead({
  title: 'Data & Computing',
  meta: [{ name: 'description', content: 'HydroShare, JupyterHub, and the water data tools built for the water science community.' }]
})

// Query all impact entries once, filter per-tool by matching tag below
const { data: allImpact } = await useAsyncData('data-related-impact', () =>
  queryContent('research').where({ published: true }).sort({ date: -1 }).find()
)
function relatedImpact(impactTag: string) {
  return (allImpact.value ?? []).filter(h => h.tags?.includes(impactTag)).slice(0, 2)
}
function fmtDate(d: string) { return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) }

const tools = [
  {
    name: 'HydroShare',
    impactTag: 'hydroshare',
    image: { src: '/site-images/tool-hydroshare-home.jpg', alt: 'The HydroShare home page: "HydroShare is CUAHSI\'s online collaboration environment for sharing data, models, and code", above a photo of a rainbow over forested hills and the heading "Fulfill your Data Management Plan and Formally Publish your Data".' },
    kicker: 'DATA REPOSITORY',
    tagline: 'Publish, share, and collaborate on water data and models with a citable DOI.',
    points: ['Mint DOIs for datasets and models', 'Group spaces for labs and courses', 'Versioning and granular access control'],
    tags: ['Repository', 'DOI', 'Open data'],
    cta: 'Open HydroShare',
    href: 'https://www.hydroshare.org',
  },
  {
    name: 'CUAHSI JupyterHub',
    impactTag: 'jupyterhub',
    image: { src: '/site-images/tool-jupyterhub-notebook.jpg', alt: "A notebook open in CUAHSI JupyterHub: Accessing USGS water data using the dataRetrieval R package, with a photo of a USGS streamgage and a diagram of the package, and the notebook's outline in the side panel." },
    kicker: 'CLOUD COMPUTE',
    tagline: 'Cloud notebooks for water science analysis — no local setup, ready in seconds.',
    points: ['Pre-built water science environments', 'Large-memory options for big runs', 'Share notebooks as HydroShare resources'],
    tags: ['Python', 'R', 'Cloud'],
    cta: 'Launch compute',
    href: 'https://jupyterhub.cuahsi.org',
  },
  {
    name: 'Hydrologic Information System',
    impactTag: 'water-data-services',
    image: { src: '/site-images/tool-his-hydroclient.jpg', alt: 'The HydroClient map after a search around Logan, Utah: clusters of monitoring sites across the valley and mountains.' },
    kicker: 'TIME-SERIES DATA',
    tagline: 'Discover and access national time-series water data — map-based search, standardized WaterOneFlow/WaterML services, and export to common formats.',
    points: ['Map-based discovery by location, variable, and date range', 'WaterOneFlow web services with standardized WaterML output', 'Connects to national observation networks'],
    tags: ['WaterML', 'Time series', 'WaterOneFlow', 'Map', 'Discovery'],
    cta: 'Explore HIS',
    href: 'https://data.cuahsi.org/',
    deprecation: 'This service is being deprecated and replaced by a community-hosted, open-source sensor data management platform — free for member institutions running small sensor deployments. More details coming as the transition takes shape.',
  },
  {
    name: 'MATLAB Online',
    impactTag: 'matlab',
    image: { src: '/site-images/tool-matlab-online.jpg', alt: 'A MATLAB live script that downloads a HydroShare resource, reads its GeoTIFF (Logan.tf), resamples it and draws a 3D surface plot of elevation, open in MATLAB Online.' },
    kicker: 'SOFTWARE ACCESS',
    tagline: 'Free browser-based access to MATLAB — no install, toolboxes included.',
    points: ['Browser-based, nothing to install', 'Common toolboxes included', 'Free to use'],
    tags: ['License', 'Free'],
    cta: 'Learn more',
    href: 'https://matlab.cuahsi.org/',
  },
]
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Data & Computing' }]">
      <template #title>Tools built for water science.</template>
      <template #lead>CUAHSI operates open infrastructure for the water science community — from data publication and cloud computing to national data discovery.</template>
      <div class="flex gap-[8px] flex-wrap items-center">
        <span class="text-[15px] text-steel mr-[4px]">Also here:</span>
        <NuxtLink to="/data-platforms/portals" class="bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">Water data portals</NuxtLink>
        <NuxtLink to="/data-platforms/data-management-guide" class="bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">Data management guide</NuxtLink>
      </div>
    </OwTitle>

    <StatsBand tiles />

    <!-- Tool cards -->
    <div class="mx-auto site-container max-w-site mt-[48px] flex flex-col gap-[16px]">
      <section v-for="(t, i) in tools" :key="t.name" class="bg-white rounded-[28px] p-[20px] min-[900px]:p-[28px] grid grid-cols-[1fr] gap-[28px] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] min-[900px]:gap-[40px] items-center">
        <!-- Text -->
        <div class="min-[900px]:p-[12px_8px]" :class="i % 2 === 1 ? 'order-2' : ''">
          <p class="m-0 inline-block bg-pool rounded-full px-[12px] py-[4px] text-[13px] font-semibold lowercase first-letter:uppercase">{{ t.kicker }}</p>
          <h2 class="m-[14px_0_10px] font-medium text-[clamp(28px,3.2vw,40px)] leading-[1.08] tracking-[-.025em]">{{ t.name }}</h2>
          <p class="m-[0_0_20px] text-[17px] leading-[1.55] text-steel">{{ t.tagline }}</p>
          <ul class="flex flex-col gap-[10px] list-none p-0 m-[0_0_18px]">
            <li v-for="pt in t.points" :key="pt" class="flex items-start gap-3 text-[16px] leading-[1.45]">
              <span class="rounded-full flex-none mt-[8px] w-[7px] h-[7px] bg-water"></span>
              {{ pt }}
            </li>
          </ul>
          <div class="flex gap-[6px] flex-wrap mb-[22px]">
            <span v-for="tag in t.tags" :key="tag" class="text-[13px] font-medium text-steel bg-ground rounded-full px-[10px] py-[4px]">{{ tag }}</span>
          </div>
          <div v-if="t.deprecation" class="rounded-[18px] mb-[22px] bg-[#FFF7ED] p-[16px_18px]">
            <p class="m-[0_0_6px] text-[14px] font-semibold text-[#C2410C]">Service transition planned</p>
            <p class="m-0 text-[15px] leading-[1.5] text-[#7C2D12]">{{ t.deprecation }}</p>
          </div>
          <a :href="t.href" target="_blank" class="inline-block bg-deep text-white rounded-full px-[24px] py-[14px] text-[16px] font-medium hover:bg-water">{{ t.cta }} →</a>
        </div>
        <!-- Screenshot and related stories -->
        <div :class="i % 2 === 1 ? 'order-1' : ''">
          <div class="relative rounded-[20px] overflow-hidden h-[260px] min-[900px]:h-[340px] bg-[repeating-linear-gradient(135deg,#e7eef3_0_14px,#dfe8ee_14px_28px)]">
            <!-- A screenshot of the service, top left (logo and heading) kept in view; the placeholder label until one exists -->
            <img v-if="t.image" :src="t.image.src" :alt="t.image.alt" loading="lazy" class="absolute inset-0 w-full h-full object-cover object-left-top">
            <span v-else class="absolute left-[14px] bottom-[14px] text-[12px] text-steel bg-white px-[10px] py-[5px] rounded-full">SCREENSHOT — {{ t.name.toUpperCase() }}</span>
          </div>
          <div v-if="relatedImpact(t.impactTag).length" class="grid grid-cols-[1fr] gap-[10px] min-[641px]:grid-cols-[1fr_1fr] mt-[10px]">
            <NuxtLink v-for="h in relatedImpact(t.impactTag)" :key="h.slug" :to="`/about/impact/${h.slug}`"
              class="group block rounded-[16px] bg-ground p-[14px_16px] hover:bg-white hover:outline hover:outline-1 hover:outline-[rgba(18,48,63,.15)]">
              <p class="m-[0_0_4px] text-[13px] text-steel">{{ fmtDate(h.date) }}</p>
              <p class="m-0 text-[15px] font-medium leading-[1.35]">{{ h.title }} <span class="text-water">→</span></p>
            </NuxtLink>
          </div>
        </div>
      </section>
    </div>

    <!-- Critical Zone Science -->
    <div class="mx-auto site-container max-w-site mt-[28px]">
      <p class="m-0 text-[17px] leading-[1.55] text-steel">Looking for Critical Zone data or papers? See
        <NuxtLink to="/critical-zone-science" class="text-water font-medium">Critical Zone Science</NuxtLink>, a guide to the Critical Zone Observatories and the Critical Zone Collaborative Network.
      </p>
    </div>

    <!-- Not sure panel -->
    <div class="mx-auto site-container max-w-site mt-[48px]">
      <div class="rounded-[28px] bg-white p-[28px] min-[900px]:p-[40px_48px] flex items-center justify-between gap-[28px] flex-wrap">
        <div>
          <h2 class="m-[0_0_10px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Not sure which tool fits your workflow?</h2>
          <p class="m-0 text-[17px] leading-[1.55] text-steel max-w-[32em]">We can help you find the right platform for your data, compute needs, or research workflow.</p>
        </div>
        <NuxtLink to="/contact#technical" class="flex-none bg-deep text-white rounded-full px-[24px] py-[15px] text-[16px] font-medium hover:bg-water">Technical help →</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style>
.card-lift { transition: transform .18s ease, box-shadow .18s ease; }
.card-lift:hover { transform: translateY(-4px); box-shadow: 0 18px 40px -22px rgba(15,46,68,.35); }
.arrow-row:hover .arr { transform: translateX(5px); }
.arr { transition: transform .18s ease; display: inline-block; }
</style>
