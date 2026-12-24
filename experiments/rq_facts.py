"""Facts about a research question that decide whether it still needs work.

An RQ carries no status. What matters is read off the data each time:

  cells    how many declared cells reached min_replicates, out of how many
  findings how many `## F-… — …` headers findings.md holds
  newer    how many matching runs are newer than the last change to findings.md

`newer > 0` means the findings describe a smaller data set than the query now
returns — which happens silently whenever a sister RQ fills a cell with the
same workflow x model x kata (2026-09-27: eight RQs, n 5 → 10). It compares
run start times, so a run that is older than the findings but reached the pool
later (copied in or committed after the fact) is not counted.

A hand-kept status field drifted (44 of 68 RQs wrong on 2026-09-27) and was
dropped. The one thing a human still records is a decision the data cannot
show: `closed: "<reason>"` for an RQ that ends without full data.

Only `ok` runs count toward min_replicates (`is_replicate`). A timeout or an
aborted run is refilled on the next fill run; whether to start one is the
user's call.
Stdlib only.
"""
from __future__ import annotations

import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

# Finding ids are F-<namespace>.<minor>, where the namespace itself may carry
# dots. The namespace mirrors the RQ id — a slug since the id→slug migration
# (F-regression.6), the legacy numeric form (F-19.6, F-3b.1), or the chapter
# number of the RQ directory (F-4.4.1 in 4.4-external-tdd-workflows,
# F-1.12.5 in 1.12-end-refactor-effect-v62). Everything up to the LAST dot is
# the namespace, so any number of dotted segments matches.
# Do not tighten this to a single dot: chapter-numbered ids were silently
# dropped that way, which reads downstream as "no findings documented" for an
# RQ that in fact has a full findings.md.
FINDING_HEADER_RE = re.compile(
    r"^##\s+(F-[A-Za-z0-9][A-Za-z0-9.-]*\.\d+)\s+—\s+(.+?)\s*$"
)

_RUN_TS_RE = re.compile(r"^(\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2})")


def is_usable(exit_reason: str | None) -> bool:
    """Only a run that ended `ok` enters a statistic. Timeouts, infrastructure
    aborts, provider refusals and unrecognised `error-N` do not."""
    return exit_reason == "ok"


def is_replicate(metrics: dict) -> bool:
    """A run counts toward min_replicates only when it is usable; it is
    refilled otherwise. A run still executing has no exit_reason yet."""
    return is_usable((metrics.get("run_status") or {}).get("exit_reason"))


def is_finished(metrics: dict) -> bool:
    """A run has ended once it carries an exit_reason. Before that its
    metrics.json is a stub: the run is still executing, or its batch was
    aborted."""
    return bool((metrics.get("run_status") or {}).get("exit_reason"))


def count_findings(findings_md: Path) -> int:
    if not findings_md.is_file():
        return 0
    return sum(1 for line in findings_md.read_text().splitlines()
               if FINDING_HEADER_RE.match(line))


def findings_timestamp(findings_md: Path) -> float | None:
    """When findings.md last changed: its last commit, or its mtime while it
    has uncommitted edits. None when there is no findings.md."""
    if not findings_md.is_file():
        return None
    cwd = findings_md.parent
    dirty = subprocess.run(
        ["git", "status", "--porcelain", "--", findings_md.name],
        cwd=cwd, capture_output=True, text=True, check=False).stdout.strip()
    if not dirty:
        ct = subprocess.run(
            ["git", "log", "-1", "--format=%ct", "--", findings_md.name],
            cwd=cwd, capture_output=True, text=True, check=False).stdout.strip()
        if ct:
            return float(ct)
    return findings_md.stat().st_mtime


def run_timestamp(run_id: str, metrics: dict) -> float | None:
    """When a run started, from `started_at`, which carries its UTC offset.

    The directory name carries none: container-named runs are in UTC, runs
    named by the batch coordinator in the host's local time. It serves only a
    run without a usable `started_at`, and is read as UTC."""
    try:
        started = datetime.fromisoformat(metrics.get("started_at") or "")
    except ValueError:
        started = None
    if started is not None and started.tzinfo is not None:
        return started.timestamp()
    m = _RUN_TS_RE.match(run_id)
    if not m:
        return None
    return (datetime.strptime(m.group(1), "%Y-%m-%d_%H-%M-%S")
            .replace(tzinfo=timezone.utc).timestamp())
