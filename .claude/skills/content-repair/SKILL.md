---
name: content-repair
description: "Fixing existing content files: each file, line and change stated first, the validator counts before and after, and the pages whose visible content changes listed for review."
---

<!-- Moved verbatim from docs/procedures.md ("Content repair") on 5 December 2026, org issue 125. -->

**Content repair.** For fixing existing files. State each file, line and change before
making it. Run `npm run validate:content` for a before count. Apply. Run the validator again
and report both counts with denominators. In the PR, list every page
whose visible content changes and what changes on it, as a visual review list.
