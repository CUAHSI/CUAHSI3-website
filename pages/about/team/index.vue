<script setup lang="ts">
useHead({ title: 'Our Team' })
const { data: teamData } = await useAsyncData('team', () =>
  queryContent('team').where({ _extension: 'json' }).findOne().catch(() => null)
)
const people = computed<any[]>(() =>
  Array.isArray(teamData.value?.body) ? teamData.value.body : []
)
const deptOrder = ['Leadership','Research','Engineering','Programs','Communications','Operations']
const byDept = computed(() => {
  const map: Record<string,any[]> = {}
  for (const p of people.value) {
    if (!map[p.department]) map[p.department] = []
    map[p.department].push(p)
  }
  return map
})
function initials(name: string) { return name.split(' ').map((n:string)=>n[0]).join('').slice(0,2) }
</script>
<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'About', to: '/about' }, { label: 'Team' }]">
      <template #title>The people behind CUAHSI.</template>
    </OwTitle>
    <div class="mx-auto site-container max-w-site">
      <div v-for="dept in deptOrder" :key="dept">
        <section v-if="byDept[dept]?.length" class="mb-[56px]">
          <div class="flex items-baseline gap-3 mb-[18px]">
            <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">{{ dept }}</h2>
            <span class="text-[15px] text-steel">{{ byDept[dept].length }} people</span>
          </div>
          <div class="grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(4,1fr)]">
            <div v-for="person in byDept[dept]" :key="person.slug"
              class="group relative bg-white rounded-[22px] overflow-hidden">
              <!-- The whole card is the link: an empty link stretched over it, so keyboard and screen-reader users can open the profile -->
              <NuxtLink v-if="person.has_profile" :to="`/about/team/${person.slug}`" :aria-label="`${person.name}, view profile`"
                class="absolute inset-0 z-10 rounded-[22px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-water"></NuxtLink>
              <!-- Photo -->
              <div class="relative h-[220px] bg-ground overflow-hidden">
                <img v-if="person.photo" :src="person.photo" :alt="`${person.name}`"
                  :key="`img-${person.slug}`"
                  class="w-full h-full object-cover object-[center_top] transition-transform duration-300 group-hover:scale-[1.03]" />
                <div v-else class="w-full h-full flex items-center justify-center font-medium text-[34px] text-steel">{{ initials(person.name) }}</div>
                <div v-if="person.has_profile" class="absolute rounded-full top-[12px] right-[12px] bg-white px-[10px] py-[4px] text-[13px] font-semibold">profile →</div>
              </div>
              <!-- Info -->
              <div class="p-[16px_18px_18px]">
                <p class="m-0 font-medium text-[17px] leading-[1.25]">{{ person.name }}<span v-if="person.pronouns" class="text-[13px] font-normal text-steel"> · {{ person.pronouns }}</span></p>
                <p class="m-[4px_0_0] text-[14px] leading-[1.4] text-steel">{{ person.role }}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
