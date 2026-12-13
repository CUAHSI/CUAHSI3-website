<script setup lang="ts">
// A pill button used in filter rows. The page keeps its own filter logic and passes @click, which falls
// through to the button. Its users: about/membership, learn-train/cyberseminars and graduate-programs (navy),
// community/jobs and events (gray), about/impact (category, which needs `color`, and year).
// Since Open Water step 6 every variant has the Open Water look: a white pill on the page ground, deep blue when
// active; a category chip, when active, takes its own colour. The variants are kept so each page keeps its call.
const props = defineProps<{
  active: boolean
  variant: 'navy' | 'gray' | 'category' | 'year'
  color?: string
}>()

const style = computed(() => {
  const on = props.active ? (props.variant === 'category' && props.color ? props.color : '#12303F') : ''
  return on
    ? `background:${on};color:#fff;border:1px solid ${on};`
    : 'background:#fff;color:#12303F;border:1px solid rgba(18,48,63,.12);'
})
</script>

<template>
  <button type="button" :aria-pressed="active ? 'true' : 'false'" :style="style" class="font-dm text-[14px] font-medium leading-[1.2] px-[15px] py-[8px] rounded-full cursor-pointer [font-variant-numeric:tabular-nums] hover:shadow-[0_0_0_2px_rgba(31,111,178,.25)]"><slot /></button>
</template>
