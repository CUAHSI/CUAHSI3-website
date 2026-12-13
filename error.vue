<script setup lang="ts">
// The page shown for an address the site does not have (the build writes it to 404.html, which Netlify serves for any
// missing path) and for any other error. It takes app.vue's place, so it brings the header, footer and skip link itself.
// The links are plain <a> tags, not NuxtLink: a full page load leaves the error state behind on every route.
import type { NuxtError } from '#app'
import { siteMenu } from '~/composables/useSiteMenu'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => Number(props.error?.statusCode) === 404)
const title = `${notFound.value ? 'Page not found' : 'Something went wrong'} · CUAHSI`
useHead({ title: notFound.value ? 'Page not found' : 'Something went wrong' })
// When the first load of the site is the missing address (Netlify serves 404.html, an empty shell), Nuxt registers this
// title but keeps its head updates paused (the navigation failed, so the hook that resumes them never runs), and the tab
// shows "· CUAHSI" (its first head write comes after this component mounts, so the title is written a moment later).
// No noindex tag: the 404 status already keeps the page out of search.
// " · CUAHSI" repeats the titleTemplate in nuxt.config.ts. The timers are cleared if the visitor leaves first (a header
// link navigates without a page load), so the title cannot land on the next page.
const fixTitle = () => { if (document.title !== title) document.title = title }
const timers: ReturnType<typeof setTimeout>[] = []
onMounted(() => { timers.push(setTimeout(fixTitle, 0), setTimeout(fixTitle, 500)) })
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="min-h-screen flex flex-col bg-ground font-dm text-deep [-webkit-font-smoothing:antialiased]">
    <a href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10000] focus:bg-deep focus:text-white focus:font-semibold focus:rounded-full focus:px-4 focus:py-2 focus:text-sm">
      Skip to main content
    </a>
    <AppHeader />
    <main id="main-content" tabindex="-1" class="flex-1 focus:outline-none">
      <section class="mx-auto site-container max-w-site pt-[20px] pb-[36px] min-[900px]:pt-[28px] min-[900px]:pb-[44px]">
        <p class="m-0 text-[14px] text-steel">{{ notFound ? 'Error 404 · Page not found' : (error?.statusCode ? `Error ${error.statusCode}` : 'Error') }}</p>
        <h1 class="m-[14px_0_0] font-medium text-[clamp(38px,6vw,64px)] leading-[1.02] tracking-[-.03em] max-w-[16em]">
          {{ notFound ? 'We can’t find that page.' : 'Something went wrong.' }}
        </h1>
        <p class="m-[14px_0_0] text-[18px] min-[900px]:text-[20px] leading-[1.45] text-steel max-w-[40em]">
          <template v-if="notFound">It may have moved when the site was rebuilt. Try Search at the top of the page, or start from one of the sections below.</template>
          <template v-else>Please try again, or start from one of the sections below.</template>
        </p>
        <div class="mt-[22px] flex flex-wrap gap-[10px]">
          <a href="/" class="inline-block rounded-full bg-deep text-white font-semibold text-[15px] px-[20px] py-[10px] no-underline hover:bg-water">Go to the home page</a>
          <a href="/contact" class="inline-block rounded-full bg-white text-deep font-semibold text-[15px] px-[20px] py-[10px] no-underline hover:text-water">Contact us</a>
        </div>
      </section>
      <section class="mx-auto site-container max-w-site pb-[64px]">
        <ul class="list-none m-0 p-0 grid grid-cols-[1fr] gap-[16px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
          <li v-for="s in siteMenu" :key="s.label" class="bg-white rounded-[22px] p-[22px_24px]">
            <a :href="s.to" class="text-[19px] font-semibold text-deep no-underline hover:text-water">{{ s.label }}</a>
            <ul v-if="s.entries.length" class="list-none m-[10px_0_0] p-0 text-[15px] leading-[1.7]">
              <li v-for="e in s.entries.filter(x => x.label !== 'Overview')" :key="e.label">
                <a v-if="e.external" :href="e.to" target="_blank" rel="noopener" class="text-steel no-underline hover:text-water">{{ e.label }} <span aria-hidden="true">↗</span><span class="sr-only"> (opens another site)</span></a>
                <a v-else :href="e.to" class="text-steel no-underline hover:text-water">{{ e.label }}</a>
              </li>
            </ul>
          </li>
        </ul>
      </section>
    </main>
    <AppFooter />
  </div>
</template>
