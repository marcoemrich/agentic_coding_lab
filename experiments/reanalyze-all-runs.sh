#!/usr/bin/env bash
# Re-run analyze-run.sh on every run under runs/, each in its own isolated
# container. Use after a change to analyze-run.sh that adds metrics.
set -euo pipefail
cd "$(dirname "$0")"
runs=(runs/*/metrics.json)
exec python3 batch_coordinator.py analyze "${runs[@]%/metrics.json}"
