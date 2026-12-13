<script setup lang="ts">
useHead({
  title: 'Support CUAHSI',
  meta: [{ name: 'description', content: 'Your donation helps CUAHSI sustain free data infrastructure, training, and fellowships for the water science community beyond what federal grants can fund.' }]
})
</script>

<template>
  <div class="font-dm text-deep">
    <OwTitle :crumbs="[{ label: 'Home', to: '/' }, { label: 'Support CUAHSI' }]">
      <template #title>Help sustain the water science community.</template>
      <template #lead>Your donation supports ongoing programming, continuity of services, and the seeds for growth beyond what our federal grants can fund.</template>
    </OwTitle>

    <div class="mx-auto site-container max-w-site flex flex-col gap-[16px]">

      <!-- Testimonial -->
      <div class="grid grid-cols-[1fr] gap-[16px] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <figure class="m-0 rounded-[28px] bg-deep text-white p-[32px] min-[900px]:p-[36px_40px] flex flex-col justify-center">
          <blockquote class="m-[0_0_18px]">
            <p class="m-0 text-[19px] min-[900px]:text-[21px] leading-[1.55]">
              "CUAHSI has been an invaluable resource to me as a graduate student, connecting me to funding opportunities, research experiences, and a network of colleagues. This includes wonderful summers in Tuscaloosa at the Summer Institute, dissertation research in Delft, the Netherlands through the Pathfinder Fellowship, and meet-and-greets at AGU."
            </p>
          </blockquote>
          <figcaption>
            <p class="m-0 text-[15px] font-semibold text-pool">— Lauren Grimley, Ph.D.</p>
            <p class="m-[2px_0_0] text-[14px] text-[#B9D3E3]">Postdoctoral Associate, University of North Carolina at Chapel Hill</p>
          </figcaption>
        </figure>
        <div class="bg-white rounded-[28px] p-[28px] min-[900px]:p-[32px_36px]">
          <h2 class="m-[0_0_12px] text-[28px] font-medium leading-[1.15] tracking-[-.02em]">Where your gift goes.</h2>
          <p class="m-[0_0_16px] text-[17px] leading-[1.6] text-steel">Federal grants fund most of CUAHSI's work — but not all of it, and not always reliably. Donations fill that gap, supporting:</p>
          <ul class="flex flex-col gap-[10px] list-none p-0 m-0">
            <li v-for="pt in [
              'Salaries for the full-time staff who keep CUAHSI running',
              'Fellowships and research grants for students and early-career researchers',
              'Free data storage, management, and publishing through HydroShare',
              'Education through the CUAHSI Virtual University and HydroLearn',
              'Cyberseminars, workshops, and community meetings',
              'Continuity of services during a government shutdown or funding disruption',
            ]" :key="pt" class="flex items-start gap-[12px] text-[16px] leading-[1.45]">
              <span class="rounded-full flex-none mt-[7px] w-[8px] h-[8px] bg-water"></span>
              {{ pt }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Donate form -->
      <div class="rounded-[28px] bg-pool p-[28px_20px] min-[900px]:p-[40px]">
        <div class="text-center mb-[24px]">
          <h2 class="m-[0_0_10px] text-[30px] font-medium tracking-[-.02em]">Donate to CUAHSI</h2>
          <p class="m-[0_auto] text-[16px] leading-[1.6] text-[#33505F] max-w-[36em]">
            Donations are processed securely through Zeffy, at no cost to CUAHSI — 100% of your gift goes directly to our programs.
            Please review <a href="https://www.cuahsi.org/uploads/pages/img/Zeffy-Donor-Information.pdf" target="_blank" class="text-deep font-semibold underline">donor information</a> before completing your transaction.
          </p>
        </div>
        <div class="rounded-[22px] overflow-hidden bg-white max-w-[640px] m-[0_auto]">
          <iframe
            title="Donation form powered by Zeffy"
            src="https://www.zeffy.com/en-US/embed/donation-form/1d9a8cef-4275-4db4-8461-5de35d048ebb"
            class="w-full h-[900px] block"
            allowpaymentrequest="true"
            allowtransparency="true">
          </iframe>
        </div>
      </div>

      <!-- Contact -->
      <div class="bg-white rounded-[22px] p-[22px_26px] flex items-center justify-between gap-[20px] flex-wrap">
        <div>
          <p class="m-[0_0_4px] text-[19px] font-medium">Questions about giving?</p>
          <p class="m-0 text-[16px] text-steel">We're glad to talk through options, matching gifts, or planned giving.</p>
        </div>
        <a href="mailto:donate@cuahsi.org" class="inline-flex items-center gap-2 flex-none rounded-full text-[15px] font-medium px-[20px] py-[10px] bg-deep text-white hover:bg-water">
          donate@cuahsi.org <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  </div>
</template>
