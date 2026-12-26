<script setup lang="ts">
// The site footer in the Open Water look (direction C): light, on the page ground, the same links as before.
import { footerLinks } from '~/composables/useSiteMenu'

const explore = [
  { t: 'Data & Computing', h: '/data-platforms' }, { t: 'Learn & Train', h: '/learn-train' }, { t: 'Community', h: '/community' },
  { t: 'Hire CUAHSI', h: '/hire-cuahsi' }, { t: 'About', h: '/about' }, { t: 'Impact', h: '/about/impact' },
  { t: 'Documents & policies', h: '/about/documents' }, { t: 'Graduate programs', h: '/learn-train/graduate-programs' },
  { t: 'Critical Zone Science', h: '/critical-zone-science' },
]
const tools = [
  { t: 'HydroShare', h: 'https://www.hydroshare.org' }, { t: 'JupyterHub', h: 'https://jupyterhub.cuahsi.org' },
  { t: 'Hydrologic Information System', h: 'https://data.cuahsi.org/' }, { t: 'MATLAB Online', h: 'https://matlab.cuahsi.org/' },
]
const connect = [
  { t: 'Newsletter', h: '/community/newsletter' }, { t: 'Events', h: '/community/events' }, { t: 'Job board', h: '/community/jobs' },
  { t: 'News', h: '/community/news' }, { t: 'Campus visits', h: '/community/campus-visits' },
]
const social = [
  { t: 'Bluesky', h: 'https://bsky.app/profile/cuahsi.bsky.social' },
  { t: 'YouTube', h: 'https://www.youtube.com/CUAHSI' },
  { t: 'LinkedIn', h: 'https://www.linkedin.com/company/consortium-of-universities-for-the-advancement-of-hydrologic-science-inc-cuahsi-' },
]
</script>

<template>
  <footer class="bg-ground text-steel font-dm mt-[72px]">
    <div class="mx-auto site-container max-w-site">
      <div class="bg-white rounded-[28px] p-[32px] min-[900px]:p-[40px_48px] grid grid-cols-[1fr] gap-[36px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <img src="/site-images/cuahsi-logo.png" alt="CUAHSI. Water science, brought together." width="300" height="83" loading="lazy" class="h-[38px] w-auto mb-[18px]">
          <p class="text-[15px] leading-[1.55] max-w-[280px] m-0 mb-[18px]">Water science, brought together.<br>Consortium of Universities for the Advancement of Hydrologic Science, Inc.</p>
          <div class="flex gap-[18px] text-[15px]">
            <a v-for="l in social" :key="l.h" :href="l.h" target="_blank" rel="noopener" class="text-deep hover:text-water">{{ l.t }}</a>
          </div>
        </div>
        <div>
          <p class="text-[13px] font-semibold text-deep m-0 mb-[14px]">Explore</p>
          <div class="flex flex-col gap-[10px] text-[15px]">
            <NuxtLink v-for="l in explore" :key="l.h" :to="l.h" class="hover:text-water">{{ l.t }}</NuxtLink>
          </div>
        </div>
        <div>
          <p class="text-[13px] font-semibold text-deep m-0 mb-[14px]">Tools</p>
          <div class="flex flex-col gap-[10px] text-[15px]">
            <a v-for="l in tools" :key="l.h" :href="l.h" target="_blank" rel="noopener" class="hover:text-water">{{ l.t }}</a>
          </div>
        </div>
        <div>
          <p class="text-[13px] font-semibold text-deep m-0 mb-[14px]">Connect</p>
          <div class="flex flex-col gap-[10px] text-[15px]">
            <NuxtLink v-for="l in connect" :key="l.h" :to="l.h" class="hover:text-water">{{ l.t }}</NuxtLink>
          </div>
        </div>
      </div>

      <div class="flex flex-col min-[900px]:flex-row items-center justify-between gap-[10px] py-[28px] text-[14px] text-center">
        <span>© 2026 CUAHSI · A 501(c)(3) nonprofit · Supported by the National Science Foundation</span>
        <span class="flex flex-wrap justify-center gap-x-[22px] gap-y-[6px]">
          <NuxtLink v-for="l in footerLinks" :key="l.to" :to="l.to" class="hover:text-water">{{ l.label }}</NuxtLink>
        </span>
      </div>
    </div>
  </footer>
</template>
