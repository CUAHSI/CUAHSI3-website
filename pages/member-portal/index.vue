<script setup lang="ts">
useHead({
  title: 'Member Portal',
  meta: [{ name: 'description', content: 'Member representative directory and resources for CUAHSI member institutions.' }]
})

// This page is intentionally NOT gated in the frontend — a client-side password
// check cannot actually protect the data below, since static-generated pages ship
// all content in the build regardless of any JS gate. Access to this route should
// be restricted at the edge (e.g. Cloudflare Access) before this page is public.

// The directory shows names and institutions only. The email addresses in content/members/reps.json are not shown (6 Oct 2026,
// Jordan: "for now"), and they are dropped here, inside the fetch, so they are not in the page's data either: whatever this
// function returns is what ships to the browser. Do not return the whole row.
type Rep = { first_name: string; last_name: string; institution: string }
const { data: repsData } = await useAsyncData('member-reps', async (): Promise<Rep[]> => {
  const doc = await queryContent('members/reps').findOne().catch(() => null)
  const rows: any[] = Array.isArray(doc?.body) ? doc.body : []
  return rows.map(r => ({ first_name: r.first_name, last_name: r.last_name, institution: r.institution }))
})

const reps = computed<Rep[]>(() => repsData.value ?? [])

// The institutions are the member registry (composables/useMembers.ts), not the institutions that happen to have a rep row:
// a member with no representative on file is listed too
const { names: memberNames } = await useMembers()
const institutionCount = computed(() => memberNames.value.length)

const query = ref('')

// One entry per member institution, alphabetically, with its representatives. A search keeps an institution whose name
// matches (with all its representatives) or whose representatives' names match (with those)
const grouped = computed(() => {
  const q = query.value.trim().toLowerCase()
  return [...memberNames.value].sort().flatMap(inst => {
    const all = reps.value.filter(r => r.institution === inst)
    if (!q || inst.toLowerCase().includes(q)) return [{ institution: inst, reps: all }]
    const matching = all.filter(r => `${r.first_name} ${r.last_name}`.toLowerCase().includes(q))
    return matching.length ? [{ institution: inst, reps: matching }] : []
  })
})
const repCount = computed(() => grouped.value.reduce((n, g) => n + g.reps.length, 0))

const resources = [
  { title: 'Meeting minutes', desc: 'Notes from CUAHSI Membership Meetings and Board sessions.', status: 'coming soon' },
  { title: 'Governance documents', desc: 'Bylaws, committee charters, and election procedures.', status: 'coming soon' },
  { title: 'Change your representatives', desc: 'Forms to update your institution\u2019s designated CUAHSI representatives.', status: 'coming soon' },
  { title: 'Member-only mailing list', desc: 'Sign up for representative-only announcements and discussion.', status: 'coming soon' },
]
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Member Portal' }]">
      <template #title>For CUAHSI member representatives.</template>
      <template #lead>A directory of member representatives and resources for the {{ institutionCount }} institutions that make up CUAHSI.</template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site flex flex-col gap-[48px]">

      <!-- Resources -->
      <section>
        <h2 class="m-[0_0_16px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Member resources</h2>
        <div class="grid grid-cols-[1fr] gap-[14px] min-[641px]:grid-cols-[1fr_1fr] min-[901px]:grid-cols-[repeat(4,1fr)]">
          <div v-for="r in resources" :key="r.title" class="bg-white rounded-[22px] p-[20px_22px]">
            <p class="m-[0_0_6px] text-[17px] font-medium">{{ r.title }}</p>
            <p class="m-[0_0_12px] text-[15px] leading-[1.5] text-steel">{{ r.desc }}</p>
            <span class="text-[12px] font-semibold text-[#9A3412] bg-[#FFF7ED] px-[9px] py-[2px] rounded-full">{{ r.status }}</span>
          </div>
        </div>
      </section>

      <!-- Rep directory -->
      <section>
        <div class="flex items-center justify-between gap-4 flex-wrap mb-[12px]">
          <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Member representative directory</h2>
          <input v-model="query" type="text" aria-label="Search member representatives" placeholder="Search name or institution…"
            class="bg-white rounded-full px-[18px] py-[11px] text-[15px] w-[300px] max-w-full border border-steel outline-offset-2" />
        </div>
        <p class="m-[0_0_16px] text-[14px] text-steel" role="status">{{ repCount }} representative{{ repCount === 1 ? '' : 's' }} across {{ grouped.length }} institution{{ grouped.length === 1 ? '' : 's' }}</p>

        <!-- One compact row per institution: the name on the left, its representatives flowing across on the right
             (on a phone the name sits above them). Was a heading plus a card per representative. -->
        <ul v-if="grouped.length" role="list" class="list-none p-0 m-0 bg-white rounded-[22px] overflow-hidden">
          <li v-for="group in grouped" :key="group.institution"
            class="p-[10px_22px] border-b border-b-[rgba(18,48,63,.12)] last:border-b-0 min-[641px]:grid min-[641px]:grid-cols-[260px_minmax(0,1fr)] min-[641px]:gap-x-[16px] min-[641px]:items-baseline">
            <p class="m-0 text-[15px] font-semibold leading-[1.35]">{{ group.institution }}</p>
            <ul role="list" class="list-none p-0 m-[2px_0_0] min-[641px]:m-0 flex flex-wrap gap-x-[22px] gap-y-[2px]">
              <li v-for="(rep, i) in group.reps" :key="`${rep.last_name}-${rep.first_name}-${i}`" class="text-[15px] leading-[1.45]">
                {{ rep.first_name }} {{ rep.last_name }}
              </li>
              <li v-if="!group.reps.length" class="text-[15px] leading-[1.45] text-steel">No representative listed</li>
            </ul>
          </li>
        </ul>

        <p v-if="!grouped.length" class="text-[16px] text-steel p-[24px_0]">No representatives match "{{ query }}".</p>
      </section>
    </div>
  </div>
</template>
