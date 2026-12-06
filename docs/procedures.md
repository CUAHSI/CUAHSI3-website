# Procedures

The procedures moved from `CLAUDE.md` to this file on 14 November 2026 (org issue 124), and from this file into
skills on 5 December 2026 (org issue 125): each is now `.claude/skills/<folder>/SKILL.md`, its text unchanged under a
`name` and a `description` that says when it applies. Claude Code shows every skill's description and loads a skill's
text only when it is used; another tool, or a person, opens the file. A reference elsewhere to a procedure "in
`docs/procedures.md`" means the skill named here. "Locks" is in `CLAUDE.md`. References to "Known footguns" mean
`.claude/rules/site-code.md` (symptom and fix) and `docs/footguns.md` (history); "the content rules" are in
`.claude/rules/content.md`; "Bulk edits" is in `AGENTS.md`.

## Procedures

| Procedure | Skill folder |
|---|---|
| Start of session | `.claude/skills/start-of-session/` |
| Own fork | `.claude/skills/own-fork/` |
| Start a task | `.claude/skills/start-a-task/` |
| Reconcile | `.claude/skills/reconcile/` |
| Verify | `.claude/skills/verify/` |
| Compare rendered output | `.claude/skills/compare-rendered-output/` |
| Review | `.claude/skills/review-code-branch/` (not `review`: Claude Code has a `/review` command) |
| Finish a task | `.claude/skills/finish-a-task/` |
| Visual review request | `.claude/skills/visual-review-request/` |
| After review | `.claude/skills/after-review/` |
| Quick log | `.claude/skills/quick-log/` |
| New footgun | `.claude/skills/new-footgun/` |
| Status | `.claude/skills/project-status/` (not `status`: Claude Code has a `/status` command) |

## Content procedures (Phase 2)

| Procedure | Skill folder |
|---|---|
| Content PR | `.claude/skills/content-pr/` |
| Content repair | `.claude/skills/content-repair/` |
| New content item | `.claude/skills/new-content-item/` |
| Propose, then apply | `.claude/skills/propose-then-apply/` |
| Ingest a newsletter issue | `.claude/skills/ingest-newsletter-issue/` |
| Add a Critical Zone product | `.claude/skills/add-critical-zone-product/` |
| Unpublish | `.claude/skills/unpublish/` |
| Content lint | `.claude/skills/content-lint/` |
| Review of a content branch | not a skill: the reviewer's own check, 1b in `.claude/agents/reviewer.md` |

The staff skills in the same folder (`contribute`, `add-event`, `add-news-item`, `update-team-profile`) are for a
staff member's own change; "New content item" points to them.
