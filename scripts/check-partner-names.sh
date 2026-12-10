#!/usr/bin/env bash
# Partner-name gate: no outside partner's name may reach a merchant (notes/partners-billing-plan.md, "Nobody sees a
# partner's name"). On every push and in CI. The same file in every Clafina repository; what differs is .partner-names.json.
#   scripts/check-partner-names.sh    exit 1 on a partner name in user-facing text; exit 2 on a missing file or tool,
#                                     or a path that names no tracked file (a gate that checks nothing fails)
# There is no baseline: a hit is fixed, or its path is exempted in .partner-names.json with a reason, in the same change.
# Never push with --no-verify.
#
# .partner-names.json
#   names    the partners' names, matched case-insensitively
#   paths    globs of the files that hold user-facing text (a * also crosses folders)
#   exempt   [{ "glob": "...", "reason": "..." }]: adapters, merchant-chosen providers, config, docs. A reason is required.
#
# What is scanned: in templates and data files (html, hbs, json, xml, md, mdx, yaml, strings) every line; in source files
# (ts, tsx, js, kt, java, go, swift) every line that is not a comment or an import (inline templates have no quotes), with
# environment-variable names (FOO_API_TOKEN) left out: an operator setting, never shown to a merchant. In every file, web
# addresses are left out too: a script or API host in a page's code is not text anyone reads.
# Specs, tests, fixtures and docs are never user-facing and are skipped for every repository.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
CONFIG="${PARTNER_NAMES:-.partner-names.json}"
command -v jq >/dev/null || { echo "partner-names: jq is required" >&2; exit 2; }
[ -f "$CONFIG" ] || { echo "partner-names: $CONFIG is missing: a repository without it is not checked" >&2; exit 2; }
jq -e '(.names|length>0) and (.paths|length>0) and ((.exempt//[])|all(.glob and (.reason|length>0)))' "$CONFIG" >/dev/null 2>&1 \
  || { echo "partner-names: $CONFIG needs names, paths, and a reason on every exempt entry" >&2; exit 2; }

# Whole words only: "striped" is not a hit, "titan-paystack" and "Paystack’s" are.
RE="(^|[^a-z0-9])($(jq -r '.names | map(ascii_downcase) | join("|")' "$CONFIG"))([^a-z0-9]|\$)"
FIXED=(); while IFS= read -r w; do FIXED+=(-e "$w"); done < <(jq -r '.names[]' "$CONFIG")
PATHS=(); while IFS= read -r g; do PATHS+=("$g"); done < <(jq -r '.paths[]' "$CONFIG")
EXEMPT=(); while IFS= read -r g; do EXEMPT+=("$g"); done < <(jq -r '(.exempt // [])[].glob' "$CONFIG")
ALWAYS=('test/*' 'tests/*' 'e2e/*' 'cypress/*' 'docs/*' 'documentation/*' '*.md' '*.spec.*' '*.test.*' '*_test.go' '*Test.kt' '*Tests.kt' '*/test/*' '*/tests/*' '*/__tests__/*' '*/fixtures/*' '*/cypress/*' '*/e2e/*' '*/docs/*' '*/documentation/*' '*.md.bak' '.partner-names.json' 'scripts/check-partner-names.sh' 'package-lock.json' '*/generated/*' '*.generated.*')

# A repository that checks nothing is not checked: every path must name tracked files.
for g in "${PATHS[@]}"; do
  [ -n "$(git ls-files -- "$g" | head -1)" ] \
    || { echo "partner-names: path '$g' in $CONFIG names no tracked file, so nothing there is checked" >&2; exit 2; }
done

# The glob is deliberately unquoted: it is a pattern.
matches() { local f="$1"; shift; local g; for g in "$@"; do # shellcheck disable=SC2053
  [[ "$f" == $g ]] && return 0; done; return 1; }

# One pass over the tracked files; only the files with a hit are then judged by path.
fail=0
scanned=0
last=""
while IFS= read -r hit; do
  [ -n "$hit" ] || continue
  f="${hit%%:*}"; rest="${hit#*:}"; n="${rest%%:*}"; text="${rest#*:}"
  if [ "$f" != "$last" ]; then
    last="$f"; keep=1
    matches "$f" "${PATHS[@]}" || keep=0
    [ "$keep" = 1 ] && matches "$f" "${EXEMPT[@]+"${EXEMPT[@]}"}" && keep=0
    [ "$keep" = 1 ] && matches "$f" "${ALWAYS[@]}" && keep=0
    case "$f" in
      *.ts|*.tsx|*.js|*.mjs|*.kt|*.java|*.go|*.swift) code=1 ;;
      *) code=0 ;;
    esac
    [ "$keep" = 1 ] && scanned=$((scanned + 1))
  fi
  [ "$keep" = 1 ] || continue
  if [ "$code" = 1 ]; then
    t="${text#"${text%%[![:space:]]*}"}"
    case "$t" in '//'*|'*'*|'/*'*|'#'*|'import '*|'} from '*|'from '*) continue ;; esac
  fi
  # Web addresses (a script or API host) and environment-variable names are not text anyone reads.
  bare="$(printf '%s' "$text" | sed -E 's#https?://[^[:space:]"'"'"'`)<>]+##g; s/[A-Z][A-Z0-9]*_[A-Z0-9_]+//g')"
  printf '%s' "$bare" | grep -qiE "$RE" || continue
  echo "partner-names: $f:$n: ${text:0:140}" >&2
  fail=1
done < <(git grep -n -i -I -F "${FIXED[@]}" -- . 2>/dev/null || true)
if [ "$fail" = 1 ]; then
  echo "partner-names: a partner's name reaches users. Give it Clafina's own sentence (the partner's words go to logs only), or exempt the path in $CONFIG with a reason." >&2
  exit 1
fi
echo "partner-names: ok (no partner name in user-facing text; $scanned files with a partner word looked at line by line)"
