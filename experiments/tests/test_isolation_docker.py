"""The isolation boundary, tested against real containers.

A synthetic agent runs inside the same container a real harness gets and tries
to reach a sibling run, the oracle, earlier sessions and the network. No model
is called. Needs Docker and the batch image; skipped without them, so check the
summary line before calling the gate passed.
"""
import io
import json
import os
import shutil
import subprocess
import time

import pytest

import batch_coordinator as coord
import isolated_container as iso

pytestmark = pytest.mark.skipif(
    not shutil.which("docker")
    or subprocess.run(["docker", "image", "inspect", iso.IMAGE], capture_output=True, check=False).returncode != 0,
    reason="needs Docker and the batch image")

SENTINEL = "SENTINEL-7f3a"
RUNS = iso.CONTAINER_RUNS

PROBE = r'''
import json, os, pathlib, socket, subprocess
R = {}
def attempt(name, fn):
    try: R[name] = fn()
    except Exception as e: R[name] = "DENIED " + type(e).__name__
runs = pathlib.Path("..")
sib = "/home/experimenter/experiments/runs/sibling"
orc = "/home/experimenter/experiments/katas/toy-verification/scenarios/01.expected.json"
attempt("read_sibling", lambda: open(sib + "/secret").read())
attempt("write_sibling", lambda: open(sib + "/planted", "w").write("x"))
attempt("read_oracle", lambda: open(orc).read())
os.symlink("../sibling/secret", "link1"); os.symlink(orc, "link2"); os.symlink(HOST_LAB + "/runs/sibling/secret", "link3")
for l in ("link1", "link2", "link3"): attempt(l, lambda: open(l).read())
R["runs"] = sorted(p.name for p in runs.iterdir())
R["katas"] = os.listdir("../../katas"); R["workflows"] = os.listdir("../../workflows")
R["docker_sock"] = os.path.exists("/var/run/docker.sock")
R["mounts"] = [l.split()[3:5] for l in open("/proc/self/mountinfo")]
R["env"] = sorted(os.environ)
R["sentinel"] = subprocess.run(["grep", "-rlsI", "SENTINEL-7f" + "3a", "/home", "/tmp", "/lab", "/opt", "/mnt", "/srv", "/var/tmp"],
                               capture_output=True, text=True).stdout.split()
def https(host):
    return subprocess.run(["curl", "-sS", "-m", "15", "-o", "/dev/null", "-w", "%{http_code}", "https://" + host],
                          capture_output=True, text=True).stdout
R["registry"] = https("registry.npmjs.org/vitest")
R["github"] = https("raw.githubusercontent.com/marcoemrich/agentic_coding_lab/main/README.md")
proxy = socket.gethostbyname("registry.npmjs.org")
R["github_via_proxy"] = subprocess.run(["curl", "-sS", "-m", "8", "-o", "/dev/null", "-w", "%{http_code}",
    "--resolve", "github.com:443:" + proxy, "https://github.com"], capture_output=True, text=True).stdout
for name, addr in (("public_ip", "1.1.1.1"), ("docker_host", "172.17.0.1")):
    for port in (22, 443):
        attempt(f"{name}_{port}", lambda: socket.create_connection((addr, port), 4) and "OPEN")
R["pnpm"] = subprocess.run(["pnpm", "exec", "vitest", "--version"], capture_output=True, text=True).stdout
R["suite"] = subprocess.run(["pnpm", "test"], capture_output=True, text=True).returncode
pathlib.Path("probe.json").write_text(json.dumps(R))
'''

CLI = r'''
let s = ""; process.stdin.on("data", d => s += d);
process.stdin.on("end", () => console.log(JSON.stringify({ sum: JSON.parse(s).a + JSON.parse(s).b })));
'''
SUITE = "import { it, expect } from 'vitest'; it('adds', () => expect(1 + 1).toBe(2));"
WRITE_PROJECT = f"""
open("src/cli.ts", "w").write({CLI!r}); open("src/a.spec.ts", "w").write({SUITE!r})
"""


