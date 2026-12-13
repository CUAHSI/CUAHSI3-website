<template>
  <a v-if="isFile" :href="props.href" :target="props.target">
    <slot />
  </a>
  <NuxtLink v-else :href="props.href" :target="props.target">
    <slot />
  </NuxtLink>
</template>

<script setup lang="ts">
// Links written in content markdown. The content module's own ProseA renders every link as a NuxtLink, which routes
// a site path inside the app; a path to a file the site serves (an annual-report PDF, a full-size picture) has no page
// there, so a click showed the 404 page (footgun 21). A path to a file is a plain link, which the browser loads itself.
// Same props as the module's component (@nuxtjs/mdc, components/prose/ProseA.vue).
import type { PropType } from 'vue'

const props = defineProps({
  href: {
    type: String,
    default: ''
  },
  target: {
    type: String as PropType<'_blank' | '_parent' | '_self' | '_top' | (string & object) | null | undefined>,
    default: undefined,
    required: false
  }
})

// A site path whose last part has an extension (/documents/x.pdf, /program-images/y.png), with or without ?query or #hash
const isFile = computed(() => /^\/(?:[^?#]*\/)?[^/?#]+\.[a-z0-9]{2,5}(?:[?#].*)?$/i.test(props.href))
</script>
