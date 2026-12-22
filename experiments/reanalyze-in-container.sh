#!/usr/bin/env bash
#
# Re-run analyze-run.sh for one or more runs, one isolated container per run
# (batch_coordinator.py analyze): no network, no other run, and only this
# kata's verification suite.
#
# Why this exists: analyze-run.sh shells out to the package manager for the
# verification stage. Running it on the host uses whatever pnpm the host has,
# which is not the pinned version the runs were produced with. On a mismatch
# the CLI never starts, every scenario "fails", and verification_pct is
# rewritten to 0 — a plausible-looking number that reads as a correctness
# collapse. Worse, the host package manager mutates the run's node_modules.
#
# Reanalysis exists to be compared against runs that were NOT reanalyzed, so
# the environment has to match the batch environment exactly. That is what
# this wrapper guarantees.
#
# Usage:
#   reanalyze-in-container.sh <run_dir> [<run_dir> ...]
#   reanalyze-in-container.sh --rq <rq_dir>      # every run in the RQ's runs.csv
#
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

usage() { sed -n '2,21p' "$0"; exit 1; }
[ $# -eq 0 ] && usage

run_names=()
if [ "${1:-}" = "--rq" ]; then
    [ $# -eq 2 ] || usage
    csv="$2/runs.csv"
    [ -f "$csv" ] || { echo "No runs.csv in $2 — aggregate first." >&2; exit 1; }
    # run_id column holds the run dir name
    col=$(head -1 "$csv" | tr ',' '\n' | grep -n '^run_id$' | cut -d: -f1)
    [ -n "$col" ] || { echo "runs.csv has no run_id column" >&2; exit 1; }
    while IFS= read -r r; do [ -n "$r" ] && run_names+=("$r"); done \
        < <(tail -n +2 "$csv" | cut -d, -f"$col" | sort -u)
else
    for d in "$@"; do
        [ -d "$d" ] || { echo "Not a directory: $d" >&2; exit 1; }
        run_names+=("$(basename "${d%/}")")
    done
fi

[ ${#run_names[@]} -eq 0 ] && { echo "Nothing to reanalyze." >&2; exit 1; }
echo "Reanalyzing ${#run_names[@]} run(s)"

paths=()
for name in "${run_names[@]}"; do
    # A run that has left the pool must not abort the whole set.
    if [ -f "$SCRIPT_DIR/runs/$name/metrics.json" ]; then
        paths+=("$SCRIPT_DIR/runs/$name")
    else
        echo "  SKIP (missing): $name"
    fi
done
[ ${#paths[@]} -eq 0 ] && { echo "Nothing to reanalyze." >&2; exit 1; }
exec python3 "$SCRIPT_DIR/batch_coordinator.py" analyze "${paths[@]}"
