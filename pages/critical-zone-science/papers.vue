<script setup lang="ts">
useHead({
  title: 'Papers · Critical Zone Science',
  meta: [{ name: 'description', content: 'The full list of known Critical Zone papers, searchable and sortable, each linked to where it lives.' }]
})
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Data & Computing', to: '/data-platforms' }, { label: 'Critical Zone Science', to: '/critical-zone-science' }, { label: 'Papers' }]">
      <template #title>Every known Critical Zone paper</template>
      <template #lead>Publications from the Critical Zone Observatories and the Critical Zone Collaborative Network (journal articles, books, reports and theses). Search it, filter it by observatory or cluster, or click a column heading to sort. Each title links to where it lives: its DOI, or the CZO archive page where it has none.</template>
      <div class="flex gap-[8px] flex-wrap items-center">
        <span class="text-[15px] text-steel mr-[4px]">Also here:</span>
        <NuxtLink to="/critical-zone-science/datasets" class="bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">Datasets</NuxtLink>
      </div>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <CzProductList type="paper" label="Critical Zone papers" />
      <CzSuggest />
    </div>
  </div>
</template>
