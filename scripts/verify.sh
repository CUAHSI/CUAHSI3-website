#!/usr/bin/env bash
# Verification suite for the CUAHSI website. Run before every commit.
#   ./scripts/verify.sh            static checks only (seconds)
#   ./scripts/verify.sh --build    static checks, then npm run build:search
# FAIL blocks a commit. WARN must be read and either fixed or explained in the PR.
# A clean run does not mean the pages look right. See AGENTS.md rule 2.

BASE="${VERIFY_BASE:-$(node scripts/base-ref.mjs 2>/dev/null || echo main)}"   # the organisation's main, whatever the remote is called
CODE_DIRS=()
for d in pages components layouts; do [ -d "$d" ] && CODE_DIRS+=("$d"); done
[ -f app.vue ] && CODE_DIRS+=("app.vue")

fails=0; warns=0
fail() { echo "FAIL  $1"; fails=$((fails+1)); }
warn() { echo "WARN  $1"; warns=$((warns+1)); }
ok()   { echo "ok    $1"; }
need() { if [ -n "$CI" ]; then fail "$1"; else warn "$1"; fi; }   # a missing prerequisite: FAIL in CI, WARN locally

if [ ${#CODE_DIRS[@]} -eq 0 ]; then echo "Run from the repo root (no pages/ or components/ here)."; exit 2; fi

# 1. Unbalanced backticks: a mangled template literal from a bulk edit (footgun 9)
out=$(find "${CODE_DIRS[@]}" -name '*.vue' -print0 | while IFS= read -r -d '' f; do
  n=$(grep -o '`' "$f" | wc -l); [ $((n % 2)) -ne 0 ] && echo "      $f ($n backticks)"
done)
[ -n "$out" ] && { fail "unbalanced backticks:"; echo "$out"; } || ok "backticks balanced"

# 2. (removed) The apostrophe-in-static-style check flagged every font-family quote,
#    231 lines in 21 files that all build. See footgun 3 (docs/footguns.md).

# 3. grid-template-columns inside a style attribute, static or bound (the grid rule, .claude/rules/site-code.md)
out=$(grep -rnE --include='*.vue' 'style="[^"]*grid-template-columns' "${CODE_DIRS[@]}")
[ -n "$out" ] && { fail "grid-template-columns in a style attribute:"; echo "$out" | sed 's/^/      /'; } || ok "no inline grid-template-columns"

# 4. Component resolved by string name between a link and NuxtLink (footgun 2)
out=$(grep -rnE --include='*.vue' ":is=\"[^\"]*'(a|NuxtLink|nuxt-link)'" "${CODE_DIRS[@]}")
[ -n "$out" ] && { fail "<component :is> with a string tag name; renders but does not navigate:"; echo "$out" | sed 's/^/      /'; } || ok "no string-resolved link components"

# 5. JSON validity in content/
if [ -d content ]; then
  out=$(find content -name '*.json' -print0 | while IFS= read -r -d '' f; do
    node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$f" 2>/dev/null || echo "      $f"
  done)
  [ -n "$out" ] && { fail "invalid JSON in content/:"; echo "$out"; } || ok "content JSON parses"
fi

# 6. queryContent prefix collisions (footgun 1). For every pair of content
#    directories where one name is a prefix of another (news / newsletter), each
#    file that queries the shorter one must filter on '/name/'.
if [ -d content ]; then
  dirs=$(find content -mindepth 1 -maxdepth 1 -type d -exec basename {} \;)
  hit=0
  for a in $dirs; do for b in $dirs; do
    [ "$a" != "$b" ] && case "$b" in "$a"*)
      files=$(grep -rlE "queryContent\(\s*['\"]/?$a/?['\"]" "${CODE_DIRS[@]}" composables 2>/dev/null)
      for f in $files; do
        grep -q "startsWith(['\"]/$a/['\"])" "$f" || { warn "$f queries '$a' with no startsWith('/$a/') filter; it will also return '$b'"; hit=1; }
      done ;;
    esac
  done; done
  [ $hit -eq 0 ] && ok "no unfiltered prefix-colliding queryContent calls"
fi

# 7. findOne() with no .catch nearby (footgun 5). Heuristic: read each hit.
out=$(grep -rn -A2 'findOne()' "${CODE_DIRS[@]}" composables 2>/dev/null | awk '
  /findOne\(\)/ { if (pending != "") print pending; pending=$0; next }
  /\.catch/     { pending="" }
  /^--$/        { if (pending != "") print pending; pending="" }
  END           { if (pending != "") print pending }' | grep -v '\.catch')
[ -n "$out" ] && { warn "findOne() with no .catch within two lines:"; echo "$out" | sed 's/^/      /'; } || ok "findOne() calls have .catch"

# 8. throw createError in pages or components (footgun 6): breaks client-side navigation in dev. Use a notFound computed.
out=$(grep -rn 'throw createError' pages components 2>/dev/null)
[ -n "$out" ] && { fail "throw createError in pages/ or components/; use a notFound computed instead (CLAUDE.md, footgun 6):"; echo "$out" | sed 's/^/      /'; } || ok "no throw createError in pages or components"

# 8a. public/_redirects is the generator's output (CI does not build, so this is the check that always runs)
gout=$(node scripts/parity/redirects.mjs --check 2>&1) && ok "$gout" || { fail "$gout"; }
# 8b. public/robots.txt (footgun 11): the @nuxtjs/robots module moves it to public/_robots.txt on every build (and then serves
#     both /robots.txt and /_robots.txt). The source lives at assets/robots.txt.
[ -e public/robots.txt ] && fail "public/robots.txt exists; a build would move it. Keep the source at assets/robots.txt (footgun 11, .claude/rules/site-code.md)." || ok "no public/robots.txt"
[ -e public/_robots.txt ] && warn "public/_robots.txt exists (left by a build from before the move); delete it"

# 8c. Always-loaded agent instructions (AGENTS.md + CLAUDE.md) stay at 200 lines or fewer (Claude Code's documented size target;
#     org issue 124). An @-import loads the imported file in full, so the only import allowed is CLAUDE.md's `@AGENTS.md`.
#     Imports are looked for outside fenced code blocks and `code spans`, as Claude Code reads them. A file in .claude/rules/
#     without `paths:` in its front matter loads at every start, so it would escape the count: that fails too.
VERIFY_INSTR_DIR="${VERIFY_INSTR_DIR:-.}"   # lets the check be run against a copy (for testing it)
if [ -f "$VERIFY_INSTR_DIR/AGENTS.md" ] || [ -f "$VERIFY_INSTR_DIR/CLAUDE.md" ]; then
  n=$(cat "$VERIFY_INSTR_DIR/AGENTS.md" "$VERIFY_INSTR_DIR/CLAUDE.md" 2>/dev/null | wc -l | tr -d ' ')
  [ "$n" -gt 200 ] && fail "AGENTS.md + CLAUDE.md are $n lines; the limit is 200. Move reference to .claude/rules/ (path-scoped) or docs/ and point to it." || ok "AGENTS.md + CLAUDE.md: $n of 200 lines"
  imports=$(for f in AGENTS.md CLAUDE.md; do [ -f "$VERIFY_INSTR_DIR/$f" ] && awk -v f="$f" '
    /^[ \t]*(```|~~~)/ { fence = !fence; next }
    fence { next }
    { line = " " $0; gsub(/`+[^`]*`+/, "", line)
      while (match(line, /[ \t(]@[A-Za-z0-9_~.\/-]+/)) {
        tok = substr(line, RSTART + 1, RLENGTH - 1); line = substr(line, RSTART + RLENGTH)
        if (f == "CLAUDE.md" && tok == "@AGENTS.md") { print "IMPORTS_AGENTS"; continue }
        print "      " f ":" NR ": " tok } }' "$VERIFY_INSTR_DIR/$f"; done)
  if [ -f "$VERIFY_INSTR_DIR/AGENTS.md" ] && ! echo "$imports" | grep -q '^IMPORTS_AGENTS$'; then
    fail "CLAUDE.md does not import @AGENTS.md; Claude Code reads AGENTS.md only through that import when a CLAUDE.md exists"
  fi
  imports=$(echo "$imports" | grep -v '^IMPORTS_AGENTS$')
  [ -n "$imports" ] && { fail "@-import in AGENTS.md or CLAUDE.md (an import loads in full and counts toward the 200 lines; point to the file instead):"; echo "$imports"; } || ok "no @-imports beyond CLAUDE.md's @AGENTS.md"
  if [ -d "$VERIFY_INSTR_DIR/.claude/rules" ]; then
    out=$(find "$VERIFY_INSTR_DIR/.claude/rules" -name '*.md' | while IFS= read -r f; do
      awk 'NR == 1 { if ($0 != "---") exit; next } $0 == "---" { ok = found; exit } /^paths:/ { found = 1 } END { exit !ok }' "$f" || echo "      $f"; done)
    [ -n "$out" ] && { fail "rule file with no paths: front matter (it would load at every start, outside the 200-line count):"; echo "$out"; } || ok "every .claude/rules file is path-scoped"
  fi
fi

# 8d. location.search in the .vue and .ts site code (footgun 15): empty in onMounted on a statically generated page. Read
#     useRoute().query. Matches location.search (window. or not), location['search'] and `{ search } = location`, a comment
#     included. Not seen: new URL(location.href).searchParams, location.href.split('?').
out=$(grep -rnE --include='*.vue' --include='*.ts' "location\.search\b|location\[['\"]search['\"]\]|\bsearch\b[^=]*\}[ \t]*=[ \t]*(window\.)?location\b" "${CODE_DIRS[@]}" composables 2>/dev/null)
[ -n "$out" ] && { fail "location.search in site code; read useRoute().query in onMounted instead (footgun 15, .claude/rules/site-code.md):"; echo "$out" | sed 's/^/      /'; } || ok "no location.search in the site code"

# 8e. An event's day printed from the instant (footgun 16): new Date(x.start) or new Date(x.end) formatted in UTC is the next
#     day for an evening event in the Americas. Print eventDay(x.start). Matches new Date(<...>.start|end) followed directly
#     by .toLocale..., .getUTC... or .toISOString. Not seen: a helper that takes the date as an argument and calls new Date(d).
out=$(grep -rnE --include='*.vue' --include='*.ts' "new Date\([^()]*\.(start|end)\)\.(toLocale|getUTC|toISOString)" "${CODE_DIRS[@]}" composables 2>/dev/null)
[ -n "$out" ] && { fail "an event's day printed from new Date(start); use eventDay(start) (footgun 16, .claude/rules/site-code.md):"; echo "$out" | sed 's/^/      /'; } || ok "event days printed with eventDay()"

# 8f. A content file picked by its extension (footgun 17): findOne() on a query whose only filter is _extension returns the first file
#     of that kind under the folder, sorted by name, so a second file there silently replaces the one the page wanted. Fails a
#     queryContent('<folder>').where({ _extension: '<ext>' }).findOne( on one line when more than one <ext> file sits under
#     content/<folder>* (the prefix match of footgun 1 included). Query such a file by its _path. A folder with one file passes.
out=""
while IFS= read -r line; do
  [ -z "$line" ] && continue
  folder=$(printf '%s' "$line" | sed -E "s/.*queryContent\('([^']+)'\).*/\1/")
  ext=$(printf '%s' "$line" | sed -E "s/.*_extension: *'([a-z]+)'.*/\1/")
  n=$(find content -path "content/${folder}*" -name "*.${ext}" 2>/dev/null | wc -l | tr -d ' ')
  [ "$n" -gt 1 ] && out="${out}${line} (${n} .${ext} files under content/${folder}*)"$'\n'
done < <(grep -rnE --include='*.vue' --include='*.ts' "queryContent\('[^']+'\)\.where\(\{ *_extension: *'[a-z]+' *\}\)\.findOne\(" "${CODE_DIRS[@]}" composables 2>/dev/null)
[ -n "$out" ] && { fail "a content file picked by its extension alone in a folder with several; query it by _path (footgun 17, .claude/rules/site-code.md):"; printf '%s' "$out" | sed 's/^/      /'; } || ok "no content file picked by its extension alone"

# 8g. A link inside a markdown heading (footgun 18): the content renderer wraps an h2 to h4 in its own anchor link, so a link in
#     the heading nests one <a> in another, the browser splits them, and the page hydrates with a mismatch. Fails a ## to #### line
#     in content/ that holds a markdown link, a reference link, a bare URL or a raw <a>. Put the link on the line under the heading.
out=$(grep -rnE --include='*.md' '^#{2,4} .*(\]\(|\]\[|https?://|<a )' content 2>/dev/null)
[ -n "$out" ] && { fail "a link inside a markdown heading; move it under the heading (footgun 18, .claude/rules/site-code.md):"; echo "$out" | sed 's/^/      /'; } || ok "no links inside markdown headings"

# 8h. A browser global in a Vue template expression (footgun 20): a template reaches only the component and a short list of
#     JavaScript globals (Math, Date, JSON, ...), so setTimeout or window. there compiles to _ctx.setTimeout and throws when it runs;
#     the build passes. Fails, inside <template>, a double-quoted bound attribute (@x, :x, v-on:, v-bind:, or any v- directive such
#     as v-if or v-model) or a {{ }}, on one line, that names setTimeout, setInterval, clearTimeout, clearInterval, window.,
#     document., localStorage, sessionStorage, navigator., alert( or fetch(. Not seen: an expression split across lines, a
#     single-quoted attribute, window?. or window['x'], and other globals (location., history., globalThis, confirm(). A string in
#     an expression that ends a sentence with "window." or "document." is a false alarm. Move the call into a <script setup> function.
out=$(find "${CODE_DIRS[@]}" -name '*.vue' -print0 2>/dev/null | while IFS= read -r -d '' f; do
  awk -v f="$f" '/^<template>/ { t = 1 } /^<\/template>/ { t = 0 }
    t && /((^|[ \t])(@[A-Za-z0-9_.:-]+|:[A-Za-z0-9_.:-]+|v-[a-z-]+(:[A-Za-z0-9_.:-]+)?)="([^"]*[^"A-Za-z0-9_$.])?|\{\{([^}]*[^}A-Za-z0-9_$.])?)((setTimeout|setInterval|clearTimeout|clearInterval|localStorage|sessionStorage)([^A-Za-z0-9_$]|$)|(window|document|navigator)\.|(alert|fetch)\()/ { print f ":" NR ": " $0 }' "$f"
done)
[ -n "$out" ] && { fail "a browser global in a template expression; call a <script setup> function instead (footgun 20, .claude/rules/site-code.md):"; echo "$out" | sed 's/^/      /'; } || ok "no browser globals in template expressions"

# 9-11. Git state
if git rev-parse --git-dir >/dev/null 2>&1; then
  branch=$(git branch --show-current)
  dirty=$(git status --porcelain)
  if [ "$branch" = "main" ] && [ -n "$dirty" ]; then
    fail "uncommitted changes on main. Work on a task/ or content/ branch (rule 4)."
  else ok "branch: $branch"; fi

  # Every PR targets main (AGENTS.md rule 4). In CI the base of the PR is GITHUB_BASE_REF.
  if [ -n "$GITHUB_BASE_REF" ] && [ "$GITHUB_BASE_REF" != "main" ]; then
    fail "this PR targets '$GITHUB_BASE_REF'; every PR targets main (rule 4). No stacked PRs: wait for the base to merge, then open this one against main."
  fi
  if git rev-parse --verify -q "$BASE" >/dev/null && ! git merge-base --is-ancestor "$BASE" HEAD 2>/dev/null; then
    warn "this branch does not contain the current $BASE (fetch and merge it before opening the PR; rule 4)"
  fi

  if git rev-parse --verify -q "$BASE" >/dev/null; then
    mb=$(git merge-base "$BASE" HEAD)
    # What the branch changes (rule 3: content only, or code too); deletions, slugs, people_mentioned.
    if [ -f scripts/check-content-branch.mjs ] && [ -d node_modules/yaml ]; then
      while IFS= read -r line; do
        case "$line" in
          ok:*)   ok "${line#ok: }" ;;
          FAIL:*) fail "${line#FAIL: }" ;;
          WARN:*) warn "${line#WARN: }" ;;
          INFO:*) echo "      ${line#INFO: }" ;;
          *)      [ -n "$line" ] && echo "      $line" ;;
        esac
      done < <(node scripts/check-content-branch.mjs "$BASE" 2>&1)
    else need "branch checks skipped (scripts/check-content-branch.mjs or node_modules/yaml missing; run npm ci)"; fi
    # The evaluation log (rule 10). agent/eval-log.md is frozen history since 7 October 2026 (one shared file made every open PR conflict
    # on every merge); new lines go in the branch's own file under agent/log/, and a log file already on the base never changes.
    if [ -f agent/eval-log.md ]; then
      chg=$(git diff --numstat "$mb" -- agent/eval-log.md | awk '{print $1+$2}')
      [ -n "$chg" ] && [ "$chg" != "0" ] && fail "agent/eval-log.md changed ($chg line(s)); it is frozen history, write your lines in agent/log/<YYMMDD>-<branch>.md (rule 10, agent/log/README.md)" || ok "frozen eval log unchanged"
    fi
    if [ -d agent/log ] || git cat-file -e "$mb:agent/log/README.md" 2>/dev/null; then
      # README.md describes the format and is not a log file; it changes when the format does (14 November 2026: caught: test, typecheck).
      oldlog=$(git diff --name-status "$mb" -- agent/log | awk '$1 != "A" && !($1 == "M" && $2 == "agent/log/README.md")')
      [ -n "$oldlog" ] && fail "a log file already on the base branch changed or was removed (append-only, rule 10): $(echo "$oldlog" | tr '\n' ';')" || ok "log files on the base branch unchanged"
    fi
  else
    fail "no '$BASE' ref, so the branch checks and the eval-log check could not run (rules 3 and 10). Run: git fetch ${BASE%%/*}"
  fi
