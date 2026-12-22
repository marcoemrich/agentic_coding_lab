# TDD Experiment Docker Image
# Provides isolated, reproducible environment for TDD workflow experiments

# git-gamble's published Linux artifact currently carries a Nix-store dynamic
# loader path, so build the pinned upstream release in a reproducible stage.
FROM rust:1.90-bookworm AS git-gamble-builder
RUN git clone --quiet --depth 1 --branch v2.14.6 \
      https://gitlab.com/pinage404/git-gamble.git /src/git-gamble \
    && cd /src/git-gamble \
    && test "$(git rev-parse HEAD)" = "648266b4cf89e586cdb6e8c6f7f99c9577bb5482" \
    && cargo build --locked --release --bin git-gamble

# Rust toolchain and analysis tools for the rust-cargo stack. Built here and
# copied into the final image, so the final stage needs no network for them.
# Pins: toolchain 1.98.1 (the image tag tracks patch releases, so the exact
# version is asserted), cargo-mutants (Mutation Score), cargo-llvm-cov
# (coverage, needs llvm-tools-preview), rust-code-analysis-cli (cognitive and
# McCabe per function; last released 2023, verified to parse 2024-edition code).
# The registry is warmed from rust.cache/, a mirror of the stack's
# Cargo.toml/Cargo.lock, so runs resolve every pinned crate offline.
FROM rust:1.98-bookworm AS rust-tools
RUN test "$(rustc --version | cut -d' ' -f2)" = "1.98.1" \
    && rustup component add clippy llvm-tools-preview \
    && cargo install --locked cargo-mutants@27.1.0 \
    && cargo install --locked cargo-llvm-cov@0.9.1 \
    && cargo install --locked rust-code-analysis-cli@0.0.25 \
    && rm -rf /usr/local/cargo/registry/src /usr/local/cargo/registry/cache
COPY rust.cache/ /tmp/rust-cache/
RUN cd /tmp/rust-cache && cargo fetch --locked && rm -rf /tmp/rust-cache

FROM node:22-slim
COPY --from=git-gamble-builder /src/git-gamble/target/release/git-gamble /usr/local/bin/git-gamble

