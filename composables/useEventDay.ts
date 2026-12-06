// The day an event's start or end names, as written in its file: "2026-12-09T18:00:00-08:00" is 9 December. Returned
// as a Date at midnight UTC, so the pages' `timeZone: 'UTC'` formatting prints that day. `new Date(start)` is the
// instant, which in UTC is already 10 December for an evening event in the Americas (footgun 16). Use the instant,
// not this, to decide upcoming or past. @nuxt/content keeps start and end as the text in the file; anything else (a Date)
// would print "Invalid Date" rather than a wrong day
export function eventDay(d: string) {
  return new Date(`${String(d).slice(0, 10)}T00:00:00Z`)
}

// The instant an event is over: its end, or its start when it has no end. A day with no time ("2026-12-11") is over only
// when that day has ended everywhere, at 23:59:59 in UTC-12, so Register stays up through the last day wherever the
// visitor is; the same instant on the build server and in every browser. Use it to decide whether an event has taken
// place (A5 item 5: an event under way is not over).
export function eventEnd(start: string, end?: string) {
  const d = String(end ?? start)
  return new Date(d.length === 10 ? `${d}T23:59:59-12:00` : d)
}
