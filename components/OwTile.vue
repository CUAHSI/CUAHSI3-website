<script setup lang="ts">
// A photo tile of the Open Water look (direction C): a rounded photo with a white label card at its foot, the whole tile one
// link. Without an image it is a plain coloured tile with the label and a line of text. The grid around it sets its size.
defineProps<{
  to: string
  label: string
  image?: string
  alt?: string        // leave empty when the label says all the picture adds
  text?: string       // a line under the label
  position?: string   // object-position for the crop, e.g. "50% 30%"
  large?: boolean
  credit?: string     // the photographer, shown small in the top corner (C2: a picture keeps its credit); kept out of the link's name
  eager?: boolean     // the first tile on the screen
}>()
</script>

<template>
  <NuxtLink :to="to" class="group relative block h-full min-h-[160px] rounded-[22px] overflow-hidden font-dm text-deep"
    :class="image ? 'bg-white' : 'bg-pool p-[24px] flex flex-col justify-end'">
    <template v-if="image">
      <img :src="image" :alt="alt ?? ''" :loading="eager ? 'eager' : 'lazy'" class="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" :style="position ? `object-position:${position}` : undefined">
      <span v-if="credit" aria-hidden="true" class="absolute top-[10px] right-[10px] bg-[rgba(18,48,63,.72)] text-white rounded-full px-[9px] py-[3px] text-[12px] leading-[1.3]">{{ credit }}</span>
      <span class="absolute left-[12px] right-[12px] bottom-[12px] bg-white rounded-[14px]" :class="large ? 'p-[18px_20px]' : 'p-[13px_15px]'">
        <span class="block font-medium leading-[1.2]" :class="large ? 'text-[22px]' : 'text-[17px]'">{{ label }}</span>
        <span v-if="text" class="block leading-[1.4] text-steel mt-[4px]" :class="large ? 'text-[15px]' : 'text-[14px]'">{{ text }}</span>
      </span>
    </template>
    <template v-else>
      <span class="block font-medium text-[22px] leading-[1.2]">{{ label }}</span>
      <span v-if="text" class="block text-[15px] leading-[1.4] text-[#33505F] mt-[6px]">{{ text }}</span>
    </template>
  </NuxtLink>
</template>