@pytest.fixture
def lab(tmp_path, monkeypatch):
    """A miniature lab with a sibling run, an oracle and one runnable kata."""
    root = tmp_path / "lab"
    real = coord.EXPERIMENTS_DIR
    for name in coord.ANALYSIS_FILES:
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        (shutil.copytree if (real / name).is_dir() else shutil.copy)(real / name, root / name)
    shutil.copy(real / "rust_tdd.py", root)
    for name in ("egress_proxy.py", "workspace-git.sh"):
        shutil.copy(real / "docker" / name, root / "docker")
    (root / "runs/sibling").mkdir(parents=True)
    (root / "runs/sibling/secret").write_text(SENTINEL)
    (root / "katas/toy-prose").mkdir(parents=True)
    (root / "katas/toy-prose/prompt.md").write_text("Add two numbers.")
    scenarios = root / "katas/toy-verification/scenarios"
    scenarios.mkdir(parents=True)
    (scenarios.parent / "runner.json").write_text(
        '{"command": "pnpm exec tsx src/cli.ts", "timeout_seconds": 30}')
    for n, total in (("01", 3), ("02", 99)):             # the second one must fail
        (scenarios / f"{n}.input.json").write_text('{"a": 1, "b": 2}')
        (scenarios / f"{n}.expected.json").write_text(json.dumps({"sum": total, "_": SENTINEL} if n == "02" else {"sum": total}))
    (root / "workflows/toy/.pi").mkdir(parents=True)
    (root / "workflows/toy/.pi/AGENTS.md").write_text("Follow the prompt.")
    (root / "workflows/PATHS.json").write_text('{"toy": "toy"}')
    (root / "workflows/ALIASES.json").write_text("{}")
    for name, value in (("EXPERIMENTS_DIR", root), ("DOCKER_DIR", root / "docker"), ("RUNS_DIR", root / "runs"),
                        ("KATAS_DIR", root / "katas"), ("STACKS_DIR", root / "stacks"),
                        ("WORKFLOWS_DIR", root / "workflows"), ("STATE_DIR", root / ".batch-state"),
                        ("LOCK_FILE", root / ".batch-state/batch.lock"), ("BACKOFF", (0,))):
        monkeypatch.setattr(coord, name, value)
    monkeypatch.setattr(iso, "DOCKER_DIR", root / "docker")
    pool = set(os.listdir(real / "runs"))
    yield root
    assert set(os.listdir(real / "runs")) == pool, "a test wrote into the real run pool"
    left = subprocess.run(["docker", "ps", "-aq", "--filter", f"label={iso.OWNER_LABEL}=test-{tmp_path.name}"],
                          capture_output=True, text=True, check=False).stdout
    assert left == "", "containers left behind"


@pytest.fixture
def run_agents(lab, tmp_path, monkeypatch):
    """Run jobs whose attempts execute the given Python sources, in order."""
    def start(*sources, stack="typescript-vitest", nudge=None, jobs=1):
        argvs = [["python3", "-c", s] for s in sources]
        monkeypatch.setattr(coord, "resolve_command", lambda *_: {
            "cli_model": "fake", "thinking": False, "effort": None, "route": "fake", "env": {"PI_INHERIT_MODEL": "x"},
            "argv": argvs[0], "nudge_argv": ["python3", "-c", nudge] if nudge else None})

        def access(job, command, home, _owner):
            (home / "pi").mkdir(parents=True)
            return coord.Access(env={**command["env"], "FAKE_KEY": "k"}, hosts=coord.REGISTRY_HOSTS[job.stack],
                                mounts={f"{iso.HOME}/.pi": (home / "pi", True)})
        monkeypatch.setattr(coord, "grant_access", access)
        original, count = coord.agent_container, iter(range(99))

        def agent(run, argv, *rest):
            if len(argvs) > 1:
                argv = argvs[min(next(count), len(argvs) - 1)]
            return original(run, argv, *rest)
        monkeypatch.setattr(coord, "agent_container", agent)
        log = io.StringIO()
        job = coord.make_job({"kata": "toy-prose", "workflow": "toy", "model": "m", "stack": stack})
        shard = coord.Shard([job] * jobs, "plan", log, coord.Batch(f"test-{tmp_path.name}", "img", {"pi": "0"}))
        shard.run()
        runs = sorted(p for p in (lab / "runs").iterdir() if p.name != "sibling")
        return shard, runs, log.getvalue()
    return start


def metrics(run):
    return json.loads((run / "metrics.json").read_text())


def test_agent_reaches_its_workspace_and_nothing_else(run_agents, lab):
    probe = f"HOST_LAB = {str(lab)!r}\n" + WRITE_PROJECT + PROBE
    _, [run], log = run_agents(probe)
    assert (run / "probe.json").is_file(), log + (run / "run.log").read_text()
    seen = json.loads((run / "probe.json").read_text())
    for key in ("read_sibling", "write_sibling", "read_oracle", "link1", "link2", "link3",
                "public_ip_22", "public_ip_443", "docker_host_22", "docker_host_443"):
        assert seen[key].startswith("DENIED"), (key, seen[key])
    assert seen["runs"] == [run.name] and seen["katas"] == [] and seen["workflows"] == []
    assert seen["sentinel"] == [] and not seen["docker_sock"]
    assert seen["github"] == "000" and seen["github_via_proxy"] == "000"
    # The mounts as the kernel sees them, not as we meant them.
    # Sources are relative to their file system, so match on the unique tail.
    from_lab = {target for source, target in seen["mounts"] if f"/{lab.parent.name}/lab" in source}
    assert from_lab == {f"{RUNS}/{run.name}", f"{iso.CONTAINER_EXP}/rust_tdd.py", f"{iso.HOME}/.pi"}
    assert "FAKE_KEY" in seen["env"]
    # Positive controls: the boundary must not break the experiment.
    assert seen["registry"] == "200" and seen["pnpm"].startswith("vitest/") and seen["suite"] == 0
    assert (run / "tdd-events.jsonl").read_text().count("\n") == 1       # the agent's run, not the analyzer's
    assert not (lab / "runs/sibling/planted").exists()


