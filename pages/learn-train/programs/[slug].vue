<script setup lang="ts">
const route = useRoute()
const slug = route.params.slug as string
const { data: program } = await useAsyncData(`program-${slug}`, () =>
  queryContent('programs').where({ slug, published: true }).findOne().catch(() => null)
)
const notFound = computed(() => !program.value)
useHead({ title: computed(() => program.value ? program.value.title : 'Not found') })
// no banner for a picture marked card-only (banner: false): its page shows it in the text
const photo = computed(() => programPhotos[slug]?.banner === false ? undefined : programPhotos[slug])
</script>
<template>
  <div class="font-dm text-deep">
    <div v-if="notFound" class="mx-auto text-center max-w-[720px] p-[80px_40px]">
      <NuxtLink to="/learn-train#programs" class="text-[15px] font-medium text-water">← Back to Learn & Train</NuxtLink>
    </div>
    <div v-else-if="program">
      <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Learn & Train', to: '/learn-train#programs' }, { label: program.title }]">
        <template #title>{{ program.title }}</template>
        <template #lead>{{ program.excerpt }}</template>
        <div class="flex gap-[6px] flex-wrap">
          <span v-if="program.abbreviation" class="bg-pool rounded-full px-[12px] py-[5px] text-[14px] font-semibold">{{ program.abbreviation }}</span>
          <span v-if="program.season" class="bg-white rounded-full px-[12px] py-[5px] text-[14px] font-medium">{{ program.season }}</span>
          <span v-for="a in program.audience" :key="a" class="bg-white rounded-full px-[12px] py-[5px] text-[14px] text-steel">{{ a.replace(/-/g,' ') }}</span>
        </div>
      </OwTitle>
      <!-- The program's picture (composables/useProgramPhotos.ts), where there is one and it is not card-only -->
      <figure v-if="photo" class="mx-auto site-container max-w-site m-[0_auto_40px]">
        <div class="relative aspect-[4/3] sm:aspect-[2/1] min-[900px]:aspect-[5/2] overflow-hidden rounded-[22px] min-[900px]:rounded-[28px]" :class="{ 'bg-white': photo.fit === 'contain' }">
          <img :src="photo.src" :alt="photo.alt" class="absolute inset-0 w-full h-full" :class="photo.fit === 'contain' ? 'object-contain' : 'object-cover'" :style="`object-position:${photo.position}`">
        </div>
        <figcaption class="m-[10px_0_0_8px] text-[14px] leading-[1.5] text-steel">{{ photo.caption }} · {{ photo.credit }}</figcaption>
      </figure>
      <div class="mx-auto site-container max-w-site">
        <div class="grid grid-cols-[1fr] gap-[24px] min-[900px]:grid-cols-[minmax(0,1fr)_300px]">
          <div class="bg-white rounded-[28px] p-[24px] min-[900px]:p-[36px_44px]">
            <ContentRenderer :value="program" class="ow-prose" />
          </div>
          <div>
            <div class="bg-white rounded-[22px] p-[20px] mb-[12px]">
              <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">Program details</p>
              <div class="flex flex-col gap-[14px]">
                <div v-if="program.season"><p class="m-[0_0_2px] text-[13px] text-steel">When</p><p class="m-0 text-[15px] leading-[1.45]">{{ program.season }}</p></div>
                <div v-if="program.partners?.length"><p class="m-[0_0_2px] text-[13px] text-steel">Partners</p><p class="m-0 text-[15px] leading-[1.45]">{{ program.partners.join(' · ') }}</p></div>
                <div v-if="program.funding"><p class="m-[0_0_2px] text-[13px] text-steel">Funding</p><p class="m-0 text-[15px] leading-[1.45]">{{ program.funding }}</p></div>
                <div v-if="program.contact"><p class="m-[0_0_2px] text-[13px] text-steel">Contact</p><a :href="`mailto:${program.contact}`" class="text-[15px] text-water break-all">{{ program.contact }}</a></div>
              </div>
            </div>
            <div class="bg-white rounded-[22px] p-[20px]">
              <p class="m-[0_0_10px] text-[14px] font-semibold text-steel">See also</p>
              <NuxtLink to="/about/impact" class="block py-[9px] text-[15px] font-medium text-water border-b border-b-[rgba(18,48,63,.12)]">Program highlights →</NuxtLink>
              <NuxtLink to="/learn-train/archive" class="block py-[9px] text-[15px] font-medium text-water border-b border-b-[rgba(18,48,63,.12)]">Workshop archive →</NuxtLink>
              <NuxtLink to="/community/newsletter" class="block py-[9px] text-[15px] font-medium text-water">Newsletter archive →</NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
