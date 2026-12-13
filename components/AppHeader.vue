<script setup lang="ts">
// The site header in the Open Water look (direction C): the logo, a white pill holding the five sections,
// and search. A section with pages opens a panel of them on click (or Enter or Space). The panel comes
// straight after its button in the page, so Tab goes from the button into the panel. Escape, a click outside,
// focus leaving that section, a click on a link, or moving to another page closes it. Hover does nothing,
// so touch and keyboard work the same way. Below 1200px one button opens every section as a list that
// opens one section at a time.
import { siteMenu, footerLinks, phoneMenuLinks, isInSection, isPage } from '~/composables/useSiteMenu'

const support = footerLinks[0] // Support CUAHSI, beside search on desktop

const route = useRoute()
const openSection = ref<string | null>(null)
const mobileOpen = ref(false)
const mobileSection = ref<string | null>(null)
const headerEl = ref<HTMLElement | null>(null)
const menuButton = ref<HTMLButtonElement | null>(null)

function toggle(label: string) {
  openSection.value = openSection.value === label ? null : label
}
// The phone menu opens with the current page's section already open.
function toggleMobile() {
  mobileOpen.value = !mobileOpen.value
  if (mobileOpen.value) mobileSection.value = siteMenu.find(s => s.entries.length && isInSection(route.path, s.to))?.label ?? null
}
function closeAll() {
  openSection.value = null
  mobileOpen.value = false
}
// A click on a link inside a panel or the phone menu closes it, even when the link is the page already open.
function closeOnLink(e: MouseEvent) {
  if ((e.target as HTMLElement).closest('a')) closeAll()
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || (!openSection.value && !mobileOpen.value)) return
  const label = openSection.value
  const wasMobile = mobileOpen.value
  closeAll()
  if (label) headerEl.value?.querySelector<HTMLElement>(`[data-section="${label}"]`)?.focus()
  else if (wasMobile) menuButton.value?.focus()
}
function onClick(e: MouseEvent) {
  if (headerEl.value && !headerEl.value.contains(e.target as Node)) openSection.value = null
}
// Focus moving out of the open section (its button and panel), to another section or past the header, closes it.
function onFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (!next || !openSection.value) return
  const wrap = headerEl.value?.querySelector(`[data-wrap="${openSection.value}"]`)
  if (wrap && !wrap.contains(next)) openSection.value = null
}
onMounted(() => {
  document.addEventListener('keydown', onKey)
  document.addEventListener('click', onClick)
})
onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('click', onClick)
})
watch(() => route.path, () => { closeAll() })
</script>

