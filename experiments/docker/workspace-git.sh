#!/bin/bash
# The run's own Git repository: `init` before the agent, `export` after it.
# Runs inside a container with nothing but the workspace mounted, because the
# repository is agent-controlled by the time it is exported.
#
# Usage: workspace-git.sh init|export <run_dir>
set -euo pipefail

# Every arm gets the same isolated repository so merely having Git available is
# not a TCR-arm confound. Runtime/analysis files are ignored: `git add -A` in a
# TCR skill must never commit metrics, transcripts, dependencies, or logs.
#
# The rules go into .git/info/exclude, not into a .gitignore file. A .gitignore
# in the run dir is also honoured by the *lab* repo, which then silently drops
# that run's metrics.json and transcripts from version control — 258 runs were
# recorded that way before this was found. info/exclude is repo-local, is not a
# file in the work tree, and disappears with the run repo.
init_run_git() {
    local run_dir="$1"
    git init --quiet "$run_dir" || {
        echo "Failed to create isolated Git repository in $run_dir" >&2
        return 1
    }
    cat > "$run_dir/.git/info/exclude" <<'EOF'
node_modules/
coverage/
dist/
.venv/
target/
metrics.json
metrics.tmp
run.log
analyze.err
transcript*.json*
transcript-subagents/
.claude_exit_*
.claude_rate_limited
verification.log
experiment-done.txt
tcr-commits.tsv
tcr-reflog.tsv
tcr-history.patch
tcr-final-status.txt
tcr-git-summary.json
EOF
    (
        cd "$run_dir"
        git config user.name "TCR Experiment"
        git config user.email "tcr-experiment@localhost"
        git add -A
        git commit --quiet -m "Initial kata state"
        [ "$(git rev-parse --show-toplevel)" = "$run_dir" ]
    ) || {
        echo "Failed to create isolated Git repository in $run_dir" >&2
        return 1
    }
}

# Preserve an auditable, reconstructable text history, then remove the nested
# repository so the outer lab repository can track the completed run normally.
export_run_git() {
    local run_dir="$1"
    [ -d "$run_dir/.git" ] || return 0
    (
        cd "$run_dir"
        [ "$(git rev-parse --show-toplevel)" = "$run_dir" ] || exit 1
        git status --porcelain=v1 > tcr-final-status.txt
        git log --reverse --format='%H%x09%aI%x09%s' > tcr-commits.tsv
        # git-gamble can amend a RED commit into GREEN; the reflog preserves
        # that phase transition even when the RED object leaves main history.
        # Reflog walking is newest-first; Git rejects --reverse with --walk-reflogs.
        git reflog --all --format='%H%x09%gD%x09%gs' > tcr-reflog.tsv
        git format-patch --stdout --root --no-signature > tcr-history.patch
        jq -n \
          --arg initial_commit "$(git rev-list --max-parents=0 HEAD | head -1)" \
          --arg final_commit "$(git rev-parse HEAD)" \
          --argjson commits_total "$(git rev-list --count HEAD)" \
          --argjson red_commits "$(git log --format=%s | grep -ci '^\[RED\]' || true)" \
          --argjson green_commits "$(git log --format=%s | grep -ci '^\[GREEN\]' || true)" \
          --argjson refactor_commits "$(git log --format=%s | grep -ci '^\[REFACTOR\]' || true)" \
          '{initial_commit: $initial_commit, final_commit: $final_commit,
            commits_total: $commits_total, method_commits: ($commits_total - 1),
            red_commits: $red_commits, green_commits: $green_commits,
            refactor_commits: $refactor_commits}' > tcr-git-summary.json
        rm -rf .git
    ) || {
        echo "Failed to export isolated Git repository in $run_dir" >&2
        return 1
    }
}

case "${1:-}" in
    init)   init_run_git "$2" ;;
    export) export_run_git "$2" ;;
    *) echo "usage: $0 init|export <run_dir>" >&2; exit 2 ;;
esac
