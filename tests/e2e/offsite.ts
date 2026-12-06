// Requests that the static build cannot answer, refused by both smoke.spec.ts and scenarios.spec.ts:
// - every other host (Google Fonts, YouTube, the Zeffy donation form, USGS), so a run does not depend on the network;
// - three paths that exist only on Netlify: /api/gage/ and /api/geo (edge functions in netlify/edge-functions/) and
//   /flooding-gages.json (a rewrite in public/_redirects to a file on GitHub). Locally they would answer 404.
export const NETLIFY_ONLY = ['/api/gage/', '/api/geo', '/flooding-gages.json']
// An empty address (a message with no source) is not off-site: it counts.
export const isOffSite = (url: string, base: string) =>
  !!url && (!url.startsWith(base + '/') || NETLIFY_ONLY.some(p => url.slice(base.length).startsWith(p)))
