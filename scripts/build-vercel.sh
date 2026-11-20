#!/usr/bin/env bash
set -e

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

npm --prefix waitlist-validator run build

mkdir -p apps/web/waitlist-validator apps/web/.next
cp -r waitlist-validator/.next apps/web/waitlist-validator/ 2>/dev/null || true
cp -r waitlist-validator/.next/* apps/web/.next/ 2>/dev/null || true
