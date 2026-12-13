<script setup lang="ts">
const route = useRoute()
const slug = route.params.slug as string
const { useCategoryColor } = await import('~/composables/useCategoryColor')
const { data: item } = await useAsyncData(`highlight-${slug}`, () =>
  queryContent('research').where({ slug, published: true }).findOne().catch(() => null)
)
const notFound = computed(() => !item.value || !item.value._path?.startsWith('/research/'))
useHead({ title: computed(() => item.value?.title ?? 'Not found') })
useSharePreview({ image: () => item.value?.image?.src, description: () => item.value?.excerpt || item.value?.description })  // description (the first paragraph) if an item has no excerpt
// The award acknowledgment under the story: each id in the story's `awards` is looked up in content/awards/awards.json
// (a bare array, which the site wraps as { body: [...] }; footgun 7). A story with no `awards`, or a registry that is not
// there yet, shows nothing.
const { data: awardFile } = await useAsyncData('award-registry', () => queryContent('awards').where({ _extension: 'json' }).findOne().catch(() => null))
const acknowledgments = computed(() => {
  const registry: any[] = awardFile.value?._path === '/awards/awards' && Array.isArray(awardFile.value?.body) ? awardFile.value.body : []
  return ((item.value?.awards as string[] | undefined) ?? [])
    .map(id => registry.find(a => a.id === id))
    .filter(Boolean)
    .map(a => { const [before, after] = a.text.split('{number}'); return { id: a.id, before, after, number: a.number, url: a.url } })
})
function fmtDate(d: string) { return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) }
</script>
<template>
  <div class="font-dm text-deep">
    <div v-if="notFound" class="mx-auto text-center max-w-[720px] p-[80px_40px]">
      <NuxtLink to="/about/impact" class="text-[15px] font-medium text-water">← Back to Impact</NuxtLink>
    </div>
    <article v-else-if="item">
      <!-- Open Water story: the picture first, wide and rounded, then the title, the summary and the text in one column -->
      <figure v-if="item.image" class="mx-auto site-container max-w-site m-0 pt-[8px] min-[900px]:pt-[12px]">
        <div class="relative aspect-[4/3] sm:aspect-video min-[900px]:aspect-[2/1] overflow-hidden rounded-[22px] min-[900px]:rounded-[28px]" :class="item.image.fit === 'contain' ? 'bg-white' : 'bg-[#e7eef3]'">
          <StoryImage :image="item.image" eager />
        </div>
        <figcaption v-if="item.image.caption || item.image.credit" class="m-[10px_0_0_8px] text-[14px] leading-[1.5] text-steel">
          <span v-if="item.image.caption">{{ item.image.caption }}</span><span v-if="item.image.caption && item.image.credit"> · </span><span v-if="item.image.credit">{{ item.image.credit }}</span>
        </figcaption>
      </figure>
      <div class="mx-auto max-w-[860px] px-[20px] min-[900px]:px-[20px] pt-[36px] min-[900px]:pt-[52px]">
        <nav aria-label="Breadcrumb" class="text-[14px] text-steel">
          <ol class="list-none m-0 p-0 flex flex-wrap items-center gap-x-[8px] gap-y-[2px]">
            <li class="flex items-center gap-x-[8px]"><NuxtLink to="/" class="hover:text-water">Home</NuxtLink><span aria-hidden="true">›</span></li>
            <li class="flex items-center gap-x-[8px]"><NuxtLink to="/about" class="hover:text-water">About</NuxtLink><span aria-hidden="true">›</span></li>
            <li class="flex items-center gap-x-[8px]"><NuxtLink to="/about/impact" class="hover:text-water">Impact</NuxtLink><span aria-hidden="true">›</span></li>
            <li aria-current="page" class="max-w-[24em] truncate">{{ item.title }}</li>
          </ol>
        </nav>
        <p class="m-[16px_0_0] flex flex-wrap items-center gap-x-[10px] gap-y-[4px] text-[14px] text-steel">
          <span class="inline-flex items-center gap-[6px] bg-white rounded-full px-[10px] py-[4px] font-semibold text-deep"><span class="w-[8px] h-[8px] rounded-full" :style="`background:${useCategoryColor(item.category).color}`"></span>{{ useCategoryColor(item.category).label }}</span>
          <span>{{ fmtDate(item.date) }}</span>
        </p>
        <h1 class="m-[12px_0_0] font-medium text-[clamp(34px,5vw,52px)] leading-[1.05] tracking-[-.03em]">{{ item.title }}</h1>
        <p v-if="item.excerpt" class="m-[18px_0_0] text-[19px] min-[900px]:text-[21px] leading-[1.5] text-steel">{{ item.excerpt }}</p>
        <ContentRenderer v-if="item.body?.children?.length" :value="item" class="ow-prose mt-[32px]" />
        <!-- Award acknowledgment: small and quiet, the same on every story that has one -->
        <aside v-if="acknowledgments.length" aria-label="Award acknowledgment" class="mt-[40px] pt-[16px] border-t border-t-[rgba(18,48,63,.12)]">
          <p v-for="a in acknowledgments" :key="a.id" class="m-[0_0_6px] italic text-[14px] leading-[1.6] text-steel">{{ a.before }}<a v-if="a.url" :href="a.url" class="text-steel underline">{{ a.number }}</a><template v-else>{{ a.number }}</template>{{ a.after }}</p>
        </aside>
        <div class="mt-[40px]">
          <NuxtLink to="/about/impact" class="inline-block bg-white rounded-full px-[22px] py-[13px] text-[16px] font-medium hover:bg-pool">← All impact stories</NuxtLink>
        </div>
      </div>
    </article>
  </div>
</template>
