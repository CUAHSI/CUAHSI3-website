---
name: compare-rendered-output
description: "Refactors that must not change what a visitor sees (rule 9): build main and the branch and diff each affected route's HTML."
---

<!-- Moved verbatim from docs/procedures.md ("Compare rendered output") on 5 December 2026, org issue 125. -->

**Compare rendered output.** For refactors (rule 9). Build `main` and copy
`.output/public` to `.agent/baseline/`. Build the branch. Diff the HTML of each
affected route, ignoring Vue's `data-v-*` scoped-style hashes. Explain every remaining
difference in the PR, or remove it.