# Install system dependencies
# ca-certificates: required for curl HTTPS verification (node:22-slim ships
# without it). The cursor-agent installer fetches over HTTPS via curl and
# fails with "curl: (77) error setting certificate file" without this.
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    curl \
    ca-certificates \
    jq \
    bash \
    python3 \
    # PyYAML: compute-mutation-score.py reaches parse_frontmatter() in
    # aggregate-by-query.py, and Rust is the one stack whose toolchain lives
    # only in here, so that script has to be runnable in the container. pandas
    # is deliberately NOT added -- it is imported lazily and only the host
    # writes the pivot tables.
    python3-yaml \
    gawk \
    openjdk-17-jdk-headless \
    maven \
    gcc \
    libc6-dev \
    && rm -rf /var/lib/apt/lists/*

# Install pnpm
RUN npm install -g pnpm@9.15.9

# Install uv — the package manager for the python-pytest stack. Pinned for the
# same reason pnpm is: a resolver change moves dependency versions, and a
# mutation, complexity or smell score is only comparable across runs when the
# tools producing it are identical.
#
# `uv venv` bootstraps its own virtualenv, so the distribution's python3-venv
# package (which node:22-slim does not carry and which would pin us to the
# distro interpreter) is deliberately NOT installed.
ENV UV_VERSION=0.12.17
RUN curl -LsSf "https://astral.sh/uv/${UV_VERSION}/install.sh" | \
    env UV_INSTALL_DIR=/usr/local/bin INSTALLER_NO_MODIFY_PATH=1 sh \
    && uv --version
ENV UV_CACHE_DIR=/home/experimenter/.cache/uv

# Rust (rust-cargo stack). gcc/libc6-dev above are the linker rustc needs.
# The real cargo stays in /usr/local/cargo/bin, which is appended to PATH; the
# shim at /usr/local/bin/cargo comes first and records `cargo test` invocations
# as TDD events (experiments/rust_tdd.py). CARGO_HOME is chowned to the
# experimenter below because cargo takes a lock in the registry on every build.
COPY --from=rust-tools /usr/local/rustup /usr/local/rustup
COPY --from=rust-tools /usr/local/cargo /usr/local/cargo
ENV RUSTUP_HOME=/usr/local/rustup \
    CARGO_HOME=/usr/local/cargo \
    PATH="$PATH:/usr/local/cargo/bin"
COPY cargo-shim.sh /usr/local/bin/cargo

# Install Claude Code CLI
# 2.1.107: verified end-to-end, but sends thinking.type.enabled which
#   Vertex-AI Opus 4.7 rejects (needs thinking.type.adaptive).
# 2.1.146: upgrade candidate to fix Opus 4.7 Vertex thinking support.
# 2.1.156: required for Opus 4.8 (absent in 2.1.107/2.1.146); verified
#   end-to-end on 2026-05-29 via RQ-model-novel (opus-4-8 native × v4,
#   5/5 runs OK, verification_pct 0.80–1.00).
# 2.1.170: required for Fable 5 (absent in 2.1.156); verified end-to-end on
#   2026-06-09 via fable5-smoke (opus-4-8-no-thinking marker regression OK:
#   cycle 8 / refactor 8 / pred 16-16; fable-5-no-thinking native-OAuth route
#   OK: cycle 9 / refactor 4 / pred 18-18, tests 9-9, verification_pct 1.00).
# 2.1.267: required for Fable 5.1 — 2.1.170 gets a hard 400 from the API
#   ("does not support this model; version 2.1.251 or newer is required"),
#   the model itself is reachable on the Max subscription. Bumped for
#   RQ-fable-vs-opus5; see that RQ for the regression evidence.
# 2.1.280: required for Opus 5.5 — 2.1.267 gets the same hard 400 one
#   generation on ("does not support this model; version 2.1.280 or newer is
#   required"), smoke died after 2s. 2.1.267 also does not carry the model in
#   its catalog, which silently caps auto-compact at 200k on a 1M-context
#   model. Bumped for RQ-opus55-current-workflow; see that RQ for the gate
#   evidence and the regression runs.
# 2.1.311: required for Fable 5.2 — 2.1.280 gets the same hard 400 one
#   generation on ("does not support this model; version 2.1.290 or newer is
#   required"), measured 2026-11-12. 2.1.290 is the stated minimum; the pin
#   takes npm's `stable` tag instead. Neither version carries claude-fable-5-2
#   in its catalog, so MODEL_CONFIGS pins the `[1m]` id (see run-batch.sh).
#   Bumped for RQ-current-models-ptdd; see that RQ for the gate evidence.
# 2.1.355: required for Opus 5.6 and Sonnet 5.6 — 2.1.311 does not carry either
#   in its catalog and the API refuses them one generation on, the pattern every
#   bump above follows ("Update to 2.1.354+ to use Opus 5.6", measured
#   2026-12-22). This is the first bump that cannot take npm's `stable` tag:
#   stable was 2.1.352 on that date, below the stated 2.1.354 minimum, and its
#   binary carries claude-opus-5-5 but no claude-opus-5-6. The pin is therefore
#   npm's `latest`. Both models ARE in 2.1.355's catalog (opus_5_6_prompt_bundle,
#   display "Claude Opus 5.6"), so MODEL_CONFIGS uses the bare id as for
#   opus-5-5 — no `[1m]` workaround as for fable-5-2/sonnet-5-5.
# Known bad: 2.1.37 (hangs on .claude/agents/), 2.1.126 (needs ~/.claude.json).
RUN npm install -g @anthropic-ai/claude-code@2.1.355

# Install OpenCode CLI (second harness).
# 1.15.10: verified end-to-end on 2026-05-25 with v1-oneshot-oc +
#   claim-office-prose + opus-4-7-portkey (via Portkey-Vertex routing).
# Bump policy: same as Claude Code — re-run skeleton plan after any
# version bump before launching multi-cell batches.
RUN npm install -g opencode-ai@1.15.10

# Install pi CLI (third harness).
# 0.81.1: bumped 2026-07-24. Extension-loader API (discoverAndLoadExtensions,
#   project-local cwd/.pi/extensions/ discovery, isExtensionFile .ts/.js) is
#   unchanged from 0.75→0.81; the vendored subagent extension is byte-identical
#   to the upstream 0.81.1 example. Portkey-Vertex-EU / Opus 4.7 via
#   api:"openai-completions" + x-portkey-api-key header (`anthropic-messages`
#   404s on /v1/messages — must stay openai-completions).
#   The subagent extension is now workflow-local
#   (workflows/v6.2-with-why-cleaned-pi/.pi/extensions/subagent/), not global.
#   BREAKING vs 0.75: pi's config-value resolver now requires a "$" prefix for
#   env-var header refs — models.json must use "$PORTKEY_API_KEY", not the bare
#   name (a bare name is sent literally → Portkey 401 Invalid API Key).
# Bump policy: same as the others — verify v1-oneshot-pi (and the v6.2-pi
# refactor-subagent smoke) before launching multi-cell batches.
RUN npm install -g --ignore-scripts @earendil-works/pi-coding-agent@0.81.1

# Stryker (mutation testing): NOT installed globally. Stryker's TS-config
# preprocessor resolves `typescript` from where stryker itself is loaded,
# so a global install + per-run typescript devDep produces ERR_MODULE_NOT_FOUND.
# Instead, compute-mutation-score.py adds Stryker as a per-run devDep on
# demand. The pinned versions are pre-cached via package.cache.json into
# the shared pnpm store, so the install is offline-cache-hit and cheap.

# Reuse existing node user (UID 1000) - rename and adjust if needed
# This avoids conflicts with node:22-slim's built-in user
RUN usermod -l experimenter -d /home/experimenter -m node \
    && groupmod -n experimenter node

# Create directory structure (incl. the pnpm store path, so the named
# volume mount inherits experimenter ownership instead of root)
RUN mkdir -p \
    /home/experimenter/experiments/katas \
    /home/experimenter/experiments/workflows \
    /home/experimenter/experiments/runs \
    /home/experimenter/.claude \
    /home/experimenter/.anthropic \
    /home/experimenter/.local/share/pnpm/store \
    /home/experimenter/.m2/repository \
    /home/experimenter/.cache/uv \
    && chown -R experimenter:experimenter /home/experimenter \
    && chown -R experimenter:experimenter /usr/local/cargo

# The plugin package OpenCode otherwise installs from inside the agent process;
# opencode-run.sh copies it into the workspace. Same version as the CLI above.
RUN mkdir -p /home/experimenter/.local/share/opencode /home/experimenter/.config/opencode \
    && cd /home/experimenter/.config/opencode \
    && npm install --no-audit --no-fund @opencode-ai/plugin@1.15.10 \
    && chown -R experimenter:experimenter /home/experimenter/.local /home/experimenter/.config

# Provision an empty Claude config file. The CLI 2.1.107 logs a noisy
# "Claude configuration file not found at: /home/experimenter/.claude.json"
# warning multiple times per run if this is missing (once per subagent
# spawn, so v4-exact-subagents floods the log). It otherwise functions
# fine, but the warning crowds out the real output. An empty JSON is
# sufficient — the CLI fills in its own fields on first use.
RUN echo '{}' > /home/experimenter/.claude.json \
    && chown experimenter:experimenter /home/experimenter/.claude.json

# Switch to non-root user
USER experimenter
WORKDIR /home/experimenter

# Set environment variables
# Coding experiments need devDependencies, including after agent-driven pnpm add.
ENV NODE_ENV=development
ENV PNPM_HOME=/home/experimenter/.local/share/pnpm
ENV PATH="$PNPM_HOME:/home/experimenter/.local/bin:$PATH"

# Install cursor-agent CLI (fourth harness). NOT an npm package — it is a
# standalone binary. The official installer (curl https://cursor.com/install)
# hard-codes a single release and offers no --version flag, so for a
# reproducible pin we fetch the versioned package tarball directly (the exact
# artifact the installer would download) and lay it out the same way:
#   ~/.local/share/cursor-agent/versions/<VER>/ + symlink in ~/.local/bin.
#   Pin: 2026.07.23-e383d2b. Verified against smoke run 2026-07-26 — headless
#   -p --force --output-format stream-json, models claude-opus-4-8-medium /
#   composer-2.5 / cursor-grok-4.5-medium.
# Bump policy: same as the other harnesses — verify a single cursor run
# (v6.2.1-phase-continuation-cursor smoke) before launching multi-cell batches.
ENV CURSOR_AGENT_VERSION=2026.07.23-e383d2b
RUN set -eux; \
    arch="$(uname -m)"; \
    case "$arch" in x86_64|amd64) arch=x64;; arm64|aarch64) arch=arm64;; \
        *) echo "unsupported arch: $arch" >&2; exit 1;; esac; \
    dest="$HOME/.local/share/cursor-agent/versions/$CURSOR_AGENT_VERSION"; \
    mkdir -p "$dest" "$HOME/.local/bin"; \
    curl -fSL "https://downloads.cursor.com/lab/$CURSOR_AGENT_VERSION/linux/$arch/agent-cli-package.tar.gz" \
        | tar --strip-components=1 -xz -C "$dest"; \
    ln -sf "$dest/cursor-agent" "$HOME/.local/bin/cursor-agent"; \
    cursor-agent --version

# Pre-cache common dependencies into the default pnpm store
# (/home/experimenter/.local/share/pnpm/store). Runs are prepared without a
# network, so the caches baked in here are the only source. They are not backed
# by a volume: a shared writable cache would be a channel between runs.
WORKDIR /tmp/cache
COPY --chown=experimenter:experimenter package.cache.json ./package.json
# The store path is explicit because pnpm otherwise puts its store on the file
# system of the project, and a run's workspace is a bind mount: the warm store
# would be ignored and every install would go to the network.
ENV npm_config_store_dir=/home/experimenter/.local/share/pnpm/store
RUN pnpm install --prod=false --prefer-offline

# Same idea for the python-pytest stack: warm the uv cache with the pinned
# tools so the first run of a batch does not pay a cold download. The pins are
# the ones in experiments/stacks/python-pytest/requirements-dev.txt. The build
# context is this directory, so they are duplicated here as
# python.cache.txt — keep the two in step, exactly the way
# package.cache.json tracks the run package.json.
COPY --chown=experimenter:experimenter python.cache.txt ./requirements-dev.txt
RUN uv venv /tmp/cache/.venv \
    && uv pip install --python /tmp/cache/.venv/bin/python -r requirements-dev.txt \
    && rm -rf /tmp/cache/.venv

# And for the java-junit-maven stack. A throwaway test makes Maven resolve the
# Surefire provider as well, which test-compile alone does not. The goals are
# the ones the test suite, analyze-run.sh and the Java verification suites use;
# a missing one scores every scenario 0, because evaluation has no network. `stacks` is an
# additional build context (see docker-compose.yml), so there is no mirrored pom.
COPY --from=stacks --chown=experimenter:experimenter java-junit-maven/ /tmp/java-cache/
RUN cd /tmp/java-cache \
    && mkdir -p src/main/java src/test/java \
    && echo 'class Warm { int one() { return 1; } }' > src/main/java/Warm.java \
    && printf '%s\n' 'import org.junit.jupiter.api.*;' \
        'class WarmTest { @Test void one() { Assertions.assertEquals(1, new Warm().one()); } }' \
        > src/test/java/WarmTest.java \
    && mvn -q package dependency:copy-dependencies pmd:pmd \
    && rm -rf /tmp/java-cache
WORKDIR /home/experimenter/experiments

# Stryker calls `ps` to end its test runners and dies without it. Last layer on
# purpose: adding it to the first apt-get would rebuild everything after it.
USER root
RUN apt-get update && apt-get install -y --no-install-recommends procps \
    && rm -rf /var/lib/apt/lists/*
USER experimenter

# Default command
CMD ["bash"]
