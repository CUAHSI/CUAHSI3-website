// The main menu: the five sections and the pages each one opens (option B of
// agent/reports/261212_navigation-layout-evaluation.md; the entries and descriptions are the draft list in
// agent/reports/261212_menu-entries-proposal.md, which communications staff are still reviewing).
// A section with no entries (Hire CUAHSI) is a plain link. An entry with `external` opens another site.
export interface MenuEntry { label: string, to: string, text: string, external?: boolean }
export interface MenuSection { label: string, to: string, entries: MenuEntry[] }

export const siteMenu: MenuSection[] = [
  { label: 'About', to: '/about', entries: [
    { label: 'Overview', to: '/about', text: 'Who we are and what CUAHSI does' },
    { label: 'Team', to: '/about/team', text: "CUAHSI's staff and how to reach them" },
    { label: 'Governance', to: '/about/governance', text: 'Board of Directors, committees and bylaws' },
    { label: 'Membership', to: '/about/membership', text: 'Our member institutions and how to join' },
    { label: 'Member Portal', to: '/member-portal', text: 'Directory and resources for member representatives' },
    { label: 'Impact', to: '/about/impact', text: "Outcomes from CUAHSI's programs and infrastructure" },
    { label: 'Documents & policies', to: '/about/documents', text: 'Policies, annual reports and meeting minutes' },
  ] },
  { label: 'Data & Computing', to: '/data-platforms', entries: [
    { label: 'Overview', to: '/data-platforms', text: 'The data and computing tools CUAHSI runs' },
    { label: 'HydroShare', to: 'https://www.hydroshare.org', text: 'Share, publish and find water data, models and code', external: true },
    { label: 'JupyterHub', to: 'https://jupyterhub.cuahsi.org', text: 'Run notebooks in the browser, next to HydroShare data', external: true },
    { label: 'Water data portals', to: '/data-platforms/portals', text: 'A catalog of water data portals and who runs them' },
    { label: 'Data management guide', to: '/data-platforms/data-management-guide', text: 'Planning, describing and sharing research data' },
    { label: 'Critical Zone Science', to: '/critical-zone-science', text: 'Two decades of critical zone data and papers' },
  ] },
  { label: 'Learn & Train', to: '/learn-train', entries: [
    { label: 'Overview', to: '/learn-train', text: 'Training for every stage of a water science career' },
    { label: 'Cyberseminars', to: '/learn-train/cyberseminars', text: '350+ free recordings on water science' },
    { label: 'Summer Institute', to: '/learn-train/programs/summer-institute', text: 'A seven-week research program for graduate students' },
    { label: 'Virtual University', to: '/learn-train/programs/virtual-university', text: 'Online graduate modules taught across universities' },
    { label: 'Snow Field School', to: '/learn-train/programs/snow-field-school', text: 'A week of hands-on snow measurement each January' },
    { label: 'Graduate programs', to: '/learn-train/graduate-programs', text: 'Find a graduate program in water science' },
    { label: 'Workshop archive', to: '/learn-train/archive', text: 'Every CUAHSI workshop and training, past and upcoming' },
  ] },
  { label: 'Community', to: '/community', entries: [
    { label: 'Overview', to: '/community', text: 'Ways to connect with the water science community' },
    { label: 'Events', to: '/community/events', text: 'Workshops, webinars, conferences and deadlines' },
    { label: 'News', to: '/community/news', text: 'Announcements and updates from CUAHSI' },
    { label: 'Newsletter', to: '/community/newsletter', text: 'Monthly e-newsletters, and how to subscribe' },
    { label: 'Job board', to: '/community/jobs', text: 'Water science jobs, postdocs and fellowships' },
    { label: 'Campus visits', to: '/community/campus-visits', text: 'Bring CUAHSI staff to your campus' },
  ] },
  { label: 'Hire CUAHSI', to: '/hire-cuahsi', entries: [] },
]

// Links kept out of the five sections, at the foot of every page and under the phone menu. Member Portal is also under About
// (Jordan, 15 December 2026: linked at every width, after the redesign had left it in the phone menu only). Support CUAHSI
// stays first: the header shows it beside search on desktop.
export const footerLinks = [
  { label: 'Support CUAHSI', to: '/support' },
  { label: 'Contact', to: '/contact' },
  { label: 'Member Portal', to: '/member-portal' },
]

// Route paths may end in a slash (/about/ on the built site); menu entries do not.
const bare = (path: string) => path.length > 1 ? path.replace(/\/$/, '') : path

export function isPage(path: string, to: string) {
  return bare(path) === to
}

export function isInSection(path: string, to: string) {
  const p = bare(path)
  return p === to || p.startsWith(to + '/')
}
