---
name: content-pr
description: "The short route, and the start, for a PR that changes content/ (and otherwise only agent/ records and the public/ files of a content item): the content branch, verify.sh, the content form, the owner's merge; when code is needed too. Inside its steps: new-content-item, content-repair, propose-then-apply, ingest-newsletter-issue, add-critical-zone-product, unpublish."
---

<!-- Moved verbatim from docs/procedures.md ("Content PR") on 5 December 2026, org issue 125. -->

**Content PR.** The short route, for a PR that changes `content/`, and otherwise only `agent/` records and the `public/` files of a content item.
One request is one PR (rule 3); several small requests that are ready together may share one.
1. Branch `content/short-name` from the organisation's `main`. Make the change under C1 to C16. Ask what must be asked in one go.
2. `./scripts/verify.sh` passes. CI does the build, the link check and the smoke test.
3. Commit, push and open the PR (rule 4 says when that needs a yes). The description is the content form in
   `.github/pull_request_template.md`. A PR that finishes a content request says `Closes #N`; the owner's merge closes it.
   Once the PR has its number, `gh pr edit <N> --repo CUAHSI/CUAHSI3-website --body-file .agent/pr-body.md` so each page under "Look at on the deploy
   preview" (and each route in the visual review table, if the PR has the code form too) is a link to it on the preview, `https://deploy-preview-<N>--cuahsi3-website.netlify.app/<path>`. Give the owner the link. That is all.
4. Changes asked for in review, and the author's follow-ups while it is open, are commits on the same branch.

No log file, no reviewer, no screenshots, no roadmap line. If the request needs code (a field, a page change), put the small
change in the same PR; it then also gets the reviewer, the log file and the screenshot comparison. Schema changes,
unpublishing, redirects and rule 8 items still need an owner's yes first. The procedures below say what to do inside these steps.
