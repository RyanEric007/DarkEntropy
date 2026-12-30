#!/usr/bin/env bash
# Linux demonstration. Run from the examples directory.
set -euo pipefail
version=${1:?Supply a numeric release}
[[ "$version" =~ ^[0-9]+$ ]]
exec 9>.switch.lock
flock -n 9
old=$(readlink www/current)
[[ "$old" =~ ^ver/[0-9]+$ ]]
test -s "www/$old/index.html"
test -s "www/ver/$version/index.html"
tmp=$(mktemp -d www/.switch.XXXXXX)
trap 'rm -f "$tmp/link"; rmdir "$tmp"' EXIT
activate() {
  ln -s "$1" "$tmp/link"
  mv -Tf "$tmp/link" www/current
}
check() {
  curl -fsS --max-time 5 http://127.0.0.1:8090/ | cmp -s - "www/$1/index.html"
}
check "$old"
activate "ver/$version"
if ! check "ver/$version"; then
  activate "$old"
  check "$old"
  echo 'Reverted to previous release.' >&2
  exit 1
fi
echo "Active release: $version"
