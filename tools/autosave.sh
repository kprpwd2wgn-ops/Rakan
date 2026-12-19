#!/bin/bash
# Autosave: every minute, a snapshot of everything in the working folder (committed or not) is pushed to GitHub on
# the branch below, so no work is lost if a session or an account ends. Asked for on 19 Dec 2026 («ارفع كل شيء على
# github ... تحدثه كل ثانيه»). It never touches the real index or the current branch: each snapshot is a commit made
# with a separate index, whose parents are the last snapshot and the current HEAD, so every push is a fast-forward.
# Get the latest snapshot in a new session: git fetch origin claude/friendly-gauss-rd7qct, then
#   git diff HEAD FETCH_HEAD --stat, and git checkout FETCH_HEAD -- <paths> for what you need.
# usage: bash tools/autosave.sh [branch] [seconds]      (run it in the background)
cd "$(dirname "$0")/.." || exit 1
BR=${1:-claude/friendly-gauss-rd7qct}
EVERY=${2:-60}
IDX=$(mktemp)
prev=$(git ls-remote origin "refs/heads/$BR" 2>/dev/null | cut -f1)
[ -n "$prev" ] && ! git cat-file -e "$prev" 2>/dev/null && git fetch -q origin "$BR" 2>/dev/null
last=''
while true; do
  if [ ! -e .git/index.lock ] && cp .git/index "$IDX" 2>/dev/null && GIT_INDEX_FILE="$IDX" git add -A 2>/dev/null; then
    tree=$(GIT_INDEX_FILE="$IDX" git write-tree 2>/dev/null)
    if [ -n "$tree" ] && [ "$tree" != "$last" ]; then
      head=$(git rev-parse HEAD)
      parents=()
      [ -n "$prev" ] && parents+=(-p "$prev")
      if [ -z "$prev" ] || ! git merge-base --is-ancestor "$head" "$prev" 2>/dev/null; then parents+=(-p "$head"); fi
      # the message is in Arabic: she reads these on GitHub (19 Dec 2026)
      msg="حفظ تلقائي: $(TZ=Asia/Riyadh date '+%Y-%m-%d %H:%M:%S') بتوقيت الرياض

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FLvcavXg6EASHw6ruUhGJy"
      if c=$(git commit-tree "$tree" "${parents[@]}" -m "$msg" 2>/dev/null); then
        for try in 1 2 3; do
          if git push -q origin "$c:refs/heads/$BR" 2>/dev/null; then prev=$c; last=$tree; echo "$(date -u +%T) saved $c"; break; fi
          sleep $((try * 5))
        done
      fi
    fi
  fi
  sleep "$EVERY"
done
