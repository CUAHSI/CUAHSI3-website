---
name: verify
description: "Verifying a change before a commit or a PR: verify.sh, every FAIL fixed and every WARN explained, the build before a code PR, and each affected route fetched from the built site."
---

<!-- Moved verbatim from docs/procedures.md ("Verify") on 5 December 2026, org issue 125. -->

**Verify.** Run `./scripts/verify.sh`. Every `FAIL` must be fixed. Every `WARN` must be
read and either fixed or explained in the PR description. Before a PR that changes code, run
`./scripts/verify.sh --build` (for a content-only PR, CI does). Then, for each route the change affects, with the built
site served on port 4000: fetch the page, confirm it returns 200, and confirm each
internal link in the changed markup points to a file that exists in `.output/public`.
This is the nearest you can get to clicking. Say in the PR that it is not the same.