<template>
  <header ref="headerEl" class="sticky top-0 z-50 bg-[rgba(243,247,248,.92)] [backdrop-filter:blur(12px)] font-dm text-deep" @focusout="onFocusOut">
    <div class="mx-auto flex items-center justify-between gap-4 site-container max-w-site h-[76px] min-[1200px]:h-[88px]">

      <NuxtLink to="/" class="flex-none" aria-label="CUAHSI home">
        <img src="/site-images/cuahsi-logo.png" alt="CUAHSI, allied for water science" width="300" height="79" class="h-[34px] min-[1200px]:h-[38px] w-auto">
      </NuxtLink>

      <!-- Desktop: the pill. Each section is one keyed element: its button and its panel (absolute, under the header) -->
      <nav aria-label="Main" class="hidden min-[1200px]:flex gap-[4px] bg-white rounded-full p-[6px] text-[15px] font-medium whitespace-nowrap">
        <div v-for="s in siteMenu" :key="s.label" :data-wrap="s.label">
          <button v-if="s.entries.length" type="button" :data-section="s.label"
            class="flex items-center gap-[6px] px-[16px] py-[10px] rounded-full transition-colors hover:bg-ground"
            :class="isInSection(route.path, s.to) ? 'bg-pool' : openSection === s.label ? 'bg-ground' : ''"
            :aria-expanded="openSection === s.label ? 'true' : 'false'" :aria-controls="`menu-${s.to.slice(1)}`"
            @click="toggle(s.label)">
            {{ s.label }}
            <svg aria-hidden="true" focusable="false" width="10" height="10" viewBox="0 0 10 10" class="transition-transform" :class="openSection === s.label ? 'rotate-180' : ''"><path d="M1.5 3.5L5 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <NuxtLink v-else :to="s.to"
            class="block px-[16px] py-[10px] rounded-full transition-colors hover:bg-ground"
            :class="isInSection(route.path, s.to) ? 'bg-pool' : ''">
            {{ s.label }}
          </NuxtLink>

          <div v-if="s.entries.length" v-show="openSection === s.label" :id="`menu-${s.to.slice(1)}`"
            class="absolute left-0 right-0 top-full mx-auto site-container max-w-site whitespace-normal" @click="closeOnLink">
            <div class="bg-white rounded-[22px] p-[20px] [box-shadow:0_18px_40px_rgba(18,48,63,.14)]">
              <p class="m-0 px-[12px] pb-[8px] text-[13px] font-semibold text-steel">{{ s.label }}</p>
              <ul class="list-none m-0 p-0 grid grid-cols-[repeat(3,minmax(0,1fr))] gap-[4px]">
                <li v-for="e in s.entries" :key="e.to">
                  <a v-if="e.external" :href="e.to" target="_blank" rel="noopener" class="block rounded-[14px] px-[12px] py-[10px] transition-colors hover:bg-ground">
                    <span class="block text-[16px] font-medium">{{ e.label }} <span aria-hidden="true">↗</span><span class="sr-only"> (opens another site)</span></span>
                    <span class="block text-[14px] leading-[1.4] text-steel mt-[2px]">{{ e.text }}</span>
                  </a>
                  <NuxtLink v-else :to="e.to" class="block rounded-[14px] px-[12px] py-[10px] transition-colors hover:bg-ground"
                    :class="isPage(route.path, e.to) ? 'bg-ground' : ''" :aria-current="isPage(route.path, e.to) ? 'page' : undefined">
                    <span class="block text-[16px] font-medium">{{ e.label }}</span>
                    <span class="block text-[14px] leading-[1.4] text-steel mt-[2px]">{{ e.text }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <div class="flex gap-2 items-center flex-none">
        <!-- Support beside search on desktop (Jordan, 12 December 2026); on phones it is in the menu -->
        <NuxtLink :to="support.to" class="hidden min-[1200px]:block px-[16px] py-[12px] rounded-full text-[15px] font-medium whitespace-nowrap transition-colors"
          :class="isPage(route.path, support.to) ? 'bg-pool' : 'hover:bg-white'" :aria-current="isPage(route.path, support.to) ? 'page' : undefined">{{ support.label }}</NuxtLink>
        <ClientOnly><SiteSearch /><template #fallback><span class="block w-[48px] h-[48px] rounded-full bg-white" aria-hidden="true"></span></template></ClientOnly>
        <button ref="menuButton" type="button" class="min-[1200px]:hidden flex items-center justify-center w-[48px] h-[48px] rounded-full bg-white"
          :aria-label="mobileOpen ? 'Close menu' : 'Open menu'" :aria-expanded="mobileOpen ? 'true' : 'false'" aria-controls="mobile-menu"
          @click="toggleMobile">
          <svg v-if="!mobileOpen" aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#12303F" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          <svg v-else aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#12303F" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
    </div>

    <!-- Phones: every section, one open at a time -->
    <div v-if="mobileOpen" id="mobile-menu" class="min-[1200px]:hidden max-h-[calc(100vh-76px)] overflow-y-auto" @click="closeOnLink">
      <nav aria-label="Main" class="site-container pb-[20px]">
        <div class="bg-white rounded-[22px] p-[8px]">
          <div v-for="s in siteMenu" :key="s.label" class="border-b border-b-ground last:border-b-0">
            <template v-if="s.entries.length">
              <button type="button" class="w-full flex items-center justify-between text-left px-[12px] py-[14px] text-[17px] font-medium"
                :aria-expanded="mobileSection === s.label ? 'true' : 'false'" :aria-controls="`m-${s.to.slice(1)}`"
                @click="mobileSection = mobileSection === s.label ? null : s.label">
                {{ s.label }}
                <svg aria-hidden="true" focusable="false" width="12" height="12" viewBox="0 0 10 10" class="transition-transform" :class="mobileSection === s.label ? 'rotate-180' : ''"><path d="M1.5 3.5L5 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <ul v-show="mobileSection === s.label" :id="`m-${s.to.slice(1)}`" class="list-none m-0 px-[12px] pb-[10px]">
                <li v-for="e in s.entries" :key="e.to">
                  <a v-if="e.external" :href="e.to" target="_blank" rel="noopener" class="block py-[9px] text-[15px]">{{ e.label }} <span aria-hidden="true">↗</span><span class="sr-only"> (opens another site)</span></a>
                  <NuxtLink v-else :to="e.to" class="block py-[9px] text-[15px]" :class="isPage(route.path, e.to) ? 'font-semibold' : ''" :aria-current="isPage(route.path, e.to) ? 'page' : undefined">{{ e.label }}</NuxtLink>
                </li>
              </ul>
            </template>
            <NuxtLink v-else :to="s.to" class="block px-[12px] py-[14px] text-[17px] font-medium">{{ s.label }}</NuxtLink>
          </div>
        </div>
        <div class="flex flex-wrap gap-x-[20px] gap-y-[6px] px-[12px] pt-[14px] text-[15px] text-steel">
          <NuxtLink v-for="l in phoneMenuLinks" :key="l.to" :to="l.to">{{ l.label }}</NuxtLink>
        </div>
      </nav>
    </div>
  </header>
</template>