fi

# 11a. Evaluation log files: every line in agent/log/ is `YYMMDD | branch | event | detail` with a known event (scripts/eval-log.mjs --check)
if [ -f scripts/eval-log.mjs ]; then
  if out=$(node scripts/eval-log.mjs --check 2>&1); then ok "eval log files in format ($out)"; else fail "eval log files: $(echo "$out" | head -4 | tr '\n' ';')"; fi
fi

# 11b. Content validator (roadmap task 5). It must exit 0 (C1). Until 5 October 2026 a known-failures list tolerated the
#      files that were still broken; the three repair PRs emptied it and it was deleted. Any failure, cross-reference problem
#      or skipped check group makes the validator exit non-zero, and that is a FAIL here. In CI (CI is set) a missing
#      prerequisite is a FAIL.
if [ -f scripts/validate-content.mjs ] && [ -d node_modules/zod ] && [ -d node_modules/yaml ]; then
  vout=$(node scripts/validate-content.mjs 2>&1); vcode=$?
  if [ $vcode -eq 0 ]; then ok "content validator passes"
  else
    vline=$(echo "$vout" | grep -E '^(FAILED|OK):' | tail -1)
    fail "content validator exits non-zero (C1: it must exit 0): $vline Run npm run validate:content."
  fi
else need "content validator skipped (scripts/validate-content.mjs, node_modules/zod or node_modules/yaml missing; run npm ci)"; fi

