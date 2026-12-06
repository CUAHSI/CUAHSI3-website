---
name: own-fork
description: "Working from a staff member's own fork, when `git remote -v` shows `origin` is not CUAHSI/CUAHSI3-website: set-up, reading `origin/main` as `upstream/main`, bringing the branch up to date, opening the PR, and who decides what."
---

<!-- Moved verbatim from docs/procedures.md ("Own fork") on 5 December 2026, org issue 125. -->

**Own fork.** For a CUAHSI staff member working from their own fork of `CUAHSI/CUAHSI3-website` (level 2 in
`CONTRIBUTING.md`). At the start of the session run `git remote -v`. If `origin` is not `CUAHSI/CUAHSI3-website`,
follow this procedure; the others apply with these changes.
- **Set up.** `gh` must be installed and signed in (`gh auth status`; if not, the requester runs `gh auth login`). Add the
  organisation as `upstream` if it is missing (`git remote add upstream https://github.com/CUAHSI/CUAHSI3-website.git`), then
  `git fetch upstream`. The browser for the screenshot checks: `README.md`, "Quick start".
- **Read every `origin/main` as `upstream/main`.** The fork's own `main` is not used. Cut branches from `upstream/main` ("Start a
  task"); give the reviewer `git diff upstream/main...HEAD` ("Review"). `verify.sh` and `visual:compare` find the organisation's
  `main` by themselves. At "Start of session", skip the content-request report (the request queue is an owner's). Jordan's
  standing yes in rule 4 is not for you: push when the requester says to.
- **Before opening the PR**, in place of rule 4's check: `git fetch upstream`; `git merge-base --is-ancestor upstream/main HEAD`
  must exit 0. If it does not, bring the branch up to date: before it is pushed, rebase it on `upstream/main` (nothing is shared
  yet); after it is pushed, merge `upstream/main` in. Never force-push (rule 4). This is your call; say in the PR which you did.
- **Open the PR** when the requester says to: push the branch to `origin`, then
  `gh pr create --repo CUAHSI/CUAHSI3-website --base main --head <login>:<branch>`, where `<login>` is `gh api user --jq .login`.
  Check `gh pr view <number> --repo CUAHSI/CUAHSI3-website --json baseRefName` says `main`. A website owner approves the deploy
  preview in the Netlify console, and may have to approve the GitHub checks for a first-time contributor.
- **Closing an issue.** The PR merges on the organisation, so it can close the issue it finishes: write `Closes #N`; the
  owner's merge closes it.
- **Who decides what.** The requester is staff, not a website owner (`AGENTS.md`, top). Before building a rule 8 item, a
  schema change, a code task, an unpublishing or a redirect, stop until an owner says yes in the conversation. An owner's call
  that does not block the work (switching on a profile page, an editorial call, C7) goes in the PR as a question to the owner
  by name, never to the requester as a choice. A decision the rules leave to you is yours: make it, and say so in the PR.
