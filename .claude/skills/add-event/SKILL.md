---
name: add-event
description: Add or update one event on the website (a workshop, field course, webinar, conference session or deadline) at /community/events, for a staff member's own request. Use when a requester asks to add, announce, change or reschedule an event.
---

# Add an event

The fields and their allowed values are the `events` schema in `scripts/content-schemas.mjs`; copy the shape
of `content/events/261209-agu-town-hall.md`. Read `.claude/rules/content.md` first.

## 1. Gather the facts

Done when you hold every fact in the "Event" section of `docs/contribute/item-types.md`, or the requester has
said which ones are unknown. Ask for them all in one message, phrased as that section phrases them. A required
fact that stays unknown stops the item (contribute skill, step 3.1).

## 2. Check for duplicates (C4)

Search `content/events/` for the same title, the same sign-up or event link, and any event within a week of
the date with a similar name. Show the requester each match. A match is updated, not added again.

## 3. Write the file

- **Name and slug.** The file is `content/events/YYMMDD-<slug>.md` (C13), `YYMMDD` the start date. A year in the
  slug is the start's year. The slug becomes the address and never changes once published (C5).
- **Times.** `start` and `end` carry the time with its offset, quoted: `"2026-12-09T13:00:00-08:00"`. The
  offset is the one in force on that date (daylight saving). `timezone` is the Area/City name
  (`America/Denver`), never `MT` or `MST`: the page shows no time for an abbreviation. A deadline or an all-day
  event takes the date alone and `timezone: null`.
- **`description`** is two to four sentences of plain text with no links or markdown: the page prints it as
  text. The sign-up link goes in `registration.url`, shown as a "Register" button until the event starts. The
  event's own web page goes in `location.url`, which is kept but **not shown** on the page yet; tell the
  requester that, and list it under "To verify" if they expected visitors to see it.
- **`location.city`** carries the venue when there is one ("Underdogs Cantina, 128 King Street, San Francisco,
  CA"), else the city; `null` for an online event.
- **`related_events`** lists, by slug, events this one belongs with: the sessions of a meeting, a gathering
  that follows another. Add the link both ways.
- **`newsletter_source`** only when a newsletter issue announced it. An event the requester supplied leaves it
  out, and the PR says who supplied it and when (C2).
- **A picture** is the optional `image` field: `src` is `/event-images/<name>.jpg` (or `.webp`, `.png`, `.svg`;
  lower case with hyphens; no `public/` in the value), the file itself in `public/event-images/`, under about
  200 KB, with `alt` text that says what it shows.
- **An optional fact** that is unknown is left out (C3).

## 4. Hand off

Use the contribute skill, step 3. Under "Look at on the deploy preview", list the event's page
(`/community/events/<slug>`) and `/community/events`.
