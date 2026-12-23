"""Shared test helpers for the scripts in experiments/.

Most scripts there are named with hyphens (aggregate-by-query.py), so a test
cannot import them by module name. load_script() loads one by file name the way
the scripts already load each other, without renaming anything.
"""
from __future__ import annotations

import importlib.util
import os
import sys
from pathlib import Path

EXPERIMENTS_DIR = Path(__file__).resolve().parent.parent

# Scripts import their stdlib-named neighbours (rq_facts, workflow_paths) by
# module name, relative to their own directory.
sys.path.insert(0, str(EXPERIMENTS_DIR))


def _keep_tmp_path_off_tmpfs() -> None:
    """Put pytest's tmp_path on the main disk unless the caller chose a place.

    A full run writes about 1.5 GB, and /tmp can be a small tmpfs with a quota: two
    runs filled it and an isolation test failed with "Disk quota exceeded".
    The directory lies outside the repo so that no tool started in a tmp_path
    finds the lab's pyproject.toml or git repository in a parent directory.
    """
    if "PYTEST_DEBUG_TEMPROOT" in os.environ:
        return
    cache = Path(os.environ.get("XDG_CACHE_HOME") or Path.home() / ".cache")
    root = cache / "agentic-coding-lab-tests"
    root.mkdir(parents=True, exist_ok=True)
    os.environ["PYTEST_DEBUG_TEMPROOT"] = str(root)


_keep_tmp_path_off_tmpfs()


def load_script(name: str):
    """Load experiments/<name>.py as a module, e.g. load_script("aggregate-by-query")."""
    path = EXPERIMENTS_DIR / f"{name}.py"
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module
