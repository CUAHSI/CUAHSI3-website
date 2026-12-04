<script setup lang="ts">
// A YouTube video's thumbnail, as sharp as the box needs and no larger.
// YouTube serves mqdefault (320x180, 16:9), hqdefault (480x360, 4:3 with black bars above and below the 16:9 picture) and, for
// most uploads, maxresdefault (1280x720). The browser picks from these by `sizes` and the screen's pixel density.
// Below 640px wide (phones in portrait) the choice stops at hqdefault, or at mqdefault when the box is narrower than 16:9 (`wide`
// unset), since object-cover would then show hqdefault's bars; a phone at 3x would otherwise fetch the 1280px file for a card
// about 350px wide. At 640px and over, a box narrower than 16:9 can still show a few pixels of bar when the browser picks hqdefault.
// An upload with no maxresdefault gets a 120x90 grey placeholder that fires load, not error. The test is its 4:3 shape, since
// maxresdefault is 16:9 (its naturalWidth is scaled by the srcset, so the width alone says little); then the 1280px choice is
// dropped and the browser picks again. A load before hydration reaches no handler, so onMounted checks too.
const props = defineProps<{ id: string; alt: string; sizes: string; wide?: boolean }>()

const base = computed(() => `https://img.youtube.com/vi/${props.id}`)
const noMaxres = ref(false)
const mq = computed(() => `${base.value}/mqdefault.jpg 320w`)
const small = computed(() => `${mq.value}, ${base.value}/hqdefault.jpg 480w`)
const large = computed(() => noMaxres.value ? small.value : `${small.value}, ${base.value}/maxresdefault.jpg 1280w`)

const img = ref<HTMLImageElement | null>(null)
function check() {
  const el = img.value
  if (el?.complete && el.currentSrc.includes('/maxresdefault.') && el.naturalWidth < 1.5 * el.naturalHeight) noMaxres.value = true
}
function failed() {
  if (img.value?.currentSrc.includes('/maxresdefault.')) noMaxres.value = true
}
onMounted(check)
</script>

<template>
  <picture>
    <source media="(min-width: 640px)" :srcset="large" :sizes="sizes">
    <img ref="img" :src="`${base}/${wide ? 'hqdefault' : 'mqdefault'}.jpg`" :srcset="wide ? small : mq" :sizes="sizes" :alt="alt"
      loading="lazy" decoding="async" class="w-full h-full object-cover" @load="check" @error="failed">
  </picture>
</template>
