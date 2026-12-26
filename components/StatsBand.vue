<script setup lang="ts">
// the member count is the registry's (content/members/institutions.json); the other figures are typed here.
// White figure tiles on the page ground (the Open Water look; the dark navy band it replaced went with step 8).
const { names: memberNames } = await useMembers()
const stats = computed(() => [
  { n: String(memberNames.value.length), l: 'Member institutions' },
  { n: '16K+',   l: 'HydroShare users' },
  { n: '350+',   l: 'Cyberseminars archived' },
  { n: '5,900', l: 'Newsletter subscribers' },
])
</script>

<template>
  <section class="mx-auto site-container max-w-site font-dm text-deep">
    <div class="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[12px] min-[900px]:grid-cols-[repeat(4,minmax(0,1fr))]">
      <!-- Under 380px the tiles are 134px (at 320) to 163px wide: a smaller figure and padding there, so a six-character figure such as "4,000+" fits its tile (it ran 19px into the padding at 320px) -->
      <div v-for="s in stats" :key="s.l" class="bg-white rounded-[22px] p-[22px] max-[379px]:p-[16px] min-[900px]:p-[28px]">
        <p class="m-0 font-medium text-[clamp(34px,4vw,52px)] max-[379px]:text-[30px] leading-[1] tracking-[-.035em] [font-variant-numeric:tabular-nums]">{{ s.n }}</p>
        <p class="m-[10px_0_0] text-[15px] min-[900px]:text-[17px] text-steel">{{ s.l }}</p>
      </div>
    </div>
  </section>
</template>
