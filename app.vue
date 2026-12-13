<script setup lang="ts">
// Link previews for every page (issue 173): the page's own title and address, and the CUAHSI share card unless the page
// sets a picture of its own (useSharePreview). og:title repeats the page title as the title template writes it.
const route = useRoute()
const absoluteUrl = useAbsoluteUrl()
useSeoMeta({
  ogSiteName: 'CUAHSI',
  ogType: 'website',
  ogTitle: '%s · CUAHSI',
  twitterTitle: '%s · CUAHSI',
  ogUrl: computed(() => absoluteUrl(route.path)),
  ogImage: absoluteUrl('/site-images/share-default.jpg'),
  twitterCard: 'summary_large_image',
  twitterImage: absoluteUrl('/site-images/share-default.jpg'),
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-ground font-body text-ink [-webkit-font-smoothing:antialiased]">
    <!-- Skip link: hidden until it gets keyboard focus, then jumps past the header navigation -->
    <a href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10000] focus:bg-navy focus:text-white focus:font-semibold focus:rounded-btn focus:px-4 focus:py-2 focus:text-sm">
      Skip to main content
    </a>
    <AppHeader />
    <main id="main-content" tabindex="-1" class="flex-1 focus:outline-none">
      <NuxtPage />
    </main>
    <AppFooter />
  </div>
</template>
