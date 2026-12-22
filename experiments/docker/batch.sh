#!/bin/bash
# Start a batch: pre-flight checks, then experiments/batch_coordinator.py.
# Usage:
#   ./batch.sh smoke-test                       # plan name, .json optional
#   ./batch.sh /abs/path/plan.json              # a path also works
#   ./batch.sh smoke-test --shards 2            # default is 5 parallel shards
#   ./batch.sh smoke-test --shards 1            # sequential
#   ./batch.sh smoke-test --shards 2 --detach   # return immediately
#
# Every run gets its own isolated container; see batch_coordinator.py.
# Environment: CLAUDE_TIMEOUT_SECONDS, PI_CONFIG_DIR, BATCH_IMAGE.

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PLANS_DIR="$SCRIPT_DIR/../batch-plans"

cd "$SCRIPT_DIR"

# ---------------------------------------------------------------------------
# Argument parsing
# ---------------------------------------------------------------------------

plan_arg=""
shards=5
detach="false"

while [ $# -gt 0 ]; do
    case "$1" in
        --shards)
            shards="$2"
            shift 2
            ;;
        --shards=*)
            shards="${1#--shards=}"
            shift
            ;;
        --detach)
            detach="true"
            shift
            ;;
        --help|-h)
            sed -n '2,12p' "$0"
            exit 0
            ;;
        -*)
            echo "Unknown flag: $1" >&2
            exit 2
            ;;
        *)
            if [ -n "$plan_arg" ]; then
                echo "Usage: $0 [PLAN_NAME_OR_PATH] [--shards N] [--detach]" >&2
                exit 2
            fi
            plan_arg="$1"
            shift
            ;;
    esac
done

if ! [[ "$shards" =~ ^[1-9][0-9]*$ ]]; then
    echo "--shards must be a positive integer, got: $shards" >&2
    exit 2
fi

if [ -z "$plan_arg" ]; then
    echo "Usage: $0 PLAN_NAME_OR_PATH [--shards N] [--detach]" >&2
    exit 2
fi

# ---------------------------------------------------------------------------
# Plan resolution
# ---------------------------------------------------------------------------

# Accept "smoke-test", "smoke-test.json", or an absolute/relative path.
if [ -f "$plan_arg" ]; then
    plan_file="$plan_arg"
elif [ -f "$PLANS_DIR/$plan_arg" ]; then
    plan_file="$PLANS_DIR/$plan_arg"
elif [ -f "$PLANS_DIR/${plan_arg}.json" ]; then
    plan_file="$PLANS_DIR/${plan_arg}.json"
else
    echo "Plan file not found: $plan_arg" >&2
    echo "Looked in:"                     >&2
    echo "  $plan_arg"                    >&2
    echo "  $PLANS_DIR/$plan_arg"         >&2
    echo "  $PLANS_DIR/${plan_arg}.json"  >&2
    echo                                  >&2
    echo "Available plans:"               >&2
    ls "$PLANS_DIR"/*.json 2>/dev/null | xargs -n1 basename | sed 's/^/  /' >&2
    exit 2
fi

plan_basename="$(basename "$plan_file")"
plan_stem="${plan_basename%.json}"

# ---------------------------------------------------------------------------
# Pre-flight: pi model wiring
# ---------------------------------------------------------------------------
# A pi model wired in run-batch.sh but undeclared in models.json still RUNS --
# pi passes the id through -- but is then priced with another model's tariff,
# producing a cost_usd that looks measured and is fabricated. Nothing else in
# the run signals it: exit_reason ok, correct model in metrics.json, quality
# metrics unaffected. Warn rather than block: the quality data stays valid, and
# only the cost column is wrong.
if [ -x "$SCRIPT_DIR/../check-pi-model-wiring.py" ]; then
    if ! wiring_out="$("$SCRIPT_DIR/../check-pi-model-wiring.py" 2>&1)"; then
        echo "WARNING: pi model wiring is inconsistent -- cost_usd will be fabricated"
        echo "$wiring_out" | sed 's/^/  /'
        echo "  (batch continues; quality metrics are unaffected)"
        echo
    fi
fi

# LINEAGE.yaml is the source for category, arm, lineage and old names of
# every workflow; PATHS.json/ALIASES.json are generated from it and read by
# run-batch.sh and the aggregation respectively. If the source drifts from the
# inventory (workflow created but not registered, prefix does not match the
# category, status: discarded without _archive/), run-batch.sh no longer
# resolves workflows or the aggregation matches the wrong cell.
# Unlike the pi wiring warning this blocks: the damage hits not just one
# column but the mapping itself -- and the check costs nothing, while the
# batch runs for hours.
if [ -x "$SCRIPT_DIR/../workflow-lineage.py" ]; then
    if ! lineage_out="$("$SCRIPT_DIR/../workflow-lineage.py" --check 2>&1)"; then
        echo "ERROR: workflow lineage is inconsistent -- aborting before the batch"
        echo "$lineage_out" | sed 's/^/  /'
        echo "  Fix LINEAGE.yaml, then: experiments/workflow-lineage.py --check --emit"
        exit 4
    fi
fi

coordinator=(python3 "$SCRIPT_DIR/../batch_coordinator.py" batch "$plan_file" --shards "$shards")

if [ "$detach" = "true" ]; then
    # setsid: a closing terminal must not end the batch.
    setsid "${coordinator[@]}" > "batch.${plan_stem}.coordinator.log" 2>&1 < /dev/null &
    echo "Started in background. PID: $!  (stop with: kill $!)"
    echo "Watch: $SCRIPT_DIR/watch-batch.sh $plan_stem"
    exit 0
fi
exec "${coordinator[@]}"
