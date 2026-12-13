<script setup lang="ts">
const route = useRoute()
const { data: item } = await useAsyncData(`news-${route.params.slug}`, () =>
  queryContent('news')
    .where({ slug: route.params.slug, published: true })
    .findOne()
    .catch(() => null)
)

const notFound = computed(() =>
  !item.value || !item.value._path?.startsWith('/news/')
)

useHead({
  title: computed(() => notFound.value ? 'Not found' : `${item.value?.title} · News`),
  meta: [{ name: 'description', content: computed(() => item.value?.excerpt ?? '') }]
})
useSharePreview({ description: () => item.value?.excerpt || item.value?.description })  // description (the first paragraph) if an item has no excerpt
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="font-dm text-deep">
    <!-- Not found state -->
    <div v-if="notFound" class="mx-auto text-center max-w-[720px] p-[80px_20px]">
      <p class="m-[0_0_12px] text-[15px] text-steel">404</p>
      <h1 class="m-[0_0_12px] text-[28px] font-medium">Page not found</h1>
      <p class="m-[0_0_24px] text-[17px] text-steel">That news item doesn't exist.</p>
      <NuxtLink to="/community/news" class="text-[15px] font-medium text-water">← Back to news</NuxtLink>
    </div>

    <article v-else-if="item" class="mx-auto max-w-[860px] px-[20px] pt-[20px] min-[900px]:pt-[28px] pb-[24px]">
      <nav aria-label="Breadcrumb" class="text-[14px] text-steel">
        <ol class="list-none m-0 p-0 flex flex-wrap items-center gap-x-[8px] gap-y-[2px]">
          <li class="flex items-center gap-x-[8px]"><NuxtLink to="/" class="hover:text-water">Home</NuxtLink><span aria-hidden="true">›</span></li>
          <li class="flex items-center gap-x-[8px]"><NuxtLink to="/community" class="hover:text-water">Community</NuxtLink><span aria-hidden="true">›</span></li>
          <li class="flex items-center gap-x-[8px]"><NuxtLink to="/community/news" class="hover:text-water">News</NuxtLink><span aria-hidden="true">›</span></li>
          <li aria-current="page" class="max-w-[24em] truncate">{{ item.title }}</li>
        </ol>
      </nav>
      <div v-if="item.tags?.length" class="flex gap-[6px] flex-wrap mt-[16px]">
        <span v-for="tag in item.tags" :key="tag" class="text-[13px] font-semibold px-[10px] py-[3px] rounded-full bg-white">{{ tag }}</span>
      </div>
      <h1 class="m-[12px_0_0] font-medium text-[clamp(34px,5vw,52px)] leading-[1.05] tracking-[-.03em]">{{ item.title }}</h1>
      <p class="m-[14px_0_0] text-[15px] text-steel">
        {{ fmtDate(item.date) }}
        <span v-if="item.author"> · {{ item.author }}</span>
      </p>

      <!-- Body content -->
      <div class="mt-[28px] bg-white rounded-[22px] p-[24px] min-[900px]:p-[36px_40px]">
        <ContentRenderer v-if="item.body?.children?.length" :value="item" class="ow-prose" />
        <p v-else class="m-0 text-[18px] leading-[1.65]">{{ item.excerpt }}</p>
      </div>

      <!-- External link, unless the item carries the whole piece (full_text) -->
      <div v-if="item.source_url && !item.full_text" class="mt-[16px] p-[16px_22px] bg-pool rounded-[22px] flex items-center justify-between gap-[16px] flex-wrap">
        <p class="m-0 text-[15px] text-[#33505F]">Originally published on cuahsi.org</p>
        <a :href="item.source_url" target="_blank" rel="noopener" class="text-[15px] font-medium text-deep whitespace-nowrap hover:underline">
          Read full article ↗
        </a>
      </div>

      <p class="mt-[32px] mb-0">
        <NuxtLink to="/community/news" class="text-[15px] font-medium text-water">← Back to news</NuxtLink>
      </p>
    </article>
  </div>
</template>
