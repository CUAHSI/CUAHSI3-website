---
name: add-news-item
description: Add one news item (an announcement that matters now) or impact story (an outcome worth reading in a year) to the website, for a staff member's own request. Use when a requester asks to post news, an announcement, a launch, a call for applications, a spotlight, an impact story or a highlight.
---

# Add a news item or an impact story

Read `.claude/rules/content.md` first. The two kinds differ in what lasts:

| Kind | File | Schema in `scripts/content-schemas.mjs` | Example to copy |
|---|---|---|---|
| News item | `content/news/YYMMDD-<slug>.md` | `news` | `content/news/261112-water-learning-commons-launch.md` |
| Impact story | `content/research/YYYY-<slug>.md`, shown at `/about/impact/<slug>` | `research` | `content/research/2025-data-publishing-cohort.md` |

## 1. Choose the kind (C7)

Use the "Which one is it?" table in `docs/contribute/item-types.md`. The choice is a judgment call: tell the
requester which you chose and why, in one line, and say it again in the PR as yours, for a website owner to
change.

## 2. Gather the facts

Done when you hold every fact in that kind's section of `docs/contribute/item-types.md`, or the requester has
said which are unknown. Ask in one message. A required fact that stays unknown stops the item (contribute
skill, step 3.1).

## 3. Check for duplicates (C4)

Search both `content/news/` and `content/research/` for the same title, the same link, and items within a
month on the same subject. Show the requester each match.

## 4. Write the file

- **Name and slug.** A news item's `YYMMDD` is its `date`. An impact story's `YYYY`, its `year` field and any
  year in its slug are all the year of its `date`. The slug becomes the address and never changes once
  published (C5).
- **Body.** In the requester's words, or your own summary of an outside article (C8): never the article's text.
  Link the thing the item is about in the body, by its name (C14). A news item summarising an article also
  sets `source_url` to it; an impact story has no `source_url` and carries the link in its body only.
- **`full_text: true`** applies only with `source_url`: it hides the "Read full article" box when the body is
  the whole of the page `source_url` points to. Set it only after comparing the body with that page. A body
  shorter than its source, whoever published it (CUAHSI's own pages included), leaves it out, so the box keeps
  the link to the full piece.
- **`excerpt`** is one or two sentences for the lists; it is your call (C7) unless the requester wrote it.
- **An impact story** also needs `category`, `people_mentioned` (C6: only slugs that match a profile in
  `content/team/full-team.json`, `content/board/` or `content/community/`), and `awards` (C15): the ids from
  `content/awards/awards.json` whose acknowledgment it shows, or `[]` for other people's work.
- **Staff named in the body** (news item or story): list their team slugs in `people_mentioned`, so the item shows
  on their profile pages, and link the first mention of each one who has a profile (`has_profile: true` in
  `content/team/full-team.json`) to `/about/team/<slug>`. Titles, excerpts, headings and credits stay plain.
- **Pictures**, each under about 200 KB, with alt text that says what the picture shows. In a news item, an
  image in the body from `public/news-images/` (written `/news-images/<name>`). In an impact story, the `image`
  field: `src` is `/story-images/<name>.jpg` (or `.webp`, `.png`, `.svg`; lower case with hyphens; no `public/`
  in the value), the file in `public/story-images/`.
- **An optional fact** that is unknown is left out (C3).

## 5. Hand off

Use the contribute skill, step 3. Under "Look at on the deploy preview", list the item's page and its list
(`/community/news` or `/about/impact`).
