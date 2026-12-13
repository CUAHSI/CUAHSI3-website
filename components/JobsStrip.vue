<script setup lang="ts">
// A slim band on the home page that points at the job board: how many listings are open, the newest one, and a link.
// "Open" is the board's own rule (pages/community/jobs/index.vue): published, and no deadline or a deadline that has not passed.
// With nothing open it still shows, as a plain link to the board, so the way in is always there.
// The count is worked out again in the browser (the page's build can be days old); renderedAt is the same value the home page
// uses for its upcoming events, so the server and the first browser render agree.
const { data: jobs } = await useAsyncData('home-jobs', () =>
  queryContent('jobs').where({ published: true }).sort({ posted: -1 }).find()
)
const renderedAt = useState('home-rendered-at', () => Date.now())
onMounted(() => { renderedAt.value = Date.now() })
const open = computed(() => {
  const now = new Date(renderedAt.value)
  return (jobs.value ?? []).filter(j => !j.deadline || new Date(j.deadline) >= now)
})
const newest = computed(() => open.value[0] ?? null)
</script>

<template>
  <section aria-label="Job board" class="mx-auto site-container max-w-site mt-[16px] font-dm text-deep">
    <div class="bg-white rounded-[22px] p-[16px_22px] flex flex-wrap items-center gap-x-[18px] gap-y-[8px]">
      <span class="bg-pool rounded-full px-[10px] py-[3px] text-[13px] font-semibold">Jobs</span>
      <p v-if="newest" class="m-0 flex-1 min-w-[240px] text-[15px] leading-[1.5] text-steel">
        <strong class="font-medium text-deep">{{ open.length }} open {{ open.length === 1 ? 'position' : 'positions' }}</strong> in water science. Newest:
        <span class="text-deep">{{ newest.title }}</span>, {{ newest.organization.split(',')[0] }}.
      </p>
      <p v-else class="m-0 flex-1 min-w-[240px] text-[15px] leading-[1.5] text-steel">
        Postdocs, permanent positions, fellowships and internships in water science, collected from the community.
      </p>
      <NuxtLink to="/community/jobs" class="flex-none text-[15px] font-medium text-water hover:underline">
        Browse the job board <span aria-hidden="true">→</span>
      </NuxtLink>
    </div>
  </section>
</template>
