<script setup lang="ts">
useHead({
  title: 'Datasets · Critical Zone Science',
  meta: [{ name: 'description', content: 'The full list of known Critical Zone datasets, with software and models, searchable and sortable, each linked to where it lives.' }]
})
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Data & Computing', to: '/data-platforms' }, { label: 'Critical Zone Science', to: '/critical-zone-science' }, { label: 'Datasets' }]">
      <template #title>Every known Critical Zone dataset</template>
      <template #lead>Datasets, and any software and models in the list, from the Critical Zone Observatories and the Critical Zone Collaborative Network. Search it, filter it by observatory or cluster, or click a column heading to sort. Each title links to where the dataset lives today, with a DOI where it has one.</template>
      <div class="flex gap-[8px] flex-wrap items-center">
        <span class="text-[15px] text-steel mr-[4px]">Also here:</span>
        <NuxtLink to="/critical-zone-science/papers" class="bg-white rounded-full px-[16px] py-[9px] text-[15px] font-medium hover:bg-pool">Papers</NuxtLink>
      </div>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <CzProductList :types="['dataset', 'software', 'model']" label="Critical Zone datasets, software and models" />
      <CzSuggest />
    </div>
  </div>
</template>
