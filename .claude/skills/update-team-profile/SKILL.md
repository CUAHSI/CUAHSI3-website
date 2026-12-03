---
name: update-team-profile
description: Update a CUAHSI staff member's own team entry or profile page (bio, fun fact, pronouns, role, photo, links, longer sections such as Education). Use when a requester asks to change their bio, photo, profile or team page entry.
---

# Update your team profile

A requester changes **their own** entry only: the name they gave at the start must be the entry's `name`. If
they ask to change someone else's, stop: that person asks for it themselves (`docs/procedures.md`, "New
content item", on profile updates). The PR names the requester, so a website owner can check it.

## Where each part lives

| Part | File | Shows |
|---|---|---|
| Name, role, department, pronouns, photo, bio, fun fact, links (ORCID, Google Scholar, GitHub, LinkedIn) | the person's entry in `content/team/full-team.json` (schema `fullTeamEntry` in `scripts/content-schemas.mjs`) | team card at `/about/team`; bio, fun fact and links on the profile page |
| Longer sections under the bio (Career, Education, Selected publications) | the body of `content/team/<slug>.md` (schema `teamMd`) | profile page only |
| Photo | `public/team/headshots/<slug>.<ext>`; the `photo` value is `/team/headshots/<slug>.<ext>`, with no `public/` | team card and profile page |

The profile page is linked from the team page only when `has_profile` is `true`. Turning it on is a website
owner's decision: if the requester wants it, ask in the PR and leave the field as it is.

## Steps

1. Ask for the new text or links exactly as they want them, or the image file. Leave out phone numbers, home
   addresses and personal email.
2. Edit only the fields they named (C10).
3. **Fields in two places.** Until the bios move into the markdown files (Jordan, 20 November 2026), a
   `content/team/<slug>.md` repeats `name`, `role`, `department` and often `bio` from `full-team.json`. When
   that file exists, change the same field in both, character for character.
4. **Longer sections** for someone with no `content/team/<slug>.md`: create it with the `teamMd` frontmatter
   (`name`, `slug`, `role`, `department`, `published: true`, and `bio` copied from `full-team.json`), then the
   sections as `##` headings. Copy the shape of `content/team/julia-masterman.md`.
5. **A new photo** replaces the old one: save it as `public/team/headshots/<slug>.<ext>`, about the size of the
   others in that folder and under about 200 KB. If the extension changes, update `photo` and leave the old
   file in place; say so in the PR.
6. Hand off with the contribute skill, step 3. Under "Look at on the deploy preview", list `/about/team` and,
   if `has_profile` is `true`, `/about/team/<slug>`.
