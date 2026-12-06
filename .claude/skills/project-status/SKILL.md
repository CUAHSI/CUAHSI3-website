---
name: project-status
description: "The requester asks where things stand: answer from the roadmap, the log and git, with counts from eval-log.mjs and merged content-only PRs from GitHub, not from memory of the session."
---

<!-- Moved verbatim from docs/procedures.md ("Status") on 5 December 2026, org issue 125. -->

**Status.** When the requester asks where things stand, answer from `agent/roadmap.md`, the
log and `git`, not from memory of the session. Give counts from `node scripts/eval-log.mjs --counts`:
tasks started, PRs merged, interventions, defects by where they were caught. Content-only PRs are not in it: add them
from `gh pr list --repo CUAHSI/CUAHSI3-website --state merged`.
