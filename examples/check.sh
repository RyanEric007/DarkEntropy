#!/usr/bin/env bash
set -euo pipefail
site=https://darkentropy.org
curl -fsS --max-time 15 "$site/" | grep -F '<title>Ryan Johanides' >/dev/null
for path in robots.txt sitemap.xml llms.txt site.webmanifest .well-known/security.txt; do
  curl -fsS --max-time 15 "$site/$path" -o /dev/null
done
redirect=$(curl -sS --max-time 15 -o /dev/null -w '%{http_code} %{redirect_url}' 'https://www.darkentropy.org/robots.txt?check=1')
echo "$redirect"
[[ "$redirect" == "301 $site/robots.txt?check=1" ]]
[[ "$(curl -sS --max-time 15 -o /dev/null -w '%{http_code}' "$site/runbook-missing-page")" == 404 ]]
echo 'Public checks passed.'
