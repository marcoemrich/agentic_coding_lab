#!/usr/bin/env bash
#
# Run compute-mutation-score.py for one RQ in the pinned image, one isolated
# container per run (batch_coordinator.py mutate). Mutation testing executes
# code an agent wrote, so it sees neither other runs nor a verification suite;
# its network reaches the stack's package registry only.
#
# Uses the toolchain the runs were produced with, so the engine version cannot
# drift from a second pin on the host. Writing summary.md stays a host job
# because only the host has pandas: run aggregate-by-query.py afterwards.
#
# Usage:
#   mutation-in-container.sh <rq_dir> [extra args for compute-mutation-score.py]
#
set -euo pipefail
[ $# -ge 1 ] || { sed -n '2,15p' "$0"; exit 1; }
exec python3 "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/batch_coordinator.py" mutate "$@"
