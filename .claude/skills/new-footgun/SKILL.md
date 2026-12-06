---
name: new-footgun
description: "Something built cleanly and was wrong: a numbered footgun (symptom and fix in .claude/rules/site-code.md, history in docs/footguns.md), a verify.sh check if a pattern can find it, and a defect line, all in the PR that fixes it."
---

<!-- Moved verbatim from docs/procedures.md ("New footgun") on 5 December 2026, org issue 125. -->

**New footgun.** When something built cleanly and was wrong: add a numbered entry
under "Known footguns" with the symptom and the fix; add a check to `scripts/verify.sh`
if a pattern can detect it; add a `defect` line to your branch's log file. Do all three in
the PR that fixes it.
