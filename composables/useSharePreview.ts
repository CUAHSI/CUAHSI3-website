// Link previews: the title, picture and summary that LinkedIn, Slack, X and the rest show for a shared link (issue 173).
// app.vue sets the site-wide defaults (the share card, the page's address); a page with a picture of its own (an impact
// story, an event, a profile) calls useSharePreview with it. Preview addresses must be absolute, so they start from the
// site's address, `site.url` in nuxt.config.ts.

// Call during setup: useSiteConfig needs the Nuxt context, which a computed evaluated later (as the head is rendered)
// no longer has, so the site's address is read once here and the returned function only joins strings.
export function useAbsoluteUrl() {
  const base = useSiteConfig().url.replace(/\/$/, '')
  return (path: string) => /^https?:\/\//.test(path) ? path : base + (path.startsWith('/') ? path : `/${path}`)
}

export function useSharePreview(opts: { image?: () => string | undefined, description?: () => string | undefined, square?: boolean }) {
  const absoluteUrl = useAbsoluteUrl()
  const image = computed(() => { const i = opts.image?.(); return i ? absoluteUrl(i) : undefined })
  // Platforms cut a long summary wherever they like; end it at a word near 200 characters instead (an event's description
  // can run to 900)
  const description = computed(() => {
    const d = opts.description?.()?.replace(/\s+/g, ' ').trim()
    if (!d) return undefined
    return d.length <= 200 ? d : `${d.slice(0, 197).replace(/\s+\S*$/, '')}…`
  })
  useSeoMeta({
    ogImage: image,
    twitterImage: image,
    ogDescription: description,
    twitterDescription: description,
    // a square picture (a headshot) as X's small card, which shows it whole; the large card crops it to about 2:1
    ...(opts.square ? { twitterCard: 'summary' as const } : {}),
  })
}
