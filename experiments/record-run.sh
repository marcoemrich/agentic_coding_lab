#!/usr/bin/env bash
# Retired 2026-12: this script ran an agent directly on the host, where it could
# read every run and the external verification suites.
echo "record-run.sh no longer runs agents: it had no isolation." >&2
echo "  one recorded run:      docker/batch.sh <plan> --shards 1" >&2
echo "  look inside a worker:  ./batch_coordinator.py shell <kata> <workflow> <model>" >&2
exit 2
