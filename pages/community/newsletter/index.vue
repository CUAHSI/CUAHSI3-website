<script setup lang="ts">
useHead({
  title: 'Newsletter archive',
  meta: [{ name: 'description', content: 'Monthly CUAHSI e-newsletters covering water science research, program updates, community spotlights, and events.' }]
})

const { data: issues } = await useAsyncData('newsletter-archive', () =>
  queryContent('newsletter').where({ published: true }).sort({ date: -1 }).find()
)

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Community', to: '/community' }, { label: 'Newsletter' }]">
      <template #title>e-Newsletter archive</template>
      <template #lead>
        The monthly digest — assembled from <NuxtLink to="/community/news" class="text-water font-medium">News</NuxtLink>
        and <NuxtLink to="/about/impact" class="text-water font-medium">Impact</NuxtLink> entries plus a short editor's note.
        Nothing is written for the newsletter alone.
        <a href="https://cuahsi.us3.list-manage.com/subscribe?u=aad7e9257f329c1a46ebbd412&id=e9b95979ca" target="_blank" rel="noopener" class="text-water font-medium">Subscribe ↗</a>
      </template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <div class="max-w-[900px] bg-white rounded-[22px] p-[6px_24px]">
        <NuxtLink v-for="issue in issues" :key="issue._path" :to="`/community/newsletter/${issue.slug}`"
          class="group flex gap-[24px] items-baseline p-[18px_0] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0">
          <span class="text-[14px] text-steel min-w-[110px] shrink-0 [font-variant-numeric:tabular-nums]">{{ fmtDate(issue.date) }}</span>
          <div class="flex-1 min-w-0">
            <p class="m-[0_0_4px] text-[18px] font-medium leading-[1.3] group-hover:text-water">{{ issue.title }}</p>
            <p class="m-0 text-[15px] text-steel leading-[1.55]">{{ issue.summary }}</p>
          </div>
          <span class="text-[14px] text-steel shrink-0">Read →</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
