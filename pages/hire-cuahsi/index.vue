<script setup lang="ts">
import { SERVICE_FEE, MEMBER_FEE_DISCOUNT, MEMBER_SERVICE_FEE, MEMBER_SAVING_OF_TOTAL, memberRate, percent } from '~/composables/useServiceFee'

useHead({
  title: 'Hire CUAHSI',
  meta: [{ name: 'description', content: 'Software engineering and computing environments, agentic workflows and integrity audits, data wrangling, and workshop logistics from CUAHSI staff, for grantees, agencies and partners.' }]
})

// Issue 9: institution lookup replaces the plain toggle.
// Member roster: the registry, through composables/useMembers.ts.
type Member = { name: string; aliases?: string[] }
const { institutions: memberRegistry } = await useMembers()
const memberInstitutions = computed<Member[]>(() => memberRegistry.value)

const institutionQuery = ref('')
const matchedInstitution = ref<Member | null>(null)
const showLookupResults = ref(false)
const useLegacyToggle = ref(false) // no-JS fallback path
const isMember = ref(false) // drives the legacy toggle only

// Every match, in a list that scrolls (it was cut at the first 8 with no sign of the rest). Ranked (Jordan, 13 December 2026):
// names that start with the text first, then names with a word that starts with it, then the rest; A to Z within each. A
// member's other names in the registry (aliases: "Penn State", "UNC Charlotte") are tried only when the name does not match,
// and the list then says which one matched.
type LookupMatch = Member & { via?: string }
const lookupMatches = computed<LookupMatch[]>(() => {
  const q = institutionQuery.value.trim().toLowerCase()
  if (!q) return []
  const wordStart = new RegExp(`(^|[^a-z0-9])${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
  const rank = (text: string) => {
    const t = text.toLowerCase()
    return t.startsWith(q) ? 0 : wordStart.test(t) ? 1 : t.includes(q) ? 2 : 3
  }
  return memberInstitutions.value
    .map(m => {
      let best = rank(m.name); let via: string | undefined
      if (best === 3) for (const a of m.aliases ?? []) { const r = rank(a); if (r < best) { best = r; via = a } }
      return { m, best, via }
    })
    .filter(x => x.best < 3)
    .sort((a, b) => a.best - b.best || a.m.name.localeCompare(b.m.name))
    .map(x => ({ ...x.m, via: x.via }))
})

const isMemberConfirmed = computed(() => !!matchedInstitution.value || (useLegacyToggle.value && isMember.value))

const lookupInput = ref<HTMLInputElement | null>(null)
const changeButton = ref<HTMLButtonElement | null>(null)
// Choosing a match removes the lookup, so focus moves to "Change" (it would otherwise fall to the page)
function selectInstitution(inst: Member) {
  matchedInstitution.value = inst
  institutionQuery.value = inst.name
  showLookupResults.value = false
  nextTick(() => changeButton.value?.focus())
}
// Escape closes the list and puts focus back in the box (from a match, it would otherwise fall to the page)
function closeLookup() {
  showLookupResults.value = false
  lookupInput.value?.focus()
}
// The match list closes when focus leaves the lookup (the box and its list together), so Tab can move into the list.
// It was a template @blur calling setTimeout, which a template cannot reach: it threw on every blur and the list never closed.
function onLookupFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (!next || !(e.currentTarget as HTMLElement).contains(next)) showLookupResults.value = false
}
// Read out by a status line that stays in the page (a live region added already filled is often not announced)
const lookupStatus = computed(() => {
  if (matchedInstitution.value) return `${matchedInstitution.value.name}: member institution`
  if (!showLookupResults.value || !institutionQuery.value.trim()) return ''
  const n = lookupMatches.value.length
  return n ? `${n} member ${n === 1 ? 'institution' : 'institutions'}` : 'No member institution matches'
})
function clearInstitution() {
  matchedInstitution.value = null
  institutionQuery.value = ''
  nextTick(() => lookupInput.value?.focus())
}

const selectedService = ref('Software & infrastructure')

// Four services (Jordan, 24 December 2026): DevOps and software engineering merged into one card; agentic workflows and
// integrity audits added. Hourly ranges: software $175 to $198, agentic $176 to $207, data $115 to $136, events $69 to $82.
// Each rate includes the service fee (composables/useServiceFee.ts). Project ranges are hours times the low and high rates,
// high ends to the nearest $1,000: software 40 to 400 hours, agentic 40 to 250, data 15 to 120, events 40 to 200.
// rate to rateMax: each service's hourly range; where a job falls depends on the staff assigned (Jordan, 24 December 2026)
type ServiceDef = { tag: string; accent: string; title: string; qualifier?: string; desc: string; bullets: string[]; rate: number; rateMax?: number; range: string; label: string }
const serviceDefs: ServiceDef[] = [
  {
    tag: 'SOFTWARE & INFRASTRUCTURE',
    accent: 'oklch(0.55 0.13 245)',
    title: 'Software engineering & computing environments',
    desc: 'Get running on the model versions, environments and datasets your research needs, or extend CUAHSI platforms and connect your systems to our data services. Our software engineers and cloud DevOps engineer do the work.',
    bullets: ['NOAA NextGen Water Model setup & configuration', 'Large datasets such as NOAA AORC and USGS CONUS404, with the cloud compute to use them', 'HydroShare or JupyterHub extensions; WaterOneFlow and WaterML integrations'],
    rate: 175,
    rateMax: 198,
    range: '$7,000 – $79,000 per project',
    label: 'Software & infrastructure',
  },
  {
    tag: 'AGENTIC WORKFLOWS & AUDITS',
    accent: 'oklch(0.52 0.13 290)',
    title: 'Agentic workflows & integrity audits',
    desc: 'We build AI agent workflows for repeatable research and operations work. We also review work delivered by consultants and vendors, including work produced with AI, so you have an independent check before you rely on it.',
    bullets: ['Independent evaluation of delivered work: consultant models and tools, vendor data products, AI-generated code and reports', 'Integrity audits: claims traced to their sources, results reproduced where possible, data provenance checked', 'Agent pipelines for data harvesting, quality control and reporting, with logs your team can audit'],
    rate: 176,
    rateMax: 207,
    range: '$7,000 – $52,000 per project',
    label: 'Agentic workflows & integrity audits',
  },
  {
    tag: 'DATA WRANGLING',
    accent: 'oklch(0.53 0.12 200)',
    title: 'Data wrangling, munging & publication formatting',
    desc: 'Hands-on help cleaning, restructuring, and formatting datasets so they meet funder sharing requirements and are genuinely ready to publish.',
    bullets: ['Format conversion & schema alignment', 'Metadata & FAIR-compliance review', 'QC on large observational records'],
    rate: 115,
    rateMax: 136,
    range: '$1,750 – $16,000 per dataset',
    label: 'Data wrangling',
  },
  {
    tag: 'EVENTS & LOGISTICS',
    accent: 'oklch(0.54 0.12 150)',
    title: 'Training workshop setup & logistics',
    desc: 'End-to-end support running a workshop or training event — recruiting participants, handling registration, and managing day-of logistics.',
    bullets: ['Participant recruiting & outreach', 'Registration & communications', 'On-site or virtual event logistics', 'Venue, travel and participant costs are billed at cost, on top of staff time'],
    rate: 69,
    rateMax: 82,
    range: '$2,800 – $16,000 per workshop',
    label: 'Events & logistics',
  },
]

// The listed rates include the service fee; a confirmed member pays the member's fee instead (composables/useServiceFee.ts)
function displayRate(rate: number) {
  return isMemberConfirmed.value ? memberRate(rate) : rate
}

// The $100 example of how a rate is built (Jordan, 24 December 2026: the parts by name, no per-role salary figures)
const exampleCost = 100
const exampleFee = Math.round(exampleCost * SERVICE_FEE)
const exampleMemberFee = Math.round(exampleCost * MEMBER_SERVICE_FEE)

function selectService(label: string) {
  selectedService.value = label
}

const quoteMailto = computed(() => `mailto:connect@cuahsi.org?subject=${encodeURIComponent(`Quote request: ${selectedService.value}`)}`)

</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Hire CUAHSI' }]">
      <template #title>Put our staff on your project.</template>
      <template #lead>Software and infrastructure, agentic workflows and integrity audits, data wrangling, and workshop logistics from our science and engineering staff, for grantees, agencies and partners. Revenue sustains the free tools and data CUAHSI provides the whole community.</template>
    </OwTitle>

    <!-- Intro + institution lookup -->
    <div class="mx-auto site-container max-w-site">
      <div class="grid grid-cols-[1fr] gap-[24px] items-center min-[901px]:grid-cols-[1.3fr_.7fr] bg-white rounded-[22px] p-[24px_26px] mb-[14px]">
        <p class="m-0 text-[18px] leading-[1.55] text-[#24414F]">
          Engagements are scoped individually and typically support grant-funded research, but we're open to work with agencies and partner organizations too.
        </p>
        <!-- z-20: the match list opens over the service cards, whose stretched buttons are z-10 -->
        <div class="bg-ground rounded-[18px] p-[14px_16px] relative z-20">
          <p class="m-[0_0_6px] text-[15px] font-semibold">Member institution rates</p>

          <p class="sr-only" role="status">{{ lookupStatus }}</p>

          <!-- Confirmed state -->
          <div v-if="matchedInstitution" class="flex items-center justify-between gap-2">
            <p class="m-0 text-[14px] font-medium text-[#15803D]">✓ {{ matchedInstitution.name }} — member institution</p>
            <button ref="changeButton" @click="clearInstitution" class="text-[14px] font-medium text-steel cursor-pointer underline hover:text-water">Change</button>
          </div>

          <!-- Lookup input -->
          <div v-else @focusout="onLookupFocusOut" @keydown.esc="closeLookup">
            <input ref="lookupInput" v-model="institutionQuery" @focus="showLookupResults = true" @click="showLookupResults = true" @input="showLookupResults = true"
              type="text" aria-label="Find your institution" placeholder="Find your institution…"
              class="w-full bg-white rounded-full px-[16px] py-[9px] text-[15px] border border-steel outline-offset-2" />
            <!-- mousedown.prevent keeps focus in the search box, so a click in the list does not close it before the click lands
                 (checked in Chrome on macOS; scrollbar drags, other browsers and touch not checked) -->
            <div v-if="showLookupResults && lookupMatches.length" @mousedown.prevent class="bg-white absolute left-[16px] right-[16px] top-full mt-[4px] rounded-[14px] [box-shadow:0_8px_24px_rgba(18,48,63,.16)] z-10 overflow-hidden">
              <p class="m-0 px-[14px] py-[7px] text-[13px] text-steel border-b border-b-[rgba(18,48,63,.12)]" aria-hidden="true">{{ lookupMatches.length }} member {{ lookupMatches.length === 1 ? 'institution' : 'institutions' }}</p>
              <div class="max-h-[320px] overflow-y-auto overscroll-contain">
              <button v-for="m in lookupMatches" :key="m.name" @click="selectInstitution(m)"
                class="block w-full text-left p-[10px_14px] text-[15px] bg-white border-b border-b-[rgba(18,48,63,.12)] last:border-b-0 cursor-pointer hover:bg-ground">
                {{ m.name }}<span v-if="m.via" class="text-[13px] text-steel"> · matches “{{ m.via }}”</span>
              </button>
              </div>
            </div>
            <p v-if="institutionQuery && !lookupMatches.length" class="m-[8px_0_0] text-[14px] text-steel">
              Not a member? <NuxtLink to="/about/membership" class="text-water font-medium">Your institution can join →</NuxtLink>
            </p>
          </div>

          <!-- No-JS / plain toggle fallback. Static text only: the browser keeps a noscript's contents as raw text when scripts run, so an interpolation here is a hydration mismatch (seen 24 December 2026) -->
          <noscript>
            <div class="flex items-center gap-3 mt-2">
              <span class="text-[14px] text-steel">Member university? Members get a discount on the service fee in our rates, once our team confirms membership. How rates are built is set out below.</span>
            </div>
          </noscript>
        </div>
      </div>

      <!-- Issue 4: eligibility banner — free campus visits vs. paid work -->
      <div class="bg-pool rounded-[22px] p-[16px_24px] mb-[32px] flex items-center gap-[10px] flex-wrap">
        <span class="text-[16px] text-[#33505F]">
          <strong class="font-semibold text-deep">Member university?</strong> Many training and consultation needs are covered free by a campus visit — check that first.
        </span>
        <NuxtLink to="/community/campus-visits" class="text-[16px] font-semibold text-deep hover:underline">Campus visits →</NuxtLink>
      </div>

      <!-- Service category cards -->
      <div class="grid grid-cols-[1fr] gap-[14px] min-[641px]:grid-cols-[1fr_1fr]" role="group" aria-label="Service type">
        <div v-for="s in serviceDefs" :key="s.label" class="relative bg-white rounded-[22px] p-[24px_26px] flex flex-col">
          <!-- The whole card selects this service: an empty button stretched over it, so the card keeps its headings and list for screen readers -->
          <button type="button" :aria-pressed="selectedService === s.label ? 'true' : 'false'" :aria-label="`Choose ${s.title}`" @click="selectService(s.label)"
            class="absolute inset-0 z-10 cursor-pointer rounded-[22px] hover:shadow-[0_0_0_2px_rgba(31,111,178,.25)] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-water"></button>
          <span class="self-start inline-flex items-center gap-[7px] bg-ground rounded-full px-[11px] py-[4px] text-[12px] font-semibold tracking-[.04em]">
            <span class="w-[8px] h-[8px] rounded-full" :style="`background:${s.accent}`"></span>{{ s.tag }}
          </span>
          <h2 class="m-[14px_0_4px] text-[24px] font-medium leading-[1.2] tracking-[-.01em]">{{ s.title }}</h2>
          <p v-if="s.qualifier" class="m-[0_0_10px] text-[14px] font-medium text-steel">{{ s.qualifier }}</p>
          <p class="m-[0_0_16px] text-[16px] leading-[1.55] text-steel">{{ s.desc }}</p>
          <ul class="flex flex-col gap-2 list-none p-0 m-0">
            <li v-for="b in s.bullets" :key="b" class="flex items-start gap-[10px]">
              <span class="rounded-full flex-none mt-[7px] w-[7px] h-[7px]" :style="`background:${s.accent};`"></span>
              <span class="text-[15px] leading-[1.45]">{{ b }}</span>
            </li>
          </ul>
          <div class="flex items-center justify-between mt-auto pt-[16px] border-t border-t-[rgba(18,48,63,.12)]">
            <span class="text-[22px] font-medium [font-variant-numeric:tabular-nums]">${{ displayRate(s.rate) }}<template v-if="s.rateMax">–${{ displayRate(s.rateMax) }}</template>/hr</span>
            <span class="text-[14px] text-steel">{{ s.range }}</span>
          </div>
        </div>
      </div>

      <!-- How a rate is built: our cost, then the service fee, with the member discount on the fee only -->
      <div class="rounded-[22px] bg-white p-[26px_28px] mt-[14px]">
        <h2 class="m-[0_0_10px] text-[24px] font-medium leading-[1.2] tracking-[-.01em]">How our rates are built</h2>
        <p class="m-[0_0_16px] text-[17px] leading-[1.6] text-[#24414F] max-w-[44em]">
          Each rate is our cost for the staff time, plus a service fee. Our cost is the same for every client: salary, fringe benefits and overhead. Rates are a range because that cost depends on the staff assigned to the work. The service fee is {{ percent(SERVICE_FEE) }}. Member institutions get {{ percent(MEMBER_FEE_DISCOUNT) }} off the service fee, so they pay a {{ percent(MEMBER_SERVICE_FEE) }} fee. The discount is on the fee only, not on our cost.
        </p>
        <div class="overflow-x-auto">
          <table class="w-full max-w-[640px] border-collapse text-[16px] [font-variant-numeric:tabular-nums]">
            <caption class="text-left text-[15px] text-steel pb-[8px]">For each ${{ exampleCost }} of our cost</caption>
            <thead>
              <tr class="border-b border-b-[rgba(18,48,63,.2)]">
                <th scope="col" class="text-left font-semibold p-[8px_12px_8px_0]"><span class="sr-only">Part of the rate</span></th>
                <th scope="col" class="text-right font-semibold p-[8px_12px]">Nonmember</th>
                <th scope="col" class="text-right font-semibold p-[8px_0_8px_12px]">Member</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border-b border-b-[rgba(18,48,63,.12)]">
                <th scope="row" class="text-left font-normal p-[10px_12px_10px_0]">Our cost: salary, fringe benefits, overhead</th>
                <td class="text-right p-[10px_12px]">${{ exampleCost }}</td>
                <td class="text-right p-[10px_0_10px_12px]">${{ exampleCost }}</td>
              </tr>
              <tr class="border-b border-b-[rgba(18,48,63,.12)]">
                <th scope="row" class="text-left font-normal p-[10px_12px_10px_0]">Service fee: {{ percent(SERVICE_FEE) }}, or {{ percent(MEMBER_SERVICE_FEE) }} for members ({{ percent(MEMBER_FEE_DISCOUNT) }} off the fee)</th>
                <td class="text-right p-[10px_12px]">${{ exampleFee }}</td>
                <td class="text-right p-[10px_0_10px_12px] text-[#15803D] font-medium">${{ exampleMemberFee }}</td>
              </tr>
              <tr>
                <th scope="row" class="text-left font-semibold p-[10px_12px_10px_0]">You pay</th>
                <td class="text-right font-semibold p-[10px_12px]">${{ exampleCost + exampleFee }}</td>
                <td class="text-right font-semibold p-[10px_0_10px_12px]">${{ exampleCost + exampleMemberFee }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="m-[14px_0_0] text-[15px] leading-[1.6] text-steel">
          A member saves ${{ exampleFee - exampleMemberFee }} on that ${{ exampleCost + exampleFee }}, about {{ percent(MEMBER_SAVING_OF_TOTAL) }} of the total. Find your institution above to see member rates on each service.
        </p>
      </div>

      <!-- Writing a proposal -->
      <div class="rounded-[22px] bg-white p-[26px_28px] mt-[14px]">
        <h2 class="m-[0_0_10px] text-[24px] font-medium leading-[1.2] tracking-[-.01em]">Writing a grant proposal that involves CUAHSI?</h2>
        <p class="m-[0_0_14px] text-[17px] leading-[1.6] text-[#24414F] max-w-[44em]">
          The services above are exactly what most proposals should budget for CUAHSI as a consultant or contractor line item — whether you already have funds in hand or are writing them into a proposal now. That's the most common and straightforward way to bring us onto a project, in either case.
        </p>
        <p class="m-[0_0_14px] text-[17px] leading-[1.6] text-[#24414F] max-w-[44em]">
          Two narrower situations call for something different:
        </p>
        <div class="grid grid-cols-[1fr] gap-[14px] min-[641px]:grid-cols-[1fr_1fr]">
          <div class="bg-ground rounded-[18px] p-[18px_20px]">
            <p class="m-[0_0_6px] text-[17px] font-semibold">Letters of Collaboration</p>
            <p class="m-0 text-[15px] leading-[1.55] text-steel">If your proposal asks CUAHSI to commit to something we already have dedicated funding to support, we can provide a letter of collaboration at no cost — there's no fee-for-service need here, since the work is already funded on our end.</p>
          </div>
          <div class="bg-ground rounded-[18px] p-[18px_20px]">
            <p class="m-[0_0_6px] text-[17px] font-semibold">Named collaborator on your grant</p>
            <p class="m-0 text-[15px] leading-[1.55] text-steel">This is <em>not</em> a lighter-weight option — naming a CUAHSI staff member as a collaborator requires staffing a PI, with more proposal prep and ongoing project oversight than a scoped engagement. We reserve this for projects where CUAHSI's intellectual leadership on genuinely new work is actually needed.</p>
          </div>
        </div>
        <p class="m-[14px_0_0] text-[15px] leading-[1.6] text-steel">
          Not sure which fits your proposal? <NuxtLink to="/contact" class="text-water font-medium">Ask us</NuxtLink> — most of the time, the answer is simply to line-item us above.
        </p>
      </div>

      <!-- Quote request -->
      <div class="quote-panel bg-deep rounded-[28px] mt-[14px]">
        <span class="inline-block bg-[rgba(255,255,255,.12)] rounded-full px-[12px] py-[4px] text-[14px] font-semibold text-pool">Get a quote</span>
        <h2 class="m-[16px_0_20px] text-[30px] min-[900px]:text-[36px] font-medium leading-[1.1] tracking-[-.02em] text-white">
          Tell us what you need — {{ selectedService }} and other work welcome.
        </h2>
        <p class="m-[0_0_24px] text-[17px] leading-[1.55] text-[#B9D3E3] max-w-[36em]">
          Send us a short note with what you need, your organization, a rough budget range and when you need it.
        </p>
        <a :href="quoteMailto" class="inline-block bg-white text-deep rounded-full text-[16px] font-semibold px-[26px] py-[13px] hover:bg-pool">
          E-mail connect@cuahsi.org
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.quote-panel { padding: 44px 48px; }
@media (max-width: 640px) {
  .quote-panel { padding: 28px 22px; }
}
</style>
