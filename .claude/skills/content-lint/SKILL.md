---
name: content-lint
description: "A content lint the requester asks for: the validator, stale drafts, past featured events, expired jobs, unmatched cross-references and items with no source, reported with counts."
---

<!-- Moved verbatim from docs/procedures.md ("Content lint") on 5 December 2026, org issue 125. -->

**Content lint.** On request: run the validator; list `published: false` items older than 60
days; events whose `end` has passed and are still `featured`; jobs past `deadline`;
cross-reference values that match nothing; items with no source (C2). Report with counts and
denominators. Do not fix silently.
