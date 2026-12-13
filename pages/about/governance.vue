<script setup lang="ts">
useHead({ title: 'Governance' })
// Board and officers as listed on the legacy governance page (snapshot of 6 November 2026)
const directors = [
  { name: 'Hoori Ajami', org: 'University of California - Riverside' },
  { name: 'Amy Burgin', org: 'Iowa State University' },
  { name: 'Jon Duncan', org: 'Penn State University' },
  { name: 'Darren Ficklin', org: 'Indiana University' },
  { name: 'JP Gannon', org: 'Virginia Tech', role: 'Chair' },
  { name: 'Drew Guswa', org: 'Smith College' },
  { name: 'Paul C. Hanson', org: 'University of Wisconsin' },
  { name: 'Melissa A. Kenney', org: 'University of Minnesota' },
  { name: 'Safeeq Khan', org: 'University of California - Merced' },
  { name: 'Sarah Ledford', org: 'Georgia State University' },
  { name: 'Marco Maneta', org: 'First Street, Inc.' },
  { name: 'Ashley Matheny', org: 'University of Texas - Austin' },
  { name: 'Jennifer Merrill', org: 'Stroud Water Research Center' },
  { name: 'Diego Riveros-Iregui', org: 'University of North Carolina - Chapel Hill' },
  { name: 'Tao Wen', org: 'Syracuse University' },
]
const officers = [
  { name: 'Jordan Read', org: 'CUAHSI', role: 'President' },
  { name: 'Salli Dymond', org: 'Northern Arizona University', role: 'Secretary' },
  { name: 'Steve Architzel', org: 'University of California - San Francisco', role: 'Treasurer' },
]
</script>
<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'About', to: '/about' }, { label: 'Governance' }]">
      <template #title>Board, committees, and bylaws.</template>
      <template #lead>CUAHSI is governed by a Board of Directors elected by its member institutions, with input from advisory committees open to any interested water scientist.</template>
    </OwTitle>
    <div class="mx-auto site-container max-w-site pb-[24px]">
      <section id="board" class="mb-[64px]">
        <h2 class="m-[0_0_20px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Board of Directors</h2>
        <div class="grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
          <div v-for="m in directors" :key="m.name" class="bg-white rounded-[22px] p-[22px]">
            <p class="m-0 font-medium text-[17px] leading-[1.25]">{{ m.name }}</p>
            <p v-if="m.role" class="m-[8px_0_0] inline-block bg-pool rounded-full px-[10px] py-[3px] text-[13px] font-semibold">{{ m.role }}</p>
            <p class="m-[6px_0_0] text-[15px] leading-[1.45] text-steel">{{ m.org }}</p>
          </div>
        </div>
      </section>
      <section id="officers" class="mb-[64px]">
        <h2 class="m-[0_0_20px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Officers</h2>
        <div class="grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
          <div v-for="m in officers" :key="m.name" class="bg-white rounded-[22px] p-[22px]">
            <p class="m-0 font-medium text-[17px] leading-[1.25]">{{ m.name }}</p>
            <p v-if="m.role" class="m-[8px_0_0] inline-block bg-pool rounded-full px-[10px] py-[3px] text-[13px] font-semibold">{{ m.role }}</p>
            <p class="m-[6px_0_0] text-[15px] leading-[1.45] text-steel">{{ m.org }}</p>
          </div>
        </div>
      </section>
      <section id="advisory-committees" class="mb-[64px] bg-white rounded-[28px] p-[28px] min-[900px]:p-[40px_48px] grid grid-cols-[1fr] gap-[24px] min-[900px]:grid-cols-[minmax(0,1fr)_auto] items-center">
        <div>
          <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Advisory committees</h2>
          <p class="m-[12px_0_0] text-[17px] leading-[1.55] text-steel max-w-[36em]">Advisory committees on informatics, education and outreach, and instrumentation are open to any interested individual regardless of membership status. Committees meet virtually throughout the year and inform CUAHSI's strategic direction.</p>
        </div>
        <a href="mailto:connect@cuahsi.org" class="justify-self-start bg-deep text-white rounded-full px-[24px] py-[15px] text-[16px] font-medium whitespace-nowrap hover:bg-water">Contact us to get involved →</a>
      </section>
      <section>
        <h2 class="m-[0_0_20px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Documents</h2>
        <div class="grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)]">
          <a v-for="d in [{t:'Bylaws',d:'CUAHSI governing bylaws, last updated July 2024.',h:'https://www.cuahsi.org/uploads/library/doc/2024-07-24-Bylaws_Final.docx.pdf'},{t:'Strategic Plan 2023–2028',d:'CUAHSI strategic direction for building a sustainable organization.',h:'https://www.cuahsi.org/uploads/pages/img/Strategic-Plan-2023-Final.1.pdf'},{t:'2025 Annual Report',d:'Progress across HydroShare, training programs, and research in 2025.',h:'https://www.cuahsi.org/uploads/pages/img/2025-Annual-Report_Final_reduced.pdf'}]"
            :key="d.t" :href="d.h" target="_blank" class="block bg-white rounded-[22px] p-[22px] transition-colors hover:bg-pool">
            <p class="m-0 font-medium text-[17px] leading-[1.25]">{{ d.t }}</p>
            <p class="m-[6px_0_12px] text-[15px] leading-[1.45] text-steel">{{ d.d }}</p>
            <span class="text-[15px] font-medium text-water">Download PDF ↗</span>
          </a>
        </div>
      </section>
    </div>
  </div>
</template>