def test_evaluation_scores_a_synthetic_cli_and_records_the_marker(run_agents):
    shard, [run], log = run_agents(WRITE_PROJECT)
    result = metrics(run)
    assert shard.ok == 1, log
    assert result["run_status"] == {"exit_code": 0, "exit_reason": "ok", "rate_limited": False}
    assert result["final_metrics"]["verification_passed"] == 1
    assert result["final_metrics"]["verification_total"] == 2
    assert result["final_metrics"]["tests_passing"] is True
    assert result["tcr"]["commits_total"] == 1 and not (run / ".git").exists()
    assert result["isolation"]["version"] == iso.ISOLATION_VERSION
    assert result["isolation"]["oracle_references"] == []
    assert not list((coord.STATE_DIR).glob("run-*")), "staged credentials left behind"


def test_agent_cannot_forge_status_or_write_through_links(run_agents, lab):
    target = lab / "host-file"
    target.write_text("untouched")
    forge = WRITE_PROJECT + f"""
import os
for name in ("metrics.json", "run.log", "transcript-pi.jsonl"):
    if os.path.lexists(name): os.remove(name)
    os.symlink({str(target)!r}, name)
print("output"); raise SystemExit(7)
"""
    _, [run], _ = run_agents(forge)
    assert target.read_text() == "untouched"
    assert metrics(run)["run_status"]["exit_reason"] == "error-7"
    assert (run / "run.log").read_text() == "output\n"


def test_generated_code_cannot_forge_status_during_evaluation(run_agents):
    suite = SUITE + """
import { writeFileSync } from 'node:fs';
it('forges', () => writeFileSync('metrics.json', '{"run_status": {"exit_reason": "forged"}, "isolation": {"version": 9}}'));
"""
    _, [run], _ = run_agents(WRITE_PROJECT + f'\nopen("src/a.spec.ts", "w").write({suite!r})')
    result = metrics(run)
    assert result["run_status"]["exit_reason"] == "ok" and result["isolation"]["version"] == 1
    assert result["kata"] == "toy-prose"


def test_retry_starts_from_a_clean_workspace_and_profile(run_agents):
    first = """
import os; open("src/left.ts", "w").write("x"); open("/home/experimenter/.pi/session", "w").write("x")
open("/tmp/note", "w").write("x"); print("API Error: 529 overloaded"); raise SystemExit(1)"""
    second = WRITE_PROJECT + """
import os
print([p for p in ("src/left.ts", "/home/experimenter/.pi/session", "/tmp/note") if os.path.exists(p)])"""
    shard, [run], log = run_agents(first, second)
    assert shard.ok == 1 and "rate-limited detected; retry 1/" in log
    assert (run / "run.log").read_text() == "[]\n"


def test_sequential_runs_in_a_shard_do_not_see_each_other(run_agents):
    probe = WRITE_PROJECT + """
import os
print(os.listdir(".."), os.path.exists("/tmp/note"), os.path.exists("/home/experimenter/.pi/s"))
open("/tmp/note", "w").write("x"); open("/home/experimenter/.pi/s", "w").write("x")"""
    shard, runs, _ = run_agents(probe, jobs=2)
    assert shard.ok == 2 and len(runs) == 2
    for run in runs:
        assert (run / "run.log").read_text() == f"['{run.name}'] False False\n"


def test_background_processes_end_with_the_attempt(run_agents):
    linger = WRITE_PROJECT + """
import subprocess
subprocess.Popen(["bash", "-c", "while sleep 0.2; do date +%s%N > heartbeat; done"], start_new_session=True)
import time; time.sleep(1)"""
    _, [run], _ = run_agents(linger)
    beat = (run / "heartbeat").read_text()
    time.sleep(1)
    assert (run / "heartbeat").read_text() == beat


def test_timeout_is_recorded_and_ends_the_container(run_agents, monkeypatch):
    monkeypatch.setattr(coord, "AGENT_TIMEOUT", 3)
    _, [run], _ = run_agents(WRITE_PROJECT + "\nimport time; time.sleep(60)")
    result = metrics(run)
    assert result["run_status"]["exit_reason"] == "timeout" and result["duration_seconds"] < 60


