#!/usr/bin/env bash
#
# Install the language runtimes Architecto's code-execution feature needs into a
# self-hosted Piston instance.
#
# Piston ships with ZERO runtimes — they must be installed once after the
# container is up. They persist in the piston_packages volume, so this only needs
# to run on a fresh instance (or when versions below change).
#
# The (package, version) pairs below MUST match LANGUAGE_MAP in
#   backend/src/code-execution/code-execution.service.ts
#
# Usage:
#   ./deploy/piston-install-runtimes.sh                    # localhost:2000
#   PISTON_URL=http://10.0.0.5:2000 ./deploy/piston-install-runtimes.sh   # remote
#
set -euo pipefail

PISTON_URL="${PISTON_URL:-http://localhost:2000}"

# "<piston package name> <version>"   # → which LANGUAGE_MAP entry it serves
PACKAGES=(
  "node 18.15.0"        # javascript
  "typescript 5.0.3"    # typescript
  "python 3.10.0"       # python
  "java 15.0.2"         # java
  "gcc 10.2.0"          # cpp  (gcc package provides c / c++)
  "go 1.16.2"           # go
)

echo "Installing Piston runtimes at ${PISTON_URL} ..."
echo "(available packages: ${PISTON_URL}/api/v2/packages)"
echo

failures=0
for pkg in "${PACKAGES[@]}"; do
  name="${pkg%% *}"
  version="${pkg##* }"
  printf '→ %-12s %s ... ' "$name" "$version"
  if curl -fsS -X POST "${PISTON_URL}/api/v2/packages" \
      -H 'Content-Type: application/json' \
      -d "{\"language\":\"${name}\",\"version\":\"${version}\"}" >/dev/null; then
    echo "ok"
  else
    echo "FAILED — check the version is offered at ${PISTON_URL}/api/v2/packages"
    failures=$((failures + 1))
  fi
done

echo
echo "Installed runtimes:"
curl -fsS "${PISTON_URL}/api/v2/runtimes" || true
echo

if [ "$failures" -gt 0 ]; then
  echo "WARNING: ${failures} package(s) failed to install." >&2
  exit 1
fi
echo "All runtimes installed."
