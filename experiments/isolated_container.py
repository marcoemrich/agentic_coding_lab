"""Disposable containers for one run: mounts, network, teardown.

The boundary every phase of a run goes through (prepare, agent, nudge, export,
analysis, mutation). A container sees its own workspace read-write, the files
named by the caller read-only, and nothing else of the lab: no sibling run, no
kata directory, no plan, no Docker socket, no checkout.

Two network modes:
  hosts=()        no network at all
  hosts=(...)     a private internal network whose only exit is a proxy that
                  passes TLS connections to exactly these host names
                  (docker/egress_proxy.py)

Everything raises InfrastructureError when a part of the boundary cannot be
set up. There is deliberately no fallback to a less isolated way of running.
"""
from __future__ import annotations

import contextlib
import os
import subprocess
import time
import uuid
from dataclasses import dataclass, field
from pathlib import Path

EXPERIMENTS_DIR = Path(__file__).resolve().parent
DOCKER_DIR = EXPERIMENTS_DIR / "docker"
IMAGE = os.environ.get("BATCH_IMAGE", "docker-batch:latest")
HOME = "/home/experimenter"
CONTAINER_EXP = f"{HOME}/experiments"
CONTAINER_RUNS = f"{CONTAINER_EXP}/runs"

# Raised whenever the boundary changes in a way that matters for comparing runs.
ISOLATION_VERSION = 1

# aggregate-by-query.py reads this label next to the compose service label, so
# a worker blocks an aggregation the way the old batch container did.
SERVICE_LABEL = "lab.service"
OWNER_LABEL = "lab.owner"

DOCKER_TIMEOUT = 120
DOCKER_FAILED = 125       # `docker run` itself failed, the command never started


class InfrastructureError(RuntimeError):
    """The isolated environment could not be provided. Never a run result."""


@dataclass
class Container:
    """What one container gets. `mounts` maps container path -> (host path, writable)."""
    argv: list[str]
    run_dir: Path
    mounts: dict[str, tuple[Path, bool]] = field(default_factory=dict)
    env: dict[str, str] = field(default_factory=dict)
    hosts: tuple[str, ...] = ()
    name: str = "lab-worker"
    labels: dict[str, str] = field(default_factory=dict)
    interactive: bool = False


def container_run_dir(run_dir: Path) -> str:
    """Same path as before isolation: .venv and reports carry it verbatim."""
    return f"{CONTAINER_RUNS}/{run_dir.name}"


def docker(*args: str, timeout: int = DOCKER_TIMEOUT) -> str:
    try:
        proc = subprocess.run(["docker", *args], capture_output=True, text=True,
                              timeout=timeout, check=False)
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise InfrastructureError(f"docker {args[0]}: {exc}") from exc
    if proc.returncode != 0:
        raise InfrastructureError(f"docker {' '.join(args[:2])}: {proc.stderr.strip()}")
    return proc.stdout.strip()


def image_id() -> str:
    return docker("image", "inspect", IMAGE, "--format", "{{.Id}}")


def docker_args(spec: Container, name: str, owner: str, network_args: list[str]) -> list[str]:
    """The full `docker run` argument list, without secret values."""
    inside = container_run_dir(spec.run_dir)
    args = ["run", "--rm", "--init", "--name", name, "--log-driver", "none",
            "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
            "--cpus", "2", "--memory", "4g", "--pids-limit", "4096",
            "--label", f"{OWNER_LABEL}={owner}",
            *network_args, "--workdir", inside]
    for key, value in spec.labels.items():
        args += ["--label", f"{key}={value}"]
    if spec.interactive:
        args.append("-it")
    mounts = {inside: (spec.run_dir, True), **spec.mounts}
    for target, (source, writable) in mounts.items():
        real = source.resolve(strict=True)
        args += ["--mount", f"type=bind,source={real},target={target}"
                 + ("" if writable else ",readonly")]
    # `-e NAME` takes the value from docker's own environment, which keeps
    # secrets out of the process list.
    for key in spec.env:
        args += ["-e", key]
    return [*args, IMAGE, *spec.argv]


