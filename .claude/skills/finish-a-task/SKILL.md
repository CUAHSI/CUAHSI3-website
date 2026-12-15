---
name: finish-a-task
description: "Finishing a code task and opening its PR (a PR that changes anything beyond content and its records; a content-only PR is content-pr): Verify, Review, commit, the PR description shown to the requester, push and open only when they say (or under the standing yes), the roadmap Status, the pr log line."
---

<!-- Moved verbatim from docs/procedures.md ("Finish a task") on 5 December 2026, org issue 125. -->

**Finish a task.** Run Verify, then Review, then commit (rule 4). Fill in
`.github/pull_request_template.md` and show the requester the description, unless rule 4's standing yes covers the PR.
When they say to open it: push the branch to `origin` and run `gh pr create --repo CUAHSI/CUAHSI3-website --base main
--head <branch>` with that description. Then `gh pr edit <N> --repo CUAHSI/CUAHSI3-website --body-file .agent/pr-body.md` so each route in the visual review table is a
link to it on the preview, `https://deploy-preview-<N>--cuahsi3-website.netlify.app/<path>`. Give them the PR link and say
the deploy preview will appear on the PR.
Update the Status column in `agent/roadmap.md` on the branch. Add a `pr` line to
your branch's log file.
