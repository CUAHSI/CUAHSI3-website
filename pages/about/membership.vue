<script setup lang="ts">
import { MEMBER_FEE_DISCOUNT, MEMBER_SAVING_OF_TOTAL, percent } from '~/composables/useServiceFee'

useHead({ title: 'Membership' })

// Member institutions: the registry (content/members/institutions.json), through composables/useMembers.ts. Listed by
// category in the order of the chips below, then A to Z.
const { institutions } = await useMembers()
const categoryOrder = ['gi', 'pui', 'nonprofit', 'intl']
const memberInstitutions = computed(() => [...institutions.value].sort((a, b) =>
  categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)))   // not localeCompare: the build and the browser may sort differently and the page then fails to hydrate

const categories = [
  { key: 'all', label: 'All' },
  { key: 'gi', label: 'Graduate Institution' },
  { key: 'pui', label: 'Primarily Undergraduate' },
  { key: 'nonprofit', label: 'Non-Profit Affiliate' },
  { key: 'intl', label: 'International Affiliate' },
]

const activeCategory = ref('all')
const query = ref('')

const filtered = computed(() => {
  let items = memberInstitutions.value
  if (activeCategory.value !== 'all') items = items.filter(i => i.category === activeCategory.value)
  if (query.value.trim()) {
    const q = query.value.toLowerCase()
    items = items.filter(i => i.name.toLowerCase().includes(q))
  }
  return items
})

function categoryLabel(key: string) {
  return categories.find(c => c.key === key)?.label ?? key
}
</script>
<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'About', to: '/about' }, { label: 'Membership' }]">
      <template #title>Join the water science consortium.</template>
      <template #lead>CUAHSI membership connects your institution to shared infrastructure, training programs, governance, and a network of {{ memberInstitutions.length }} member institutions advancing water science together.</template>
      <a href="mailto:membership@cuahsi.org" class="inline-block bg-deep text-white rounded-full px-[24px] py-[15px] text-[16px] font-medium hover:bg-water">Get in touch →</a>
    </OwTitle>

    <div class="mx-auto site-container max-w-site pb-[64px]">
      <div class="bg-white rounded-[28px] p-[28px] min-[900px]:p-[40px_48px] grid grid-cols-[1fr] gap-[32px] min-[900px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div>
          <p class="m-[0_0_18px] text-[17px] leading-[1.55] text-steel">HydroShare, JupyterHub, and MATLAB Online are free and open to the whole water science community — but membership comes with tangible advantages layered on top:</p>
          <ul class="flex flex-col gap-[12px] list-none p-0 m-0">
            <li class="flex items-start gap-3 text-[16px] leading-[1.55]">
              <span class="rounded-full flex-none mt-[9px] w-[7px] h-[7px] bg-water"></span>
              <span><strong class="font-semibold">Priority support</strong> on HydroShare, JupyterHub, and MATLAB Online — faster turnaround on feature requests, storage upgrades, and account needs.</span>
            </li>
            <li class="flex items-start gap-3 text-[16px] leading-[1.55]">
              <span class="rounded-full flex-none mt-[9px] w-[7px] h-[7px] bg-water"></span>
              <span><strong class="font-semibold">20% off</strong> CUAHSI-run trainings and events where CUAHSI collects registration.</span>
            </li>
            <li class="flex items-start gap-3 text-[16px] leading-[1.55]">
              <span class="rounded-full flex-none mt-[9px] w-[7px] h-[7px] bg-water"></span>
              <span><strong class="font-semibold">{{ percent(MEMBER_FEE_DISCOUNT) }} off the service fee</strong> on <NuxtLink to="/hire-cuahsi" class="text-water">Hire CUAHSI</NuxtLink> fee-for-service work, about {{ percent(MEMBER_SAVING_OF_TOTAL) }} off the total. The discount is on the fee only, not on our cost for the staff time.</span>
            </li>
            <li class="flex items-start gap-3 text-[16px] leading-[1.55]">
              <span class="rounded-full flex-none mt-[9px] w-[7px] h-[7px] bg-water"></span>
              <span><strong class="font-semibold">Representation in CUAHSI governance</strong> and priority access to new programs and pilots.</span>
            </li>
          </ul>
          <p class="m-[18px_0_0] text-[16px] leading-[1.55] text-steel">Member universities can also start with a free <NuxtLink to="/community/campus-visits" class="text-water">campus visit</NuxtLink> before considering fee-for-service work.</p>
        </div>
        <div class="bg-pool rounded-[22px] p-[28px] flex flex-col justify-end self-stretch">
          <p class="m-0 text-[18px] leading-[1.5]">Over the last ten years, member institutions have received <strong class="font-medium text-[40px] leading-[1.2] tracking-[-.03em] block my-[6px]">more than $100,000</strong> in benefits and student grants through CUAHSI membership.</p>
        </div>
      </div>
    </div>

    <!-- Member institution list -->
    <div class="mx-auto site-container max-w-site">
      <div class="flex items-end justify-between gap-4 flex-wrap mb-[18px]">
        <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Member institutions</h2>
        <input v-model="query" type="text" aria-label="Search member institutions" placeholder="Search institutions…"
          class="bg-white rounded-full px-[18px] py-[11px] text-[15px] w-[260px] max-w-full border border-steel outline-offset-2" />
      </div>

      <div class="flex gap-[6px] flex-wrap mb-5">
        <FilterChip v-for="c in categories" :key="c.key" variant="navy" :active="activeCategory === c.key" @click="activeCategory = c.key">
          {{ c.label }}
        </FilterChip>
      </div>

      <p class="text-[14px] text-steel mb-4">{{ filtered.length }} institution{{ filtered.length === 1 ? '' : 's' }}</p>

      <div class="grid grid-cols-[1fr] min-[641px]:grid-cols-[1fr_1fr] min-[901px]:grid-cols-[repeat(3,1fr)] gap-[8px]">
        <div v-for="m in filtered" :key="m.name" class="bg-white rounded-[14px] p-[14px_18px]">
          <p class="m-0 font-medium text-[15px] leading-[1.3]">{{ m.name }}</p>
          <p v-if="activeCategory === 'all'" class="m-[3px_0_0] text-[13px] text-steel">{{ categoryLabel(m.category) }}</p>
        </div>
      </div>
      <p v-if="!filtered.length" class="text-[15px] text-steel p-[20px_0]">No institutions match "{{ query }}".</p>
    </div>
  </div>
</template>
