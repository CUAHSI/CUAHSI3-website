<script setup lang="ts">
useHead({
  title: 'Contact',
  meta: [{ name: 'description', content: 'Get in touch with CUAHSI — technical help, membership questions, paid work inquiries, or press.' }]
})

const routes = [
  {
    tag: 'TECHNICAL HELP',
    accent: 'oklch(0.55 0.13 245)',
    id: 'technical',
    title: 'Platform issues, accounts & data',
    desc: 'HydroShare, JupyterHub, HIS, Water Data Services, MATLAB Online — account issues, data questions, or something not working as expected.',
    who: 'Answered by CUAHSI engineering & support staff',
    time: 'Typical response: 1–2 business days',
    email: 'help@cuahsi.org',
  },
  {
    tag: 'MEMBERSHIP',
    accent: 'oklch(0.54 0.12 150)',
    id: 'membership',
    title: 'Joining, benefits & invoicing',
    desc: 'Questions about becoming a member institution, current benefits, dues, or invoicing for an existing membership.',
    who: 'Answered by CUAHSI membership staff',
    time: 'Typical response: 2–3 business days',
    email: 'membership@cuahsi.org',
    extraLink: { text: 'See membership benefits →', to: '/about/membership' },
  },
  {
    tag: 'PAID WORK',
    accent: 'oklch(0.52 0.13 290)',
    id: 'paid-work',
    title: 'Consulting, training & custom development',
    desc: 'Looking to hire CUAHSI staff for consulting, custom training, software development, or data curation work.',
    who: 'Answered by CUAHSI communications staff',
    time: 'Typical response: 2–3 business days',
    cta: { text: 'Go to Hire CUAHSI →', to: '/hire-cuahsi' },
  },
  {
    tag: 'PRESS & GENERAL',
    accent: 'oklch(0.53 0.12 200)',
    id: 'general',
    title: 'Everything else',
    desc: 'Press inquiries, partnership proposals, speaking requests, or anything that doesn\'t fit the categories above.',
    who: 'Answered by CUAHSI communications staff',
    time: 'Typical response: 3–5 business days',
    email: 'connect@cuahsi.org',
  },
]
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Contact' }]">
      <template #title>Get in touch.</template>
      <template #lead>Pick the option below that matches what you need — it routes to the right team and the fastest response.</template>
    </OwTitle>

    <!-- Routing cards -->
    <div class="mx-auto site-container max-w-site">
      <div class="grid grid-cols-[1fr] gap-[14px] min-[641px]:grid-cols-[1fr_1fr]">
        <div v-for="r in routes" :key="r.id" :id="r.id" class="bg-white rounded-[22px] p-[24px_26px] flex flex-col scroll-mt-[110px]">
          <span class="self-start inline-flex items-center gap-[7px] bg-ground rounded-full px-[11px] py-[4px] text-[12px] font-semibold tracking-[.04em]">
            <span class="w-[8px] h-[8px] rounded-full" :style="`background:${r.accent}`"></span>{{ r.tag }}
          </span>
          <h2 class="m-[14px_0_8px] text-[24px] font-medium leading-[1.2] tracking-[-.01em]">{{ r.title }}</h2>
          <p class="m-[0_0_16px] text-[16px] leading-[1.55] text-steel flex-1">{{ r.desc }}</p>

          <div class="flex flex-col gap-[2px] mb-[16px] pt-[14px] border-t border-t-[rgba(18,48,63,.12)]">
            <span class="text-[14px] text-steel">{{ r.who }}</span>
            <span class="text-[14px] text-steel">{{ r.time }}</span>
          </div>

          <a v-if="r.email" :href="`mailto:${r.email}`" class="self-start text-[16px] font-semibold text-water hover:underline">
            {{ r.email }}
          </a>
          <NuxtLink v-if="r.cta" :to="r.cta.to" class="self-start text-[16px] font-semibold text-water hover:underline">
            {{ r.cta.text }}
          </NuxtLink>
          <NuxtLink v-if="r.extraLink" :to="r.extraLink.to" class="self-start text-[15px] font-medium text-water mt-[8px] hover:underline">
            {{ r.extraLink.text }}
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
