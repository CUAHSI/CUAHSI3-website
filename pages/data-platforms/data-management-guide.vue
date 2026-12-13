<script setup lang="ts">
// The research data management guide: one markdown file, content/data-management/guide.md (pinned by path, so a second file in the
// folder cannot replace it). Until the file exists (or while it is not published) the page says the guide is being added. The
// body is rendered with .ow-prose (the Open Water reading style, with numbered lists, tables, h4 and images).
useHead({
  title: 'Research data management guide',
  meta: [{ name: 'description', content: 'CUAHSI guidance on data collection plans and data management plans, and how to store, describe and share research data.' }]
})
const { data: guide } = await useAsyncData('data-management-guide', () =>
  queryContent('data-management').where({ _path: '/data-management/guide', published: true }).findOne().catch(() => null)
)
const hasBody = computed(() => Boolean(guide.value?.body?.children?.length))
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Data & Computing', to: '/data-platforms' }, { label: 'Data management guide' }]">
      <template #title>Planning for your data.</template>
      <template #lead>CUAHSI's guidance on data collection plans and data management plans, and how to store, describe and share your data.</template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <div v-if="hasBody" class="max-w-[900px] bg-white rounded-[28px] p-[24px] min-[900px]:p-[40px_48px]">
        <ContentRenderer :value="guide" class="ow-prose" />
      </div>
      <p v-else class="text-[17px] leading-[1.55] text-steel max-w-[36em]">The guide is being added and will appear here soon.</p>
    </div>
  </div>
</template>
