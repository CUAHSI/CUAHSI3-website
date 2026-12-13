<script setup lang="ts">
useHead({
  title: 'Bring CUAHSI to your campus',
  meta: [{ name: 'description', content: 'CUAHSI staff are available for free seminars, hands-on workshops, and consultations at universities, colleges, and research institutions — in person or virtual.' }]
})

const offerings = [
  {
    icon: '🎤',
    duration: '1 hour',
    format: 'Seminar or webinar',
    title: 'Introduction to CUAHSI',
    desc: 'An overview of CUAHSI programs, data tools, and services — what HydroShare is, what training programs exist, how to get involved, and what membership means. Tailored to your department and audience.',
    goodFor: ['Department seminars', 'New grad student orientation', 'Faculty meetings', 'Virtual delivery'],
  },
  {
    icon: '💻',
    duration: '1–2 hours',
    format: 'Hands-on workshop',
    title: 'Water data tools workshop',
    desc: 'A practical session introducing HydroShare and cloud computing tools. Participants explore finding data, uploading and sharing datasets, and running analyses in JupyterHub. Ideal for courses or research groups starting a project.',
    goodFor: ['Graduate courses', 'Research lab groups', 'Data science courses', 'In-person or virtual'],
  },
  {
    icon: '🔬',
    duration: '2–3 hours',
    format: 'Workshop',
    title: 'FAIR data practices and reproducible workflows',
    desc: 'In-depth workshop on data management planning, FAIR and CARE principles, and reproducible workflow design using HydroShare and Jupyter. Designed for researchers preparing to publish data or comply with NSF public access requirements.',
    goodFor: ['Advanced grad students', 'Postdocs', 'Research groups', 'In-person or virtual'],
  },
  {
    icon: '🤝',
    duration: 'Flexible',
    format: 'Consultation',
    title: 'One-on-one or small group consultation',
    desc: 'Direct support from a CUAHSI data scientist. Useful for lab groups at the start of a project, preparing a data management plan, navigating a specific data challenge, or getting HydroShare set up for a course or field campaign.',
    goodFor: ['PIs and research groups', 'Grant preparation support', 'Data publishing help', 'Remote'],
  },
  {
    icon: '🏫',
    duration: '1–2 hours',
    format: 'Faculty or leadership meeting',
    title: 'Integrating CUAHSI learning resources into your curriculum',
    desc: 'A conversation for faculty, department chairs, and deans about how CUAHSI learning resources can strengthen existing course offerings — with no new infrastructure required. Topics include: how the CUAHSI Virtual University works and how students earn credit at their home institution; using HydroLearn modules in existing hydrology and water resources courses; hosting or drawing on instructional materials through the Water Content Portal; and setting up JupyterHub for classroom use so students can run data and code examples without local environment or package installation headaches.',
    goodFor: ['Faculty', 'Department chairs', 'Deans and curriculum committees', 'Program coordinators'],
  },
]

const recentVisits = [
  { inst: 'Hamilton College', type: 'HydroShare workshop', context: 'Dr. Heather Kropp course' },
  { inst: 'University of Florida', type: 'Water data services session', context: 'Water Institute Student Showcase' },
  { inst: 'University of Iowa', type: 'CUAHSI vision seminar', context: 'Iowa Flood Center' },
  { inst: 'Iowa State University', type: 'CUAHSI vision seminar', context: 'Water Resilience Collaborative' },
  { inst: 'University of Nebraska', type: 'Department presentation', context: 'Campus visit series' },
]

