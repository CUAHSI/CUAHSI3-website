<script setup lang="ts">
// The compact title block of the Open Water look (direction C; option A of
// agent/reports/261212_navigation-layout-evaluation.md): breadcrumbs, the page heading, an optional lead line and
// anything after it (the default slot, for example buttons). It replaced PageHero's tall banner (removed with the home page, step 8),
// so the page's content starts on the first screen. The last crumb is the page itself and is not a link.
defineProps<{ crumbs: { label: string, to?: string }[] }>()
</script>

<template>
  <section class="mx-auto site-container max-w-site pt-[20px] pb-[36px] min-[900px]:pt-[28px] min-[900px]:pb-[44px] font-dm text-deep">
    <nav aria-label="Breadcrumb" class="text-[14px] text-steel">
      <ol class="list-none m-0 p-0 flex flex-wrap items-center gap-x-[8px] gap-y-[2px]">
        <li v-for="(c, i) in crumbs" :key="c.label" class="flex items-center gap-x-[8px]">
          <NuxtLink v-if="c.to && i < crumbs.length - 1" :to="c.to" class="hover:text-water">{{ c.label }}</NuxtLink>
          <span v-else aria-current="page">{{ c.label }}</span>
          <span v-if="i < crumbs.length - 1" aria-hidden="true">›</span>
        </li>
      </ol>
    </nav>
    <h1 class="m-[14px_0_0] font-medium text-[clamp(38px,6vw,64px)] leading-[1.02] tracking-[-.03em] max-w-[16em]"><slot name="title" /></h1>
    <p v-if="$slots.lead" class="m-[14px_0_0] text-[18px] min-[900px]:text-[20px] leading-[1.45] text-steel max-w-[40em]"><slot name="lead" /></p>
    <div v-if="$slots.default" class="mt-[22px]"><slot /></div>
  </section>
</template>
