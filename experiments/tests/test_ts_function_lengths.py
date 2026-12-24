"""ts_function_lengths() in analyze-run.sh: which TypeScript functions count, and how long they are."""

import re
import subprocess
from pathlib import Path

import pytest

EXPERIMENTS = Path(__file__).resolve().parent.parent

SOURCE = """\
export function outer(xs: number[]): number[] {
  const inner = (x: number): number => {
    return x + 1;
  };
  return xs.map((x) => {
    return inner(x);
  });
}
export class Policy {
  constructor(private readonly cap: number) {}
  remaining(): number {
    return this.cap;
  }
}
"""


def lengths(run_dir: Path) -> list[int]:
    script = (EXPERIMENTS / "analyze-run.sh").read_text()
    function = re.search(r"^ts_function_lengths\(\) \{.*?^\}$", script, re.M | re.S).group()
    out = subprocess.run(
        ["bash", "-c", f'{function}\nts_function_lengths "$1" "$1/src/a.ts"', "_", str(run_dir)],
        capture_output=True, text=True, check=True,
    ).stdout
    return sorted(map(int, out.split()), reverse=True)


@pytest.fixture
def run_dir(tmp_path):
    (tmp_path / "src").mkdir()
    (tmp_path / "src" / "a.ts").write_text(SOURCE)
    return tmp_path


def test_inner_functions_do_not_cut_the_outer_one_short_and_methods_count(run_dir):
    installed = next((d for d in sorted((EXPERIMENTS / "runs").glob("*/node_modules"), reverse=True)
                      if (d / ".bin" / "eslint").exists() and (d / "typescript-eslint").exists()), None)
    if installed is None:
        pytest.skip("no run with an installed ESLint on this host")
    (run_dir / "node_modules").symlink_to(installed.resolve())

    # outer, inner, remaining, constructor; the map callback belongs to outer
    assert lengths(run_dir) == [8, 3, 3, 1]
    assert not (run_dir / ".eslint.lengths.mjs").exists()


def test_a_run_without_eslint_reports_nothing(run_dir):
    assert lengths(run_dir) == []
