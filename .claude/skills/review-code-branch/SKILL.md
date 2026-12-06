---
name: review-code-branch
description: "Reviewing before a commit that goes into a PR that changes code (\"Review\"): write the diff, hand it to the reviewer subagent, and put its findings in the PR unchanged, with what was done about each."
---

<!-- Moved verbatim from docs/procedures.md ("Review") on 5 December 2026, org issue 125. -->

**Review.** Before every commit that will go in a PR that changes code (a content-only PR has none, unless an owner asks).
Write the diff to a file: `mkdir -p .agent && git diff origin/main...HEAD > .agent/review.diff` (add uncommitted changes
with `git diff >> .agent/review.diff`). Delegate to the `reviewer` subagent with the
task description and that path. Put its findings in the PR description unchanged,
then say what you did about each. If you disagree with a finding, say so and leave
it for the website owner who reviews the PR; do not drop it. Each finding you fix is a `defect` line in your
branch's log file with `caught: reviewer`.
