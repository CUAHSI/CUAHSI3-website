---
name: contribute
description: The route from a staff member's own content change to an open pull request, in their own session. Use when a CUAHSI staff member asks to add or change website content themselves, at the start of their first session (setup), and when a page-type skill (add-event, add-news-item, update-team-profile) reaches its hand-off. A newsletter ingest or a batch of more than five items follows docs/procedures.md instead.
---

# Contribute a content change

The staff member directing this session is the **requester** (`AGENTS.md`, top). They know the facts and
approve the drafts; you do the file and git work. Most have never used git: say what each step does in one
plain sentence before you run it, and never ask them to type a git command. At "Start of session", skip the
content-request report: the request queue is a website owner's.

## 1. Setup (first session only)

Done when each line below holds; check each, and fix or hand over the ones that fail.

- `git remote -v` shows `origin` as `CUAHSI/CUAHSI3-website`. If it is a fork, follow "Own fork" in
  `docs/procedures.md` alongside this skill, and read every `origin/main` below as `upstream/main`.
- `gh auth status` says signed in. If not, the requester runs `gh auth login` themselves (it opens a browser);
  you never handle their password or token.
- `npm ci` has run (`node_modules/` exists), and `./scripts/verify.sh` runs to its last line.
- They can push: `gh api repos/CUAHSI/CUAHSI3-website --jq .permissions.push` prints `true`. If it prints
  `false`, they need a website owner to add them to the organisation; until then, use the fork route.

## 2. Before the change

1. Ask their name if you do not have it, and what they want to change.
2. `git fetch origin`, then cut `content/<short-name>` from `origin/main` (rule 4). Never work on `main`.
3. Use the page-type skill for the item (add-event, add-news-item, update-team-profile). For anything else,
   follow "New content item" or "Content repair" in `docs/procedures.md`. A change that needs code, a new field,
   a new page or a changed address is level 3 in `CONTRIBUTING.md`: stop, and tell the requester Jordan says
   yes first.

## 3. Hand-off: from files to a pull request

Done when the PR is open, its description is filled in, and the requester has the link.

1. `./scripts/verify.sh` ends `0 FAIL`. Read each FAIL to the requester in plain words and fix it; a WARN goes
   in the PR description with what it means. A FAIL for a missing required fact is fixed by asking the
   requester, never by filling in a value: if they cannot supply it, the change waits on its branch, unpushed,
   and you tell them what is missing.
2. Show the requester the frontmatter of each new or changed item and the "To verify" list, and make the
   changes they ask for.
3. Stage files by name and read `git diff --staged` (never `git add -A` or `git add .`). Commit with a message
   that says what changed for a reader of the site.
4. `git fetch origin`; `git merge-base --is-ancestor origin/main HEAD` must succeed. If it does not, merge
   `origin/main` into the branch, run `./scripts/verify.sh` again, and commit the merge. Never force-push.
5. When the requester says to (rule 4), push and open the PR:
   `git push -u origin <branch>`, then
   `gh pr create --repo CUAHSI/CUAHSI3-website --base main --head <branch>`.
6. The description is the "Content" form in `.github/pull_request_template.md`, every line filled. Name the
   requester under "Requested by" and say where each fact came from (C2). A content request issue it finishes
   gets `Closes #N`. Once the PR has its number, `gh pr edit <N> --repo CUAHSI/CUAHSI3-website --body-file .agent/pr-body.md`
   so each page under "Look at on the deploy preview" is a link to it on the preview,
   `https://deploy-preview-<N>--cuahsi3-website.netlify.app/<path>`. On the fork route the links open only once a website
   owner has approved the preview (step 7).
7. Give the requester the PR link and say what happens next: the checks run, a website owner reviews and
   merges. On the organisation route a deploy preview link appears on the PR within minutes, to see the page
   before it goes live; on the fork route a website owner first approves the preview (and perhaps the checks),
   so it can take longer.

Changes asked for in review go on the same branch: edit, `./scripts/verify.sh`, commit, step 4, push.
