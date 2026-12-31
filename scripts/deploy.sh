#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run release -- "${2:-deploy}" "${1:?Provide a version number}"
