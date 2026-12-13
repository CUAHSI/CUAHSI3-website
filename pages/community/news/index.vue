<script setup lang="ts">
useHead({
  title: 'News',
  meta: [{ name: 'description', content: 'Announcements, platform updates, and time-sensitive news from CUAHSI.' }]
})

const { data: allItems } = await useAsyncData('news', () =>
  queryContent('news').where({ published: true }).sort({ date: -1 }).find()
)

// queryContent('news') matches by path PREFIX, and '/newsletter/...' also starts
// with the string '/news' — so without this filter, every newsletter issue leaks
// into the news list too. The trailing slash disambiguates '/news/' from '/newsletter/'.
const items = computed(() =>
  (allItems.value ?? []).filter(item => item._path?.startsWith('/news/'))
)

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

const tagColors: Record<string, { bg: string, text: string }> = {
  'announcements':  { bg: '#EFF6FF', text: '#1E40AF' },
  'platforms':      { bg: '#EDE9FE', text: '#5B21B6' },
  'hydroshare':     { bg: '#DCFCE7', text: '#15803D' },
  'incident':       { bg: '#FEF2F2', text: '#991B1B' },
}
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Community', to: '/community' }, { label: 'News' }]">
      <template #title>News</template>
      <template #lead>
        Platform updates, announcements, and time-sensitive news from CUAHSI.
        For deeper program coverage, see the <NuxtLink to="/community/newsletter" class="text-water font-medium">monthly newsletter</NuxtLink>
        and <NuxtLink to="/highlights" class="text-water font-medium">program highlights</NuxtLink>.
      </template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <div class="max-w-[900px] flex flex-col gap-[10px]">
        <NuxtLink v-for="item in items" :key="item._path" :to="`/community/news/${item.slug}`"
          class="group block bg-white rounded-[22px] p-[20px_24px]">
          <div class="flex gap-[8px] items-center mb-[8px] flex-wrap">
            <span v-for="tag in item.tags" :key="tag" class="text-[12px] font-semibold rounded-full px-[9px] py-[2px]"
              :style="`background:${tagColors[tag]?.bg ?? '#F3F7F8'};color:${tagColors[tag]?.text ?? '#12303F'};`">{{ tag }}</span>
            <span class="text-[14px] text-steel">{{ fmtDate(item.date) }}</span>
          </div>
          <p class="m-[0_0_6px] text-[20px] font-medium leading-[1.25] group-hover:text-water">{{ item.title }} <span class="text-water">→</span></p>
          <p class="m-0 text-[16px] text-steel leading-[1.55]">{{ item.excerpt }}</p>
        </NuxtLink>

        <p v-if="!items?.length" class="text-[16px] text-steel p-[32px_0]">No news items yet.</p>
      </div>

      <!-- Cross-links -->
      <div class="max-w-[900px] mt-[40px] grid gap-[12px] grid-cols-[1fr] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[1fr_1fr]">
        <NuxtLink to="/community/newsletter" class="group block bg-pool rounded-[22px] p-[20px_24px]">
          <p class="m-[0_0_4px] text-[18px] font-medium">Monthly newsletter</p>
          <p class="m-[0_0_8px] text-[15px] text-[#33505F]">In-depth coverage of programs, community, and events.</p>
          <p class="m-0 text-[15px] font-medium text-deep group-hover:underline">Browse issues →</p>
        </NuxtLink>
        <NuxtLink to="/highlights" class="group block bg-pool rounded-[22px] p-[20px_24px]">
          <p class="m-[0_0_4px] text-[18px] font-medium">Program highlights</p>
          <p class="m-[0_0_8px] text-[15px] text-[#33505F]">Research outcomes, infrastructure work, and training impact.</p>
          <p class="m-0 text-[15px] font-medium text-deep group-hover:underline">Browse highlights →</p>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
