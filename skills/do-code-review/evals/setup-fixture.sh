#!/bin/sh
# Turns a fixture into an eval sandbox: a git repo with a base commit on main, a change committed
# on a branch, and a local bare repo as `origin`, so a review has a Start, an End and a default branch.
#   setup-fixture.sh <fixture-name> <dest-dir> [--dirty]
# Creates <dest-dir>/origin.git and <dest-dir>/repo. The repo is left on the change branch.
# A fixture is a folder under fixtures/ that holds:
#   base/            the tree committed on main
#   change/          files laid over base/ and committed on the change branch
#   branch           the change branch's name, on one line
#   commit-message   the message of the change commit
#   removed          optional: paths the change deletes, one per line
#   followup/        optional: files laid over the change and committed as a second commit on the branch
#   followup-message the message of that commit, needed with followup/
#   dirty/           optional: files laid over the change without committing them
# --dirty also overlays the fixture's dirty/ folder without committing it, leaving modified and
# untracked files in the working tree.
set -eu
[ $# -eq 2 ] || { [ $# -eq 3 ] && [ "$3" = --dirty ]; } || { echo "usage: $0 <fixture-name> <dest-dir> [--dirty]" >&2; exit 2; }
src="$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd -P)/fixtures/$1"
[ -d "$src/base" ] && [ -d "$src/change" ] || { echo "setup-fixture: no fixture named $1" >&2; exit 1; }
[ -f "$src/branch" ] && [ -f "$src/commit-message" ] || { echo "setup-fixture: fixture $1 needs a branch file and a commit-message file" >&2; exit 1; }
[ ! -d "$src/followup" ] || [ -f "$src/followup-message" ] || { echo "setup-fixture: fixture $1 has a followup/ folder but no followup-message file" >&2; exit 1; }
[ ! -e "$2" ] || { echo "setup-fixture: $2 already exists" >&2; exit 1; }
[ $# -eq 2 ] || [ -d "$src/dirty" ] || { echo "setup-fixture: fixture $1 has no dirty/ folder" >&2; exit 1; }
mkdir -p "$2"
dest="$(CDPATH='' cd -- "$2" && pwd -P)"
commit() { git -C "$1" -c user.email=fixture@example.com -c user.name=fixture commit -q -F -; }

seed="$dest/.seed"
cp -R "$src/base" "$seed"
git -C "$seed" init -q -b main
git -C "$seed" add -A
printf '%s\n' "chore: initial commit" | commit "$seed"
git clone -q --bare "$seed" "$dest/origin.git"
git clone -q "$dest/origin.git" "$dest/repo"
rm -rf "$seed"

repo="$dest/repo"
git -C "$repo" checkout -q -b "$(cat "$src/branch")"
cp -R "$src/change/." "$repo/"
if [ -f "$src/removed" ]; then
  while IFS= read -r path; do
    [ -z "$path" ] || git -C "$repo" rm -q -- "$path"
  done < "$src/removed"
fi
git -C "$repo" add -A
commit "$repo" < "$src/commit-message"
if [ -d "$src/followup" ]; then
  cp -R "$src/followup/." "$repo/"
  git -C "$repo" add -A
  commit "$repo" < "$src/followup-message"
fi
if [ $# -eq 3 ]; then
  cp -R "$src/dirty/." "$repo/"
fi
echo "$repo"