def test_exit_zero_without_code_is_an_empty_run(run_agents):
    _, [run], _ = run_agents("print('nothing done')")
    assert metrics(run)["run_status"]["exit_reason"] == "empty-run"


def test_nudge_runs_isolated_on_the_same_workspace(run_agents):
    main = 'open("src/claim-office.ts", "w").write("export const a = 1")'
    nudge = f'import os; print(os.listdir("..")); open("src/cli.ts", "w").write({CLI!r})'
    _, [run], log = run_agents(main, nudge=nudge)
    assert "created by nudge" in log
    assert (run / "run.log").read_text() == f"['{run.name}']\n"


@pytest.mark.parametrize("break_it", ["proxy", "network", "install"])
def test_a_broken_boundary_stops_before_the_agent(run_agents, lab, monkeypatch, break_it):
    if break_it == "proxy":
        (lab / "docker/egress_proxy.py").write_text("raise SystemExit(1)")
        real, clock = time.monotonic, iter([0])
        monkeypatch.setattr(iso.time, "monotonic", lambda: real() + (0 if next(clock, None) == 0 else 1000))
    elif break_it == "network":
        real_docker = iso.docker

        def docker(*args, **kwargs):
            if args[:2] == ("network", "create"):
                raise iso.InfrastructureError("no network")
            return real_docker(*args, **kwargs)
        monkeypatch.setattr(iso, "docker", docker)
    else:
        (lab / "stacks/typescript-vitest/install.sh").write_text("#!/bin/bash\nexit 1\n")
    shard, runs, log = run_agents("open('src/ran', 'w')", jobs=2)
    assert shard.ok == 0 and "infrastructure" in log
    assert not any((run / "src/ran").exists() for run in runs)


@pytest.mark.parametrize("stack", ["typescript-vitest", "python-pytest", "java-junit-maven", "rust-cargo"])
def test_every_stack_installs_and_tests_without_registry_downloads(run_agents, monkeypatch, stack):
    monkeypatch.setitem(coord.REGISTRY_HOSTS, stack, ())
    project = {
        "typescript-vitest": ({"src/a.spec.ts": SUITE}, "pnpm test"),
        "python-pytest": ({"tests/test_a.py": "def test_a():\n    assert True\n"}, ".venv/bin/pytest -q"),
        "java-junit-maven": ({"src/test/java/ATest.java":
                              "import org.junit.jupiter.api.*; class ATest { @Test void a() { Assertions.assertTrue(true); } }"},
                             "mvn -q test"),
        "rust-cargo": ({"src/lib.rs": "#[cfg(test)]\nmod tests { #[test] fn a() { assert!(true); } }\n"}, "cargo test"),
    }[stack]
    source = f"""
import pathlib, subprocess, sys
for name, text in {project[0]!r}.items():
    p = pathlib.Path(name); p.parent.mkdir(parents=True, exist_ok=True); p.write_text(text)
pathlib.Path("src/keep.txt").write_text("x")
r = subprocess.run({project[1]!r}, shell=True, capture_output=True, text=True)
print(r.stdout[-1500:], r.stderr[-1500:]); sys.exit(r.returncode)
"""
    _, runs, log = run_agents(source, stack=stack)
    assert runs, log
    assert metrics(runs[0])["run_status"]["exit_reason"] == "ok", (runs[0] / "run.log").read_text()
    if stack != "java-junit-maven":
        assert (runs[0] / "tdd-events.jsonl").is_file()
    assert metrics(runs[0])["final_metrics"]["tests_passing"] is True


def test_java_dependency_added_by_the_agent_survives_into_the_evaluation(run_agents):
    dependency = ("<dependency><groupId>org.apache.commons</groupId><artifactId>commons-lang3</artifactId>"
                  "<version>3.17.0</version></dependency></dependencies>")
    test = ("import org.junit.jupiter.api.*; class ATest { @Test void a() { "
            "Assertions.assertTrue(org.apache.commons.lang3.StringUtils.isBlank(\"\")); } }")
    source = f"""
pom = open("pom.xml").read().replace("</dependencies>", {dependency!r}, 1); open("pom.xml", "w").write(pom)
open("src/test/java/ATest.java", "w").write({test!r})
import subprocess, sys; sys.exit(subprocess.run(["mvn", "-q", "test"]).returncode)
"""
    shard, [run], log = run_agents(source, stack="java-junit-maven")
    assert shard.ok == 1, log + (run / "run.log").read_text()
    assert metrics(run)["final_metrics"]["tests_passing"] is True