# 11c. ESLint over the Vue files (template and TypeScript script) and the .ts files (roadmap task 5; see eslint.config.mjs)
if [ -d node_modules/eslint ] && [ -d node_modules/eslint-plugin-vue ] && [ -d node_modules/vue-eslint-parser ] && [ -d node_modules/@typescript-eslint/parser ] && [ -d node_modules/typescript ]; then
  eout=$(npx eslint . 2>&1) && ok "eslint: no problems in the Vue and TypeScript files" || { fail "eslint:"; echo "$eout" | sed 's/^/      /'; }
else need "eslint skipped (node_modules/eslint, eslint-plugin-vue, vue-eslint-parser, @typescript-eslint/parser or typescript missing; run npm ci)"; fi

# 12. Build
if [ "$1" = "--build" ]; then
  echo "----  npm run build:search"
  if npm run build:search; then
    ok "build passed"
    # 13. Every internal link in the built site resolves to a file (roadmap task 5). Not a click.
    lout=$(node scripts/check-links.mjs 2>&1) && ok "$(echo "$lout" | head -1)" || { fail "built-site link check:"; echo "$lout" | sed 's/^/      /'; }
    # 14. Redirects (public/_redirects): every target is in the built site, no source is a page that exists, no repeated source.
    rout=$(node scripts/check-redirects.mjs 2>&1) && ok "$(echo "$rout" | head -1)" || { fail "redirect check:"; echo "$rout" | sed 's/^/      /'; }
    # 15. No member representative email address anywhere in the built site (C11); content v2 publishes whole content files.
    mout=$(node scripts/check-member-emails.mjs 2>&1) && ok "$(echo "$mout" | head -1)" || { fail "member email check:"; echo "$mout" | sed 's/^/      /'; }
    # 16. No USGS API key header or parameter anywhere in the built site (the key is added by the edge function, on the server).
    kout=$(node scripts/check-no-api-key.mjs 2>&1) && ok "$(echo "$kout" | head -1)" || { fail "API key check:"; echo "$kout" | sed 's/^/      /'; }
    # 17. No page's stored useAsyncData value is null (footgun 19): the browser would re-run that query against a file the build never wrote.
    nout=$(node scripts/check-null-payloads.mjs 2>&1) && ok "$(echo "$nout" | head -1)" || { fail "null payload check:"; echo "$nout" | sed 's/^/      /'; }
  else fail "build failed"; fi
else
  echo "      (build not run; use --build before a PR)"
fi

echo "----  $fails FAIL, $warns WARN"
[ $fails -eq 0 ]