const targets = [
  { label: 'Prospective member institutions', desc: 'Universities not yet in CUAHSI membership who work in water science — like departments we know through existing collaborations.' },
  { label: 'New member institutions', desc: 'Recently joined members whose faculty and students may not yet know what CUAHSI offers.' },
  { label: 'Primarily undergraduate institutions', desc: 'PUIs where CUAHSI tools and training can have outsized impact on student research readiness at lower resource cost.' },
  { label: 'Professional society partners', desc: 'Discipline-adjacent communities at AGU, AWRA, ASCE, ESIP, and ecological science conferences where CUAHSI can build new connections.' },
]
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Community', to: '/community' }, { label: 'Campus visits' }]">
      <template #title>Bring CUAHSI to your campus</template>
      <template #lead>
        CUAHSI staff are available for free seminars, hands-on workshops, and consultations at
        universities, colleges, and research institutions — in person or virtual.
      </template>
      <p class="m-[0_0_22px] text-[17px] text-steel leading-[1.6] max-w-[40em]">
        These visits introduce water scientists and students to CUAHSI programs and tools, support
        data-ready research practices, and help us connect with new communities. We welcome requests
        from member institutions, prospective members, and the broader water science community.
      </p>
      <div class="flex gap-[10px] flex-wrap">
        <a href="mailto:connect@cuahsi.org?subject=Campus visit request"
          class="text-[15px] font-medium px-[20px] py-[10px] bg-deep text-white rounded-full hover:bg-water">
          Request a visit
        </a>
        <a href="/cuahsi-campus-visit-flyer.pdf" target="_blank" rel="noopener"
          class="text-[15px] font-medium px-[20px] py-[10px] bg-white rounded-full hover:text-water">
          Download one-pager ↗
        </a>
      </div>
    </OwTitle>

    <div class="mx-auto site-container max-w-site flex flex-col gap-[56px]">
      <!-- Recent visits -->
      <section>
        <h2 class="m-[0_0_10px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Recent visits</h2>
        <div class="grid grid-cols-[1fr] sm:grid-cols-[repeat(2,minmax(0,1fr))] min-[900px]:grid-cols-[repeat(3,minmax(0,1fr))] gap-[12px] mt-[16px]">
          <div v-for="v in recentVisits" :key="v.inst" class="bg-white rounded-[22px] p-[18px_22px]">
            <p class="m-[0_0_4px] text-[17px] font-medium">{{ v.inst }}</p>
            <p class="m-[0_0_2px] text-[15px]">{{ v.type }}</p>
            <p class="m-0 text-[14px] text-steel">{{ v.context }}</p>
          </div>
        </div>
      </section>

      <!-- Menu of options -->
      <section>
        <h2 class="m-[0_0_10px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Menu of options</h2>
        <p class="m-[0_0_22px] text-[17px] text-steel leading-[1.55] max-w-[40em]">
          Most visits combine elements — a seminar followed by a hands-on session, or a lab consultation
          after a department talk. We tailor content to your audience and needs.
        </p>
        <div class="grid grid-cols-[1fr] min-[900px]:grid-cols-[repeat(2,minmax(0,1fr))] gap-[14px]">
          <div v-for="o in offerings" :key="o.title" class="bg-white rounded-[22px] p-[22px_24px] flex flex-col">
            <div class="flex items-start gap-[12px] mb-[10px]">
              <span class="text-[24px] shrink-0 mt-[2px]" aria-hidden="true">{{ o.icon }}</span>
              <div>
                <p class="m-[0_0_6px] text-[19px] font-medium leading-[1.3]">{{ o.title }}</p>
                <div class="flex gap-[6px] flex-wrap">
                  <span class="text-[13px] px-[10px] py-[2px] rounded-full bg-ground">{{ o.duration }}</span>
                  <span class="text-[13px] px-[10px] py-[2px] rounded-full bg-pool">{{ o.format }}</span>
                </div>
              </div>
            </div>
            <p class="m-[0_0_14px] text-[16px] text-steel leading-[1.55] flex-1">{{ o.desc }}</p>
            <div class="border-t border-t-[rgba(18,48,63,.12)] pt-[12px]">
              <p class="m-[0_0_6px] text-[13px] font-semibold text-steel">Works well for</p>
              <div class="flex flex-wrap gap-[6px]">
                <span v-for="g in o.goodFor" :key="g" class="text-[13px] px-[10px] py-[2px] rounded-full bg-ground">
                  {{ g }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Included with membership vs. Fee-for-service -->
      <section>
        <h2 class="m-[0_0_10px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">What's included, and what isn't</h2>
        <p class="m-[0_0_22px] text-[17px] text-steel leading-[1.55] max-w-[40em]">
          Campus visits above are free for member institutions. Larger, ongoing, or highly customized engagements
          are fee-for-service work through Hire CUAHSI.
        </p>
        <div class="grid grid-cols-[1fr] min-[900px]:grid-cols-[repeat(2,minmax(0,1fr))] gap-[14px]">
          <div class="bg-white rounded-[22px] p-[22px_24px]">
            <p class="m-[0_0_10px] text-[19px] font-medium">Included with membership</p>
            <div v-for="item in [
              'One seminar, workshop, or consultation visit per year',
              'Standard curriculum from the menu above',
              'Half-day to full-day formats, in-person or virtual',
              'Follow-up email support after the visit'
            ]" :key="item" class="flex gap-[10px] text-[16px] p-[6px_0]">
              <span class="text-[#15803D] shrink-0" aria-hidden="true">✓</span> {{ item }}
            </div>
          </div>
          <div class="bg-white rounded-[22px] p-[22px_24px]">
            <p class="m-[0_0_10px] text-[19px] font-medium">Fee-for-service</p>
            <div v-for="item in [
              'Multi-day or recurring engagements',
              'Custom software or platform integrations',
              'Dedicated dataset curation and publishing',
              'Work scoped to a specific grant or contract'
            ]" :key="item" class="flex gap-[10px] text-[16px] p-[6px_0]">
              <span class="text-steel shrink-0" aria-hidden="true">$</span> {{ item }}
            </div>
            <NuxtLink to="/hire-cuahsi" class="inline-block text-[15px] font-medium text-water mt-[10px]">
              Need something beyond the standard visit? See Hire CUAHSI →
            </NuxtLink>
          </div>
        </div>
      </section>

      <!-- Who we want to reach -->
      <section>
        <h2 class="m-[0_0_10px] font-medium text-[28px] min-[900px]:text-[34px] leading-[1.1] tracking-[-.02em]">Who we especially want to reach</h2>
        <p class="m-[0_0_22px] text-[17px] text-steel leading-[1.55] max-w-[40em]">
          We are actively working to connect with institutions and communities that have not yet engaged
          deeply with CUAHSI programs. We prioritize building new relationships in year one.
        </p>
        <div class="grid grid-cols-[1fr] min-[900px]:grid-cols-[repeat(2,minmax(0,1fr))] gap-[10px]">
          <div v-for="t in targets" :key="t.label" class="flex gap-[12px] items-start p-[16px_20px] bg-white rounded-[22px]">
            <span class="w-[8px] h-[8px] rounded-[50%] bg-water shrink-0 mt-[8px]"></span>
            <div>
              <p class="m-[0_0_3px] text-[17px] font-medium">{{ t.label }}</p>
              <p class="m-0 text-[15px] text-steel leading-[1.55]">{{ t.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Request + Download CTA -->
      <section class="grid grid-cols-[1fr] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[14px]">
        <div class="bg-pool rounded-[22px] p-[24px_26px]">
          <p class="m-[0_0_8px] text-[22px] font-medium">Request a visit</p>
          <p class="m-[0_0_14px] text-[16px] text-[#33505F] leading-[1.6]">
            Email us with your institution, audience, preferred format, and available dates.
            We respond within one week and can typically schedule within 3–4 weeks.
          </p>
          <p class="m-[0_0_6px] text-[15px] font-semibold">Include in your request:</p>
          <div class="flex flex-col gap-[4px] mb-[18px]">
            <div v-for="item in [
              'Your institution and department',
              'Expected audience (students, faculty, mixed)',
              'Preferred format from the menu above',
              'Preferred dates or semester window',
              'In-person or virtual preference'
            ]" :key="item" class="flex gap-[10px] text-[15px] text-[#33505F]">
              <span class="text-deep shrink-0" aria-hidden="true">✓</span> {{ item }}
            </div>
          </div>
          <a href="mailto:connect@cuahsi.org?subject=Campus visit request"
            class="inline-block text-[15px] font-medium px-[20px] py-[10px] bg-deep text-white rounded-full hover:bg-water">
            Email connect@cuahsi.org
          </a>
        </div>

        <div class="bg-white rounded-[22px] p-[24px_26px] flex flex-col gap-[12px]">
          <p class="m-0 text-[22px] font-medium">Share this with a colleague</p>
          <p class="m-0 text-[16px] text-steel leading-[1.6]">
            A one-page PDF summarizing what CUAHSI offers — designed for attaching to outreach emails,
            sharing at conferences, and distributing to faculty who host our visits.
          </p>
          <div class="bg-ground rounded-[14px] p-[14px_16px] flex items-center gap-[12px] flex-1">
            <span class="text-[28px]" aria-hidden="true">📄</span>
            <div>
              <p class="m-[0_0_1px] text-[15px] font-medium">CUAHSI Campus Engagement</p>
              <p class="m-0 text-[13px] text-steel">One-page overview · PDF</p>
            </div>
          </div>
          <a href="/cuahsi-campus-visit-flyer.pdf" target="_blank" rel="noopener"
            class="inline-block text-[15px] font-medium px-[20px] py-[10px] bg-ground rounded-full w-[fit-content] hover:text-water">
            Download PDF ↗
          </a>
        </div>
      </section>
    </div>
  </div>
</template>
