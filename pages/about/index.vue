<script setup lang="ts">
useHead({ title: 'About CUAHSI' })

// the member count, from the registry (content/members/institutions.json), not typed here
const { names: memberNames } = await useMembers()
const memberCount = computed(() => memberNames.value.length)

const timeline = computed(() => [
  { year: '1984', text: 'NSF Hydrology and Hydraulics Program discontinued, catalyzing community organizing' },
  { year: '1987', text: 'Committee on Hydrologic Sciences established by the National Research Council' },
  { year: '1991', text: 'Opportunities in Hydrologic Sciences (the "blue book") published by the National Academies' },
  { year: '1992', text: 'NSF-GEO establishes a core program in hydrologic sciences with $2M initial funding' },
  { year: '2001', text: 'CUAHSI incorporated in Washington D.C. with 33 founding member universities' },
  { year: '2003', text: 'Cyberseminar program launched, now 350+ recordings on YouTube' },
  { year: '2026', text: `25th anniversary: ${memberCount.value} members, 16,000+ HydroShare users` },
])
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'About' }]">
      <template #title>Advancing water science through shared infrastructure and community.</template>
      <template #lead>The Consortium of Universities for the Advancement of Hydrologic Science, Inc. (CUAHSI) is a nonprofit founded in 2001, with {{ memberCount }} member universities and organizations.</template>
      <div class="flex gap-[10px] flex-wrap">
        <a href="https://www.cuahsi.org/uploads/pages/doc/2025-About-CUAHSI-Flyer-2.pdf" target="_blank" class="bg-white rounded-full px-[20px] py-[12px] text-[15px] font-medium hover:bg-pool">Download brochure →</a>
        <a href="https://www.cuahsi.org/uploads/pages/img/2025-Annual-Report_Final_reduced.pdf" target="_blank" class="bg-white rounded-full px-[20px] py-[12px] text-[15px] font-medium hover:bg-pool">2025 Annual Report →</a>
      </div>
    </OwTitle>

    <div class="mx-auto site-container max-w-site">
      <!-- The section's pages as tiles (photos from the repository until communications supply tile photos) -->
      <section aria-label="About CUAHSI" class="grid grid-cols-[1fr] auto-rows-[300px] gap-[12px] sm:auto-rows-[240px] sm:grid-cols-[repeat(2,minmax(0,1fr))] min-[900px]:grid-cols-[repeat(4,minmax(0,1fr))] min-[900px]:auto-rows-[280px] min-[900px]:gap-[16px]">
        <div class="sm:col-span-2 sm:row-span-2">
          <OwTile to="/about/team" label="Our team" text="20+ staff and contractors across research, engineering, programs, operations, and communications." large
            image="/story-images/2025-agu-community-gathering.jpg" alt="" position="50% 30%" eager />
        </div>
        <div class="sm:col-span-2">
          <OwTile to="/about/impact" label="Impact" text="Selected outcomes from CUAHSI programs." large
            image="/story-images/2026-snow-field-school.jpg" alt="" position="50% 40%" credit="Julia Masterman" />
        </div>
        <OwTile to="/about/membership" label="Membership" :text="`Join a network of ${memberCount} universities and organizations advancing water science together.`" image="/story-images/2026-campus-outreach-engagement-summit.jpg" alt="" credit="Abner Bogan" />
        <OwTile to="/about/governance" label="Governance" text="Board of Directors elected by membership, advisory committees, and organizational bylaws." image="/story-images/2026-cuahsi-turns-25-town-hall.jpg" alt="" position="70% 50%" credit="Danielle Tijerina-Kreuzer" />
      </section>
      <div class="mt-[12px] min-[900px]:mt-[16px] grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,minmax(0,1fr))] min-[900px]:gap-[16px]">
        <div class="min-h-[160px]">
          <OwTile to="/about/documents" label="Documents & policies" text="The documents that say how CUAHSI works and what it has done, in one place." />
        </div>
        <NuxtLink id="contact" to="/contact" class="min-h-[160px] rounded-[22px] bg-deep text-white p-[24px] flex flex-col justify-end hover:bg-[#1b4256]">
          <span class="block font-medium text-[22px] leading-[1.2]">Get in touch</span>
          <span class="block text-[15px] leading-[1.4] text-[#CFE3EF] mt-[6px]">Technical help, membership, paid work, or press — one page routes you to the right team.</span>
        </NuxtLink>
      </div>

      <!-- Mission / Vision / Values -->
      <section id="mission" class="mt-[64px] grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[1fr_1fr_1fr] min-[900px]:gap-[16px] scroll-mt-[110px]">
        <div class="bg-white rounded-[22px] p-[24px] min-[900px]:p-[28px]">
          <h2 class="m-[0_0_10px] text-[15px] font-semibold text-steel">Mission</h2>
          <p class="m-0 text-[19px] leading-[1.45]">To empower the water community and advance science through collaboration, infrastructure, and education.</p>
        </div>
        <div class="bg-white rounded-[22px] p-[24px] min-[900px]:p-[28px]">
          <h2 class="m-[0_0_10px] text-[15px] font-semibold text-steel">Vision</h2>
          <p class="m-0 text-[19px] leading-[1.45]">A thriving water community — enabled by shared resources — developing an integrated understanding of water, earth, ecosystems, and society to meet human and environmental needs.</p>
        </div>
        <div class="bg-white rounded-[22px] p-[24px] min-[900px]:p-[28px]">
          <h2 class="m-[0_0_10px] text-[15px] font-semibold text-steel">Values</h2>
          <div class="flex flex-col gap-[10px]">
            <p v-for="v in [['Strategic collaborators','connecting people and institutions across water science'],['Innovative catalysts','making high-value tools and ideas accessible to all'],['Impactful leaders','delivering lasting change for the greater good']]" :key="v[0]" class="m-0 text-[16px] leading-[1.4]">
              <span class="font-semibold">{{ v[0] }}</span><span class="text-steel"> — {{ v[1] }}</span>
            </p>
          </div>
        </div>
      </section>

      <!-- What we do -->
      <section id="what-we-do" class="mt-[64px] scroll-mt-[110px]">
        <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Three core capabilities.</h2>
        <p class="m-[12px_0_24px] text-[17px] leading-[1.55] text-steel max-w-[40em]">CUAHSI connects water scientists across universities, trains the next generation, and builds the infrastructure their research depends on. Our programs are available to everyone — students, educators, agencies, and community scientists.</p>
        <div class="grid grid-cols-[1fr] gap-[12px] sm:grid-cols-[repeat(2,1fr)] min-[900px]:grid-cols-[repeat(3,1fr)] min-[900px]:gap-[16px]">
          <div v-for="w in [
            {title:'Data infrastructure',desc:'We operate HydroShare, a repository where water scientists publish, share and work together on data, models and code. We build software that makes it easier to find, manage, and publish data following FAIR principles.',cta:'Explore our tools',to:'/data-platforms'},
            {title:'Training & community',desc:'We deliver field workshops, virtual university courses, cyberseminars, fellowships, and summer institutes that build skills and connect water scientists at every career stage.',cta:'Browse training',to:'/learn-train'},
            {title:'Cyberinfrastructure & data innovation',desc:'Our research team develops new software, standards, and frameworks that advance the way water data is collected, modeled, and shared — including cloud computing tools and model evaluation frameworks.',cta:'Browse highlights',to:'/highlights'},
          ]" :key="w.title" class="bg-white rounded-[22px] p-[24px] min-[900px]:p-[28px] flex flex-col">
            <h3 class="m-[0_0_10px] font-medium text-[21px] leading-[1.2]">{{ w.title }}</h3>
            <p class="m-[0_0_16px] text-[16px] leading-[1.55] text-steel flex-1">{{ w.desc }}</p>
            <NuxtLink :to="w.to" class="self-start text-[15px] font-medium text-water hover:underline">{{ w.cta }} →</NuxtLink>
          </div>
        </div>
      </section>

      <!-- History -->
      <section id="history" class="mt-[64px] bg-white rounded-[28px] p-[24px] min-[900px]:p-[40px_48px] grid grid-cols-[1fr] gap-[40px] min-[900px]:grid-cols-[minmax(0,1fr)_280px] scroll-mt-[110px]">
        <div>
          <h2 class="m-0 font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">History</h2>
          <p class="m-[16px_0_16px] text-[17px] leading-[1.65] text-[#24414F]">CUAHSI was incorporated in June 2001 following recognition of the need for the water science community to organize and extend the national and international research portfolio — particularly to develop shared infrastructure for investigating the behavior and effect of water in large and complex environmental systems.</p>
          <p class="m-[0_0_16px] text-[17px] leading-[1.65] text-[#24414F]">The path to CUAHSI began two decades earlier. Following a reorganization at NSF in 1984 that discontinued the Hydrology and Hydraulics Program, the community spent years building the case for renewed investment. In 1991, the National Academies published <em>Opportunities in Hydrologic Sciences</em> — widely known as the "blue book" — establishing the case for a coordinated national infrastructure investment in hydrologic science.</p>
          <p class="m-0 text-[17px] leading-[1.65] text-[#24414F]">2026 marks CUAHSI's 25th anniversary. From 33 founding members to {{ memberCount }} today, the organization has grown alongside the field.</p>
        </div>
        <ol class="list-none m-0 p-0 flex flex-col">
          <li v-for="(t, i) in timeline" :key="t.year" class="flex pb-[16px]">
            <div class="flex flex-col items-center mr-[14px] flex-none">
              <div class="rounded-full w-[10px] h-[10px] mt-[5px] flex-none" :class="i === timeline.length - 1 ? 'bg-water' : 'bg-pool'"></div>
              <div v-if="i < timeline.length - 1" class="w-[2px] bg-ground flex-1 mt-[4px]"></div>
            </div>
            <div>
              <p class="m-0 text-[15px] font-semibold [font-variant-numeric:tabular-nums]">{{ t.year }}</p>
              <p class="m-[2px_0_0] text-[14px] leading-[1.45] text-steel">{{ t.text }}</p>
            </div>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>
