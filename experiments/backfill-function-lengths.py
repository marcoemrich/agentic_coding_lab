#!/usr/bin/env python3
"""Re-measure the function lengths of TypeScript runs without re-analyzing them.

analyze-run.sh counts function lengths with ESLint since 2026-12-24; older runs
carry values of the former brace counter, which ended a function at a named
inner function and missed class methods. Most of those runs have lost their
node_modules, so a full re-analysis cannot measure them. The lengths need only
a parser: this script takes the ESLint config from analyze-run.sh, runs it once
over the sources of all runs, and rewrites the length fields and nothing else.

    backfill-function-lengths.py --check    re-measure runs that already carry
                                            ESLint values and compare
    backfill-function-lengths.py            rewrite the runs that do not

A run without functions or with a file ESLint cannot parse is left as it is and
named. Refuses while a batch runs. Afterwards aggregate the affected RQs.
"""
from __future__ import annotations

import argparse
import fcntl
import json
import re
import shutil
import statistics
import subprocess
import sys
import tempfile
from decimal import ROUND_HALF_EVEN, Decimal
from pathlib import Path

EXPERIMENTS = Path(__file__).resolve().parent
RUNS = EXPERIMENTS / "runs"
LOCK_FILE = EXPERIMENTS / ".batch-state" / "batch.lock"
REPORT_ROWS = {"Functions": "functions", "Longest Function": "longest_function",
               "Avg LOC/Function": "avg_loc_per_function",
               "Median LOC/Function": "median_loc_per_function"}


def eslint_config() -> str:
    script = (EXPERIMENTS / "analyze-run.sh").read_text()
    return re.search(r'cat > "\$config" <<\'EOF\'\n(import tseslint.*?)^EOF$', script, re.M | re.S).group(1)


def installed_modules() -> Path:
    for modules in sorted(RUNS.glob("*/node_modules"), reverse=True):
        if (modules / ".bin/eslint").exists() and (modules / "typescript-eslint").exists():
            return modules.resolve()
    sys.exit("no run with an installed ESLint on this host")


def impl_files(run_dir: Path) -> list[Path]:
    return [p for p in sorted((run_dir / "src").rglob("*.ts"))
            if p.is_file() and not p.is_symlink() and not p.name.endswith(".spec.ts")]


def measure(runs: list[Path]) -> tuple[dict[str, list[int]], set[str]]:
    """Function lengths per run name, and the runs with an unparsable file."""
    with tempfile.TemporaryDirectory() as tmp:
        stage = Path(tmp)
        (stage / "node_modules").symlink_to(installed_modules())
        (stage / "lengths.mjs").write_text(eslint_config())
        for run_dir in runs:
            for source in impl_files(run_dir):
                target = stage / "all" / run_dir.name / source.relative_to(run_dir)
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, target)
        done = subprocess.run(
            ["node_modules/.bin/eslint", "--no-ignore", "--config", "lengths.mjs",
             "--format", "json", "all"],
            cwd=stage, capture_output=True, text=True, check=False)
        if not done.stdout:
            sys.exit(f"ESLint failed:\n{done.stderr}")
        lengths: dict[str, list[int]] = {}
        broken: set[str] = set()
        for file in json.loads(done.stdout):
            name = Path(file["filePath"]).relative_to((stage / "all").resolve()).parts[0]
            for message in file["messages"]:
                if message.get("ruleId") == "lab/function-length":
                    lengths.setdefault(name, []).append(int(message["message"].removeprefix("length ")))
                elif message.get("fatal"):
                    broken.add(name)
        return lengths, broken


def fields(lengths: list[int]) -> dict:
    def two_places(value: float) -> float:
        return float(Decimal(value).quantize(Decimal("0.01"), ROUND_HALF_EVEN))
    return {"functions": len(lengths), "longest_function": max(lengths),
            "avg_loc_per_function": two_places(sum(lengths) / len(lengths)),
            "median_loc_per_function": two_places(statistics.median(lengths))}


JQ_UPDATE = """
.clean_code += $new | .clean_code.length_source = "eslint"
| .unit_quality = (.unit_quality // {}) + {units: $new.functions, size_max: $new.longest_function,
    size_avg: $new.avg_loc_per_function, size_median: $new.median_loc_per_function}
"""


def write(run_dir: Path, new: dict) -> None:
    metrics = run_dir / "metrics.json"
    updated = subprocess.run(["jq", "--argjson", "new", json.dumps(new), JQ_UPDATE, str(metrics)],
                             capture_output=True, text=True, check=True).stdout
    metrics.write_text(updated)
    report = run_dir / "analysis-report.md"
    if report.is_file():
        text = report.read_text()
        for row, field in REPORT_ROWS.items():
            value = new[field] if isinstance(new[field], int) else f"{new[field]:.2f}"
            unit = " lines" if row == "Longest Function" else ""
            text = re.sub(rf"^\| {row} \| .*\|$", f"| {row} | {value}{unit} |", text, count=1, flags=re.M)
        report.write_text(text)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true")
    check = parser.parse_args().check

    LOCK_FILE.parent.mkdir(exist_ok=True)
    with LOCK_FILE.open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            sys.exit("a batch is running")
        old = {}
        for path in sorted(RUNS.glob("*/metrics.json")):
            metrics = json.loads(path.read_text())
            clean = metrics.get("clean_code")
            if (metrics.get("stack") or "typescript-vitest") != "typescript-vitest" or not clean:
                continue
            if (clean.get("length_source") == "eslint") == check:
                old[path.parent.name] = clean
        lengths, broken = measure([RUNS / name for name in old])
        changed = 0
        for name, clean in old.items():
            if name in broken or name not in lengths:
                print(f"  left as is ({'unparsable' if name in broken else 'no functions'}): {name}")
                continue
            new = fields(lengths[name])
            differs = any(clean.get(k) != v for k, v in new.items())
            changed += differs
            if check and differs:
                print(f"  {name}: {({k: clean.get(k) for k in new})} != {new}")
            if not check:
                write(RUNS / name, new)
        print(f"{len(old)} runs, {changed} with different lengths")
    return 1 if check and changed else 0


if __name__ == "__main__":
    sys.exit(main())
