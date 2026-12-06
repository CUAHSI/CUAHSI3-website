---
name: after-review
description: "A PR merged or closed (GitHub says so): the merged or abandoned line, defects found in review and change requests, in the log of the code branch now being worked on, or in the PR for a content-only PR."
---

<!-- Moved verbatim from docs/procedures.md ("After review") on 5 December 2026, org issue 125. -->

**After review.** When a PR has merged or closed (GitHub says so; do not wait to be told), add lines to the log file of
the code branch you are now working on (the finished branch's own file is already on the default
branch and does not change): `merged` or `abandoned`, plus one `defect` line for each problem found, with
where it was caught (`human-review`, `deploy-preview` or `production`). If the review asks
for changes, each request is an `intervention` line. For a content-only PR, put these under "Corrections" in that PR's
description instead (it can be edited after the merge).