@contextlib.contextmanager
def egress(hosts: tuple[str, ...], owner: str):
    """Yield docker network arguments; tear network and proxy down afterwards."""
    if not hosts:
        yield ["--network", "none"]
        return
    ident = uuid.uuid4().hex[:12]
    network, proxy = f"lab-net-{ident}", f"lab-proxy-{ident}"
    label = ["--label", f"{OWNER_LABEL}={owner}"]
    try:
        # gateway_mode isolated: without it even an internal network reaches
        # services on the host through the bridge address.
        docker("network", "create", "--internal", *label,
               "-o", "com.docker.network.bridge.gateway_mode_ipv4=isolated", network)
        docker("run", "-d", "--name", proxy, *label, "--network", "bridge",
               "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
               "--memory", "256m", "--log-opt", "max-size=5m",
               "--mount", f"type=bind,source={DOCKER_DIR / 'egress_proxy.py'},"
                          "target=/egress_proxy.py,readonly",
               IMAGE, "python3", "/egress_proxy.py", *hosts)
        docker("network", "connect", network, proxy)
        address = docker("inspect", proxy, "--format",
                         f'{{{{(index .NetworkSettings.Networks "{network}").IPAddress}}}}')
        if not address:
            raise InfrastructureError("proxy has no address on the worker network")
        deadline = time.monotonic() + 20
        while "ready" not in docker("logs", proxy):
            if time.monotonic() > deadline:
                raise InfrastructureError("egress proxy did not start")
            time.sleep(0.1)
        yield ["--network", network,
               *[a for h in hosts for a in ("--add-host", f"{h}:{address}")]]
    finally:
        for command in (["rm", "-f", proxy], ["network", "rm", network]):
            with contextlib.suppress(InfrastructureError):
                docker(*command)


def run(spec: Container, owner: str, output: Path | None = None,
        deadline: int | None = None) -> int:
    """Run one container to its end and return its exit code.

    `output` receives stdout and stderr; it must lie outside the workspace so
    the agent cannot touch the log its status is read from. When this returns,
    the container and every process in it are gone. `deadline` is the outer
    guard for a container whose own `timeout` did not end it.
    """
    name = f"{spec.name}-{uuid.uuid4().hex[:8]}"
    with egress(spec.hosts, owner) as network_args:
        args = docker_args(spec, name, owner, network_args)
        sink = output.open("wb") if output else None
        proc = None
        try:
            streams = {} if spec.interactive else {
                "stdin": subprocess.DEVNULL, "stdout": sink or subprocess.DEVNULL,
                "stderr": subprocess.STDOUT}
            proc = subprocess.Popen(["docker", *args], env={**os.environ, **spec.env}, **streams)
            code = proc.wait(timeout=deadline)
        except subprocess.TimeoutExpired:
            code = 137
        except OSError as exc:
            raise InfrastructureError(f"docker run: {exc}") from exc
        finally:
            # A no-op after a normal exit (--rm). On a timeout or an exception
            # this is what ends the container.
            with contextlib.suppress(InfrastructureError):
                docker("rm", "-f", name)
            if proc is not None and proc.poll() is None:
                proc.kill()
                proc.wait()
            if sink:
                sink.close()
    if code == DOCKER_FAILED:
        detail = output.read_bytes()[-400:].decode("utf-8", "replace") if output else ""
        raise InfrastructureError(f"docker could not start {name}: {detail}")
    return code


def remove_leftovers(owner: str) -> None:
    """Remove every container and network this owner created."""
    selector = ["--filter", f"label={OWNER_LABEL}={owner}", "-q"]
    with contextlib.suppress(InfrastructureError):
        if ids := docker("ps", "-a", *selector).split():
            docker("rm", "-f", *ids)
        if ids := docker("network", "ls", *selector).split():
            docker("network", "rm", *ids)
