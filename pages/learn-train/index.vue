<script setup lang="ts">
useHead({ title: 'Learn & Train' })

const { data: programs } = await useAsyncData('lt-programs', () =>
  queryContent('programs').where({ published: true }).sort({ title: 1 }).find()
)
// The program cards in the order Jordan set (19 December 2026); a program not listed follows, by title
const programOrder = ['summer-institute', 'virtual-university', 'snow-field-school', 'skills-certificate-pilot', 'watersofthack']
const orderedPrograms = computed(() => {
  const rank = (slug: string) => { const i = programOrder.indexOf(slug); return i === -1 ? programOrder.length : i }
  return [...(programs.value ?? [])].sort((a, b) => rank(a.slug) - rank(b.slug))
})

const extras = [
  { tag: 'ONLINE MODULES', name: 'HydroLearn', desc: '60+ peer-reviewed learning modules on water science and water resources, free and open-access.', cta: 'Explore HydroLearn', to: 'https://www.hydrolearn.org', external: true },
  { tag: 'FELLOWSHIPS', name: 'HydroInformatics Innovation Fellowship', desc: 'Seed funding for graduate students and postdocs developing innovative water informatics tools and datasets.', cta: 'See funding opportunities', to: '/community/jobs', external: false },
  { tag: 'WORKSHOPS', name: 'Campus Visits & Workshops', desc: 'Bring CUAHSI tools, training, and expertise to your institution through a structured engagement program.', cta: 'Learn about campus visits', to: '/community/campus-visits', external: false },
]
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Learn & Train' }]">
      <template #title>Training for every stage of a water science career.</template>
      <template #lead>From first-year graduate students to senior faculty, CUAHSI offers field schools, online courses, summer institutes, fellowships, and free recordings — open to all.</template>
    </OwTitle>

    <StatsBand />

    <p class="mx-auto site-container max-w-site m-[14px_auto_0] text-[14px] leading-[1.5] text-steel">
      Programs are described on this page. When a session has a date, it also appears on
      <NuxtLink to="/community/events" class="text-water font-medium">Community → Events</NuxtLink>, with registration.
    </p>

    <!-- Featured cyberseminar -->
    <section class="mx-auto site-container max-w-site mt-[48px]">
      <div class="bg-white rounded-[28px] p-[20px] min-[900px]:p-[28px] grid grid-cols-[1fr] gap-[28px] items-center min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] min-[900px]:gap-[40px]">
        <div class="min-[900px]:p-[12px_8px]">
          <p class="m-0 inline-block bg-pool rounded-full px-[12px] py-[4px] text-[13px] font-semibold">Cyberseminar archive</p>
          <h2 class="m-[14px_0_12px] font-medium text-[clamp(28px,3.2vw,40px)] leading-[1.08] tracking-[-.025em]">350+ free recordings on water science.</h2>
          <p class="m-[0_0_22px] text-[17px] leading-[1.55] text-steel">Virtual presentations, panels, and hands-on demos on timely topics — from USGS water data APIs to machine learning for streamflow forecasting. All free, all archived.</p>
          <NuxtLink to="/learn-train/cyberseminars" class="inline-block bg-deep text-white rounded-full px-[24px] py-[14px] text-[16px] font-medium hover:bg-water">Browse the archive →</NuxtLink>
        </div>
        <!-- The whole picture is a link to the archive, same as the button beside it (it used to be a dead picture with a play button) -->
        <NuxtLink to="/learn-train/cyberseminars" aria-label="Browse the cyberseminar archive"
          class="relative rounded-[20px] overflow-hidden flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white h-[260px] min-[900px]:h-[320px] bg-[linear-gradient(155deg,#12303F,#1F6FB2)] group">
          <div class="rounded-full bg-white flex items-center justify-center w-[64px] h-[64px] transition-transform group-hover:scale-110">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 20 20"><polygon points="7,4 17,10 7,16" fill="#12303F"/></svg>
          </div>
          <span class="absolute left-[16px] top-[16px] text-[13px] font-semibold text-white bg-[rgba(0,0,0,.22)] px-[10px] py-[4px] rounded-full">CYBERSEMINAR ARCHIVE</span>
        </NuxtLink>
      </div>
    </section>

    <!-- Programs (structured, recurring — content-driven) -->
    <section id="programs" class="mx-auto site-container max-w-site mt-[64px] scroll-mt-[110px]">
      <div class="flex justify-between items-end gap-6 mb-[22px] flex-wrap">
        <div>
          <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Structured, recurring opportunities.</h2>
          <p class="m-[10px_0_0] text-[17px] leading-[1.55] text-steel max-w-[36em]">Annual cohort-based programs with their own application cycle, eligibility, and track record.</p>
        </div>
        <NuxtLink to="/learn-train/archive" class="bg-white rounded-full px-[18px] py-[10px] text-[15px] font-medium hover:bg-pool">Full workshop archive →</NuxtLink>
      </div>
      <div class="grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
        <NuxtLink v-for="p in orderedPrograms" :key="p.slug" :to="`/learn-train/programs/${p.slug}`" class="group bg-white flex flex-col rounded-[22px] overflow-hidden">
          <!-- The program's picture (composables/useProgramPhotos.ts), where there is one (programs have no image field yet) -->
          <div v-if="programPhotos[p.slug]" class="relative h-[190px] overflow-hidden">
            <img :src="programPhotos[p.slug].src" alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" :style="`object-position:${programPhotos[p.slug].position}`">
            <!-- The credit is visible but kept out of the link's name (the program page gives it with the caption) -->
            <span aria-hidden="true" class="absolute top-[10px] right-[10px] bg-[rgba(18,48,63,.72)] text-white rounded-full px-[9px] py-[3px] text-[12px] leading-[1.3]">{{ programPhotos[p.slug].credit }}</span>
          </div>
          <div class="flex flex-col flex-1 p-[22px_24px_22px]">
            <span v-if="p.abbreviation" class="self-start bg-pool rounded-full px-[10px] py-[3px] text-[13px] font-semibold">{{ p.abbreviation }}</span>
            <span class="block m-[12px_0_8px] font-medium text-[21px] leading-[1.2] group-hover:text-water">{{ p.title }}</span>
            <span class="block flex-1 mb-[16px] text-[15px] leading-[1.5] text-steel">{{ p.excerpt }}</span>
            <span class="flex items-center justify-between gap-3">
              <span class="text-[14px] text-steel">{{ p.season }}</span>
              <span class="text-[15px] font-medium text-water whitespace-nowrap">Learn more →</span>
            </span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- Other ways to learn -->
    <section class="mx-auto site-container max-w-site mt-[64px]">
      <h2 class="m-[0_0_22px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Open-access learning and support.</h2>
      <div class="grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
        <div v-for="e in extras" :key="e.name">
          <a v-if="e.external" :href="e.to" target="_blank" rel="noopener" class="group h-full bg-white flex flex-col rounded-[22px] p-[22px_24px]">
            <span class="self-start bg-pool rounded-full px-[10px] py-[3px] text-[13px] font-semibold">{{ e.tag }}</span>
            <span class="block m-[12px_0_8px] font-medium text-[21px] leading-[1.2] group-hover:text-water">{{ e.name }}</span>
            <span class="block flex-1 mb-[16px] text-[15px] leading-[1.5] text-steel">{{ e.desc }}</span>
            <span class="text-[15px] font-medium text-water">{{ e.cta }} →</span>
          </a>
          <NuxtLink v-else :to="e.to" class="group h-full bg-white flex flex-col rounded-[22px] p-[22px_24px]">
            <span class="self-start bg-pool rounded-full px-[10px] py-[3px] text-[13px] font-semibold">{{ e.tag }}</span>
            <span class="block m-[12px_0_8px] font-medium text-[21px] leading-[1.2] group-hover:text-water">{{ e.name }}</span>
            <span class="block flex-1 mb-[16px] text-[15px] leading-[1.5] text-steel">{{ e.desc }}</span>
            <span class="text-[15px] font-medium text-water">{{ e.cta }} →</span>
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
