#!/bin/bash

# TDD Experiment Analyzer
# Analyzes completed runs and generates comparison reports

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

EXPERIMENTS_DIR="$(cd "$(dirname "$0")" && pwd)"
RUNS_DIR="$EXPERIMENTS_DIR/runs"

print_header() {
    echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}  TDD Experiment Analyzer${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"
}

# Resolve the stack of a run. `run-batch.sh` writes `.stack` into metrics.json
# at run creation, so that is the authoritative answer. Runs recorded before
# the field existed fall back to sniffing the build file, and finally to the
# historical TypeScript default — every run without a build file predates the
# multi-stack era and is TypeScript by construction.
#
# Every language branch below dispatches on this one value. Do not reintroduce
# `test -f pom.xml` checks: they disagree with metrics.json the moment a run is
# analysed outside its own container, and each one is a place the next stack
# has to be added.
run_stack() {
    local run_dir=$1
    local stack=""
    if [ -f "$run_dir/metrics.json" ] && command -v jq &> /dev/null; then
        stack=$(jq -r '.stack // empty' "$run_dir/metrics.json" 2>/dev/null)
    fi
    if [ -z "$stack" ] || [ "$stack" = "null" ]; then
        if [ -f "$run_dir/pom.xml" ]; then
            stack="java-junit-maven"
        elif [ -f "$run_dir/pyproject.toml" ]; then
            stack="python-pytest"
        elif [ -f "$run_dir/Cargo.toml" ]; then
            stack="rust-cargo"
        else
            stack="typescript-vitest"
        fi
    fi
    echo "$stack"
}

# Rust keeps unit tests inside the source file under `#[cfg(test)]`, so a file
# list cannot separate production from test code. rust_tdd.py writes the two
# halves of every file to .analysis-rust/{impl,test}/, and every file-based
# metric below (LoC, Code Mass, function lengths, rust-code-analysis) reads
# those copies. Regenerated on every call: it is cheap, and a stale split would
# silently measure an older tree.
rust_split_dir() {
    local run_dir=$1
    python3 "$EXPERIMENTS_DIR/rust_tdd.py" split-tree "$run_dir" \
        "$run_dir/.analysis-rust" >/dev/null 2>&1
    echo "$run_dir/.analysis-rust"
}

# rust-code-analysis over the production half of the split, as one JSON array
# of file reports. Cached per analysis in .analysis-rca.json; the function
# lengths and the cognitive/McCabe step both read it.
rust_rca_report() {
    local run_dir=$1
    local out="$run_dir/.analysis-rca.json"
    if [ ! -s "$out" ]; then
        local impl_dir
        impl_dir="$(rust_split_dir "$run_dir")/impl"
        if command -v rust-code-analysis-cli &> /dev/null && [ -d "$impl_dir" ]; then
            rust-code-analysis-cli -m -O json -p "$impl_dir" 2>/dev/null \
                | jq -s '.' > "$out" 2>/dev/null || rm -f "$out"
        fi
    fi
    [ -s "$out" ] && cat "$out" || echo '[]'
}

# Find production and test files for the active stack.
# One line per named TypeScript function: its length in lines, from the ESLint
# parser. Prints nothing when the run has no usable ESLint, and the caller then
# falls back to the brace counter.
#
# Named means declarations, class methods, and functions bound to a variable,
# class field or object key. Anonymous callbacks are part of the function around
# them, as on Rust. An inner function counts on its own and within the outer one.
ts_function_lengths() {
    local run_dir=$1
    shift
    [ -x "$run_dir/node_modules/.bin/eslint" ] || return 0
    local config="$run_dir/.eslint.lengths.mjs"
    cat > "$config" <<'EOF'
import tseslint from "typescript-eslint";

const NAMING_PARENTS = new Set([
  "VariableDeclarator", "MethodDefinition", "PropertyDefinition", "Property",
]);
const functionLength = {
  create(context) {
    const report = (node, whole) => context.report({
      node, message: `length ${whole.loc.end.line - whole.loc.start.line + 1}`,
    });
    const expression = (node) => {
      if (NAMING_PARENTS.has(node.parent.type)) report(node, node.parent);
    };
    return {
      FunctionDeclaration: (node) => report(node, node),
      FunctionExpression: expression,
      ArrowFunctionExpression: expression,
    };
  },
};

export default [{
  files: ["**/*.ts"],
  languageOptions: { parser: tseslint.parser },
  linterOptions: { noInlineConfig: true },
  plugins: { lab: { rules: { "function-length": functionLength } } },
  rules: { "lab/function-length": "warn" },
}];
EOF
    (cd "$run_dir" && node_modules/.bin/eslint --no-ignore --config .eslint.lengths.mjs \
        --format json "$@" 2>/dev/null) \
        | jq -r '.[].messages[] | select(.ruleId == "lab/function-length") | .message | ltrimstr("length ")' 2>/dev/null
    rm -f "$config"
}

find_impl_files() {
    local run_dir=$1
    case "$(run_stack "$run_dir")" in
        java-junit-maven)
            # */lab/* is lab infrastructure on the test classpath (the JUnit
            # TddEventListener), not part of the exercise. It cannot live
            # outside src/test/java without build-helper-maven-plugin, which is
            # not in the container's Maven cache, so it is excluded by path
            # here instead — the same intent as removing install.sh from the
            # recorded artifact.
            find "$run_dir/src/main/java" -name "*.java" ! -path "*/lab/*" \
                2>/dev/null | sort
            ;;
        python-pytest)
            find "$run_dir/src" -name "*.py" ! -name "test_*.py" ! -name "*_test.py" \
                2>/dev/null | sort
            ;;
        rust-cargo)
            find "$(rust_split_dir "$run_dir")/impl" -name "*.rs" 2>/dev/null | sort
            ;;
        *)
            find "$run_dir/src" -name "*.ts" ! -name "*.spec.ts" 2>/dev/null | sort
            ;;
    esac
}

find_test_files() {
    local run_dir=$1
    case "$(run_stack "$run_dir")" in
        java-junit-maven)
            # See find_impl_files: */lab/* is the lab's event listener.
            find "$run_dir/src/test/java" -name "*.java" ! -path "*/lab/*" \
                2>/dev/null | sort
            ;;
        python-pytest)
            # Tests live in tests/, but an agent may also leave a test file
            # beside the production code; both count.
            find "$run_dir/tests" "$run_dir/src" \
                \( -name "test_*.py" -o -name "*_test.py" \) 2>/dev/null | sort
            ;;
        rust-cargo)
            # Inline `#[cfg(test)]` modules, top-level `#[test]` functions,
            # external test modules and tests/ — everything rust_tdd.py puts
            # on the test side of the split.
            find "$(rust_split_dir "$run_dir")/test" -name "*.rs" 2>/dev/null | sort
            ;;
        *)
            find "$run_dir/src" -name "*.spec.ts" 2>/dev/null | sort
            ;;
    esac
}

# The two counters dispatch on the file extension rather than the stack: their
# input is already the stack-correct file list from find_test_files, and an
# extension is unambiguous where a run directory may be incomplete.
count_test_cases() {
    if [[ "$1" == *.java ]]; then
        grep -ohE '@Test\b' "$@" 2>/dev/null | wc -l | tr -d '[:space:]'
    elif [[ "$1" == *.py ]]; then
        grep -ohE '^[[:space:]]*(async[[:space:]]+)?def[[:space:]]+test_' "$@" 2>/dev/null \
            | wc -l | tr -d '[:space:]'
    elif [[ "$1" == *.rs ]]; then
        grep -ohE '#[[:space:]]*\[[[:space:]]*test[[:space:]]*\]' "$@" 2>/dev/null \
            | wc -l | tr -d '[:space:]'
    else
        grep -ohE '(^|[^A-Za-z0-9_.])(it|test)(\.each)?[[:space:]]*\(' "$@" 2>/dev/null \
            | wc -l | tr -d '[:space:]'
    fi
}

count_test_todos() {
    if [[ "$1" == *.java ]]; then
        grep -ohE '@Disabled\b' "$@" 2>/dev/null | wc -l | tr -d '[:space:]'
    elif [[ "$1" == *.py ]]; then
        # The inactive-test convention of the python-pytest profile. `xfail`
        # counts too: it is the other way a listed-but-unimplemented behaviour
        # is parked, and leaving it out would understate the remaining list.
        grep -ohE '@pytest\.mark\.(skip|xfail)\b' "$@" 2>/dev/null \
            | wc -l | tr -d '[:space:]'
    elif [[ "$1" == *.rs ]]; then
        # The inactive-test convention of the rust-cargo profile.
        grep -ohE '#[[:space:]]*\[[[:space:]]*ignore\b' "$@" 2>/dev/null \
            | wc -l | tr -d '[:space:]'
    else
        grep -ohE '(^|[^A-Za-z0-9_.])(it|test)\.todo[[:space:]]*\(' "$@" 2>/dev/null \
            | wc -l | tr -d '[:space:]'
    fi
}

# Extract metrics from transcript-metrics.json (post-hoc transcript analysis).
#
# Pipe-separated output schema (kept stable so downstream code does not break):
#   total_tokens | context_util | cycle_count | avg_cycle | avg_red | avg_green |
#   avg_refactor | predictions_correct | predictions_total | prediction_pct |
#   refactorings | final_mass | tests_passed_immediately
#
# Phase-derivable fields (avg_*, refactorings, tests_passed_immediately) are
# only meaningful for v4/v5 (TDD with subagents/skills); for v1/v2/v3 they are 0.
# `predictions_*` is self-reported by the red-phase agent (Correct/Incorrect
# markers in its "Red Phase Complete:" block); the analyzer counts these from
# the main-session transcript (v3/v5 inline) plus red subagent JSONLs (v4).
# Workflows without a Guessing-Game red phase (v1, v2) report 0 here, which
# the caller maps to `null` in metrics.json so the report can show "N/A".
extract_transcript_metrics() {
    local metrics_file=$1

    if [ ! -f "$metrics_file" ] || ! command -v jq &> /dev/null; then
        echo "0|0|0|0|0|0|0|0|0|0|0|0|0"
        return
    fi

    local total_tokens context_util cycle_count subagent_tokens
    # .total_tokens.total covers subagents since 2026-09-30; before that it was
    # the main context alone and every isolated arm read short (F-4.12.5).
    total_tokens=$(jq -r '.total_tokens.total // 0' "$metrics_file")
    subagent_tokens=$(jq -r '.subagent_token_total // 0' "$metrics_file")
    context_util=$(jq -r '.context_utilization_pct // 0' "$metrics_file")
    cycle_count=$(jq -r '.cycle_count // 0' "$metrics_file")

    local avg_red avg_green avg_refactor avg_cycle
    avg_red=$(jq -r '.phase_summary.averages.red.avg_duration_seconds // 0' "$metrics_file")
    avg_green=$(jq -r '.phase_summary.averages.green.avg_duration_seconds // 0' "$metrics_file")
    avg_refactor=$(jq -r '.phase_summary.averages.refactor.avg_duration_seconds // 0' "$metrics_file")
    # avg_cycle = sum of avg_red + avg_green + avg_refactor (rough)
    avg_cycle=$(awk -v r="$avg_red" -v g="$avg_green" -v f="$avg_refactor" 'BEGIN { printf "%.2f", r+g+f }')

    local refactorings tests_passed_immediately
    refactorings=$(jq -r '.phase_summary.refactorings_applied // 0' "$metrics_file")
    tests_passed_immediately=$(jq -r '.phase_summary.tests_passed_immediately // 0' "$metrics_file")

    local pred_correct pred_total pred_pct
    pred_correct=$(jq -r '.predictions_correct // 0' "$metrics_file")
    pred_total=$(jq -r '.predictions_total // 0' "$metrics_file")
    if [ "$pred_total" -gt 0 ] 2>/dev/null; then
        pred_pct=$((pred_correct * 100 / pred_total))
    else
        pred_pct=0
    fi

    echo "${total_tokens}|${context_util}|${cycle_count}|${avg_cycle}|${avg_red}|${avg_green}|${avg_refactor}|${pred_correct}|${pred_total}|${pred_pct}|${refactorings}|0|${tests_passed_immediately}|${subagent_tokens}"
}

analyze_single_run() {
    local run_dir=$1
    local save_report=${2:-false}

    if [ ! -d "$run_dir" ]; then
        echo -e "${RED}Run directory not found: $run_dir${NC}"
        exit 1
    fi

    # Normalize to absolute path. Several downstream blocks (notably the
    # verification loop) `cd "$run_dir"` and then redirect to
    # "$run_dir/verification.log" — with a relative input path that
    # redirect resolves under the new cwd and silently fails, killing
    # verification entirely.
    run_dir=$(realpath "$run_dir")

    # The one language decision of this script. Everything downstream branches
    # on this value, never on the presence of a build file.
    local stack
    stack=$(run_stack "$run_dir")
    # A cached report from an earlier analysis would measure an older tree.
    [ "$stack" = "rust-cargo" ] && rm -f "$run_dir/.analysis-rca.json"

    local run_name=$(basename "$run_dir")
    local report_file="$run_dir/analysis-report.md"
    local report_content=""

    echo -e "\n${CYAN}Analyzing: $run_name${NC}"
    echo -e "${CYAN}─────────────────────────────────────────────────${NC}"

    # Start building report
    report_content="# Analysis Report: $run_name\n\n"
    report_content+="Generated: $(date -Iseconds)\n\n"

    # (Re)generate transcript-metrics.json early so we can pull the actual
    # model version(s) into the Configuration section.
    if [ -f "$run_dir/transcript.jsonl" ]; then
        local analyzer="$EXPERIMENTS_DIR/analyze_transcript.py"
        if [ -x "$analyzer" ] || [ -f "$analyzer" ]; then
            python3 "$analyzer" "$run_dir" >/dev/null 2>&1 || \
                echo -e "${YELLOW}analyze_transcript.py failed for $run_dir${NC}"
        fi
    elif [ -f "$run_dir/transcript-opencode.json" ]; then
        # OpenCode runs: parse the session export into the same
        # transcript-metrics.json schema the rest of the pipeline expects.
        local oc_parser="$EXPERIMENTS_DIR/parse_opencode_transcript.py"
        if [ -x "$oc_parser" ] || [ -f "$oc_parser" ]; then
            python3 "$oc_parser" "$run_dir" >/dev/null 2>&1 || \
                echo -e "${YELLOW}parse_opencode_transcript.py failed for $run_dir${NC}"
        fi
    elif [ -f "$run_dir/transcript-pi.jsonl" ]; then
        # pi runs: parse the captured event stream into transcript-metrics.json.
        # TDD-related fields are emitted as 0 (baseline-oneshot-v1-cc scope).
        local pi_parser="$EXPERIMENTS_DIR/parse_pi_transcript.py"
        if [ -x "$pi_parser" ] || [ -f "$pi_parser" ]; then
            python3 "$pi_parser" "$run_dir" >/dev/null 2>&1 || \
                echo -e "${YELLOW}parse_pi_transcript.py failed for $run_dir${NC}"
        fi
    elif [ -f "$run_dir/transcript-cursor.jsonl" ]; then
        # cursor-agent runs: parse the stream-json event stream into
        # transcript-metrics.json. Cycles via text markers (## Red), refactor
        # phases via delegated taskToolCall (subagentType.custom.name), with a
        # tool-sequence fallback when the model skips the markers entirely.
        local cursor_parser="$EXPERIMENTS_DIR/parse_cursor_transcript.py"
        if [ -x "$cursor_parser" ] || [ -f "$cursor_parser" ]; then
            python3 "$cursor_parser" "$run_dir" >/dev/null 2>&1 || \
                echo -e "${YELLOW}parse_cursor_transcript.py failed for $run_dir${NC}"
        fi
    fi

    # Basic info from metrics.json
    local kata=""
    local workflow=""
    local duration=""
    local started_at=""
    local ended_at=""

    if [ -f "$run_dir/metrics.json" ]; then
        if command -v jq &> /dev/null; then
            kata=$(jq -r '.kata' "$run_dir/metrics.json")
            workflow=$(jq -r '.workflow' "$run_dir/metrics.json")
            duration=$(jq -r '.duration_seconds // "N/A"' "$run_dir/metrics.json")
            started_at=$(jq -r '.started_at // "N/A"' "$run_dir/metrics.json")
            ended_at=$(jq -r '.ended_at // "N/A"' "$run_dir/metrics.json")

            local model=$(jq -r '.model // "unknown"' "$run_dir/metrics.json")
            local thinking=$(jq -r '.thinking // "unknown"' "$run_dir/metrics.json")

            # Actual model version(s) reported by Claude on assistant messages
            # (extracted from transcript-metrics.json). Falls back to N/A
            # if the transcript hasn't been analyzed yet.
            local model_versions="N/A"
            if [ -f "$run_dir/transcript-metrics.json" ]; then
                model_versions=$(jq -r '
                    (.model_versions // []) | if length == 0
                        then "N/A"
                        else join(", ")
                    end
                ' "$run_dir/transcript-metrics.json")
            fi

            echo -e "${YELLOW}Kata:${NC} $kata"
            echo -e "${YELLOW}Workflow:${NC} $workflow"
            echo -e "${YELLOW}Model:${NC} $model (thinking: $thinking)"
            echo -e "${YELLOW}Model Version(s):${NC} $model_versions"
            echo -e "${YELLOW}Duration:${NC} ${duration}s"

            report_content+="## Configuration\n\n"
            report_content+="| Property | Value |\n"
            report_content+="|----------|-------|\n"
            report_content+="| Kata | $kata |\n"
            report_content+="| Workflow | $workflow |\n"
            report_content+="| Model | $model |\n"
            report_content+="| Model Version(s) | $model_versions |\n"
            report_content+="| Thinking | $thinking |\n"
            report_content+="| Duration | ${duration}s |\n"
            report_content+="| Started | $started_at |\n"
            report_content+="| Ended | $ended_at |\n\n"
        fi
    fi

    # Find implementation and test files
    local impl_files_list=$(find_impl_files "$run_dir")
    local test_files_list=$(find_test_files "$run_dir")

    # Build bash array of impl files (handles spaces in paths and multi-file katas)
    local impl_files=()
    if [ -n "$impl_files_list" ]; then
        while IFS= read -r f; do
            impl_files+=("$f")
        done <<< "$impl_files_list"
    fi

    # Same for test files — workflows differ in how many spec files they write.
    local test_files=()
    if [ -n "$test_files_list" ]; then
        while IFS= read -r f; do
            test_files+=("$f")
        done <<< "$test_files_list"
    fi

    # Code metrics
    echo -e "\n${YELLOW}Code Metrics:${NC}"
    report_content+="## Code Metrics\n\n"

    local impl_loc=0
    local test_loc=0
    local test_count=0
    local todo_count=0

    # Implementation files (aggregate across all non-spec .ts in src/)
    if [ ${#impl_files[@]} -gt 0 ]; then
        local impl_basenames=""
        for f in "${impl_files[@]}"; do
            local f_loc=$(wc -l < "$f" | tr -d '[:space:]')
            impl_loc=$((impl_loc + f_loc))
            [ -n "$impl_basenames" ] && impl_basenames+=", "
            impl_basenames+="$(basename "$f")"
        done
        echo -e "  Implementation LOC: $impl_loc (across ${#impl_files[@]} file(s))"
        echo -e "  Files: $impl_basenames"
        report_content+="- **Implementation files**: $impl_basenames\n"
        report_content+="- **Implementation LOC** (total): $impl_loc\n"
    else
        echo -e "  Implementation: ${RED}Not found${NC}"
        report_content+="- **Implementation**: Not found\n"
    fi

    # Test files (aggregate across all *.spec.ts in src/)
    if [ ${#test_files[@]} -gt 0 ]; then
        local test_basenames=""
        for f in "${test_files[@]}"; do
            local f_loc=$(wc -l < "$f" | tr -d '[:space:]')
            test_loc=$((test_loc + f_loc))
            [ -n "$test_basenames" ] && test_basenames+=", "
            test_basenames+="$(basename "$f")"
        done
        test_count=$(count_test_cases "${test_files[@]}")
        todo_count=$(count_test_todos "${test_files[@]}")

        echo -e "  Test LOC: $test_loc (across ${#test_files[@]} file(s))"
        echo -e "  Active tests: $test_count"
        echo -e "  Remaining todos: $todo_count"

        report_content+="- **Test files**: $test_basenames\n"
        report_content+="- **Test LOC** (total): $test_loc\n"
        report_content+="- **Active tests**: $test_count\n"
        report_content+="- **Remaining todos**: $todo_count\n\n"
    else
        echo -e "  Tests: ${RED}Not found${NC}"
        report_content+="- **Tests**: Not found\n\n"
    fi

    # Run tests if possible
    echo -e "\n${YELLOW}Test Results:${NC}"
    report_content+="## Test Results\n\n"

    local test_output=""
    local tests_passed=false

    # Coverage metrics (statements and branches only)
    local cov_statements=0
    local cov_branches=0

    if [ "$stack" = "typescript-vitest" ] && [ -f "$run_dir/package.json" ] && [ ! -d "$run_dir/node_modules" ]; then
        echo -e "  ${YELLOW}node_modules missing — running 'pnpm install --prod=false' (shared store)${NC}"
        local store_dir="$(cd "$run_dir/.." && pwd)/.pnpm-store"
        if ! (cd "$run_dir" && pnpm install --prod=false --store-dir "$store_dir" --prefer-offline); then
            echo "Dependency installation failed in $run_dir; aborting analysis (infrastructure failure)." >&2
            return 1
        fi
    fi

    # Probe the interpreter rather than testing for the file: a .venv built in
    # the container carries that container's absolute paths, so on a host with
    # a different repo path (or a different python3) the files are all present
    # and none of them run. Rebuilding is cheap against the warm uv cache.
    if [ "$stack" = "python-pytest" ] && \
       ! "$run_dir/.venv/bin/python" -c 'import pytest' 2>/dev/null; then
        echo -e "  ${YELLOW}.venv missing or unusable — rebuilding it from requirements-dev.txt${NC}"
        if ! (cd "$run_dir" && rm -rf .venv && uv venv .venv \
                && uv pip install --python .venv/bin/python -r requirements-dev.txt); then
            echo "Dependency installation failed in $run_dir; aborting analysis (infrastructure failure)." >&2
            return 1
        fi
    fi

    if [ "$stack" = "java-junit-maven" ]; then
        local mvn_exit=0
        set +e
        # TDD_REPORTER_OFF: the analyzer's run, not the agent's (see the TS arm).
        test_output=$(cd "$run_dir" && TDD_REPORTER_OFF=1 mvn test 2>&1)
        mvn_exit=$?
        set -e
        echo "$test_output"
        if [ "$mvn_exit" -eq 0 ] && echo "$test_output" | grep -q 'BUILD SUCCESS'; then
            tests_passed=true
            report_content+="**Status**: ✅ All tests passing (Maven)\n\n"
        else
            report_content+="**Status**: ❌ Tests failed or not runnable\n\n"
        fi
        report_content+="\`\`\`\n$test_output\n\`\`\`\n\n"
    elif [ "$stack" = "python-pytest" ]; then
        # The verdict comes from a plain run, and coverage from a second,
        # best-effort one. They are deliberately separate: `pythonpath=["src"]`
        # puts the agent's own modules ahead of installed packages, so a module
        # that shares a name with one of them takes the plugin down with it —
        # `src/coverage.py` is a natural choice on an insurance kata and made
        # pytest-cov fail at load with "'coverage' is not a package", which read
        # as a red suite for a run that passed all 15 external scenarios.
        # A measurement instrument must not be able to fail the thing it measures.
        #
        # Call the venv's pytest directly rather than going through `uv run`:
        # `uv run` treats the run directory as a uv project, which writes a
        # uv.lock and may re-sync the environment against [project] — and the
        # analysis tools are dev pins, not project dependencies, so a sync can
        # take ruff and complexipy out from under the later measurement steps.
        local pytest_exit=0
        set +e
        # TDD_REPORTER_OFF: the analyzer's run, not the agent's (see the TS arm).
        test_output=$(cd "$run_dir" && TDD_REPORTER_OFF=1 .venv/bin/pytest 2>&1)
        pytest_exit=$?
        set -e
        echo "$test_output"

        # pytest exits 0 only when at least one test ran and all passed;
        # "no tests collected" is exit 5, so the code alone already rules out
        # an empty suite. The summary grep is the same belt-and-braces check
        # the Maven arm makes against BUILD SUCCESS.
        if [ "$pytest_exit" -eq 0 ] && echo "$test_output" | grep -qE '[0-9]+ passed'; then
            tests_passed=true
            local passed_count
            passed_count=$(echo "$test_output" | grep -oE '[0-9]+ passed' | tail -1)
            report_content+="**Status**: ✅ All tests passing ($passed_count)\n\n"
        else
            report_content+="**Status**: ❌ Tests failed or not runnable\n\n"
        fi
        report_content+="\`\`\`\n$test_output\n\`\`\`\n\n"

        if [ "$tests_passed" = true ]; then
            # Second pass, for coverage only. `|| true`: a plugin failure here
            # leaves coverage unreported, never the suite red.
            (cd "$run_dir" && TDD_REPORTER_OFF=1 .venv/bin/pytest --cov=src --cov-branch \
                --cov-report=json -q) >/dev/null 2>&1 || true
            if [ ! -f "$run_dir/coverage.json" ]; then
                echo -e "  ${YELLOW}Coverage unavailable (pytest-cov did not produce a report)${NC}"
            fi
        fi

        if [ "$tests_passed" = true ] && [ -f "$run_dir/coverage.json" ]; then
            cov_statements=$(python3 -c 'import json,sys; print(int(json.load(open(sys.argv[1]))["totals"]["percent_covered"]))' "$run_dir/coverage.json" 2>/dev/null)
            cov_branches=$(python3 -c 'import json,sys; t=json.load(open(sys.argv[1]))["totals"]; n=t.get("num_branches") or 0; print(int(100*t.get("covered_branches",0)/n) if n else 0)' "$run_dir/coverage.json" 2>/dev/null)
            [[ "$cov_statements" =~ ^[0-9]+$ ]] || cov_statements=0
            [[ "$cov_branches" =~ ^[0-9]+$ ]] || cov_branches=0

            echo -e "  ${CYAN}Coverage:${NC}"
            echo -e "    Statements: ${cov_statements}%"
            echo -e "    Branches: ${cov_branches}%"

            report_content+="## Coverage\n\n"
            report_content+="| Metric | Coverage |\n"
            report_content+="|--------|----------|\n"
            report_content+="| Statements | ${cov_statements}% |\n"
            report_content+="| Branches | ${cov_branches}% |\n\n"
        fi
    elif [ "$stack" = "rust-cargo" ]; then
        local cargo_exit=0
        set +e
        # --no-fail-fast: without it cargo skips the test binaries after a
        # failing one, and the counts below would describe part of the suite.
        test_output=$(cd "$run_dir" && TDD_REPORTER_OFF=1 cargo test --no-fail-fast 2>&1)
        cargo_exit=$?
        set -e
        echo "$test_output"

        # cargo exits 0 for an empty suite too, so require at least one passed
        # test across all test binaries (lib, bin, tests/, doc-tests).
        local rust_passed
        rust_passed=$(echo "$test_output" | grep -oE 'test result: ok\. [0-9]+ passed' \
            | grep -oE '[0-9]+ passed' | awk '{s+=$1} END {print s+0}')
        # Test and todo counts come from libtest's own summaries, not from
        # grepping the source for `#[test]`/`#[ignore]`: Rust tests are often
        # generated by a macro, and the first real run (claim-office, GPT-6
        # SOL) declared 42 tests through one `macro_rules!` — the grep found 1.
        # Active = passed + failed, todos = ignored, summed over every test
        # binary including doc-tests.
        local rust_counts
        rust_counts=$(echo "$test_output" | grep -oE 'test result: [A-Za-z]+\. [0-9]+ passed; [0-9]+ failed; [0-9]+ ignored' \
            | awk '{p+=$4; f+=$6; i+=$8} END {print p+f, i}')
        if [ -n "$rust_counts" ]; then
            test_count=${rust_counts% *}
            todo_count=${rust_counts#* }
            echo -e "  Active tests (libtest): $test_count, ignored: $todo_count"
            report_content+="- **Active tests** (from libtest, authoritative on Rust): $test_count; ignored: $todo_count\n\n"
        fi
        if [ "$cargo_exit" -eq 0 ] && [ "${rust_passed:-0}" -gt 0 ]; then
            tests_passed=true
            report_content+="**Status**: ✅ All tests passing (${rust_passed} passed)\n\n"
        else
            report_content+="**Status**: ❌ Tests failed or not runnable\n\n"
        fi
        report_content+="\`\`\`\n$test_output\n\`\`\`\n\n"

        # Coverage from a second, best-effort run. Lines only: branch coverage
        # needs a nightly toolchain, so branches stay 0 as on the Java stack.
        # rust_tdd.py drops the lines inside inline test modules, which are
        # executed by definition and would inflate the number.
        if [ "$tests_passed" = true ] && command -v cargo-llvm-cov &> /dev/null; then
            local lcov="$run_dir/.analysis-lcov.info"
            if (cd "$run_dir" && TDD_REPORTER_OFF=1 cargo llvm-cov --lcov \
                    --output-path "$lcov" -q) >/dev/null 2>&1 && [ -f "$lcov" ]; then
                cov_statements=$(python3 "$EXPERIMENTS_DIR/rust_tdd.py" coverage "$run_dir" "$lcov" 2>/dev/null)
                [[ "$cov_statements" =~ ^[0-9]+$ ]] || cov_statements=0
                echo -e "  ${CYAN}Coverage:${NC}"
                echo -e "    Lines (production only): ${cov_statements}%"
                report_content+="## Coverage\n\n"
                report_content+="| Metric | Coverage |\n"
                report_content+="|--------|----------|\n"
                report_content+="| Lines (production only) | ${cov_statements}% |\n\n"
            else
                echo -e "  ${YELLOW}Coverage unavailable (cargo llvm-cov did not produce a report)${NC}"
            fi
        fi
    elif [ -f "$run_dir/package.json" ] && [ -d "$run_dir/node_modules" ]; then
        # A host pnpm newer than the container pin no longer reads the `pnpm`
        # key in package.json and warns about it on stderr. Suites that spawn
        # the CLI through pnpm and correctly assert empty stderr then fail for
        # a reason that has nothing to do with the agent's code, and the run is
        # recorded as red with its coverage zeroed. The key has already served
        # its purpose at install time, so hide it while the suite runs and
        # restore the file verbatim afterwards — the same treatment
        # compute-mutation-score.py applies around Stryker, for the same reason.
        local pkg_backup=""
        if command -v jq &> /dev/null && \
           jq -e 'has("pnpm")' "$run_dir/package.json" > /dev/null 2>&1; then
            pkg_backup="$run_dir/.package.json.analyze-backup"
            cp "$run_dir/package.json" "$pkg_backup"
            jq 'del(.pnpm)' "$pkg_backup" > "$run_dir/package.json"
        fi

        # TDD_REPORTER_OFF: this run of the suite is the analyzer's, not the
        # agent's, and must not land in tdd-events.jsonl.
        test_output=$(cd "$run_dir" && TDD_REPORTER_OFF=1 pnpm test 2>&1) || true
        echo "$test_output"

        # Check if tests passed. Vitest summary line:
        #   "Tests  N passed (N)"             -> all green
        #   "Tests  X failed | Y passed ..."  -> at least one failure
        # We require BOTH "passed" present AND "failed" absent in the
        # Tests summary line to flag green. Anything else => not passing.
        local tests_summary
        tests_summary=$(echo "$test_output" | grep -E '^[[:space:]]*Tests[[:space:]]+' | head -1)
        if [ -n "$tests_summary" ] && echo "$tests_summary" | grep -q "passed" && ! echo "$tests_summary" | grep -q "failed"; then
            tests_passed=true
            local passed_count=$(echo "$tests_summary" | grep -oE "[0-9]+ passed" | head -1)
            report_content+="**Status**: ✅ All tests passing ($passed_count)\n\n"
        else
            report_content+="**Status**: ❌ Tests failed or not runnable\n\n"
        fi

        report_content+="\`\`\`\n$test_output\n\`\`\`\n\n"

        # Run coverage if tests passed
        if [ "$tests_passed" = true ]; then
            echo -e "\n${YELLOW}Running Coverage Analysis...${NC}"
            (cd "$run_dir" && TDD_REPORTER_OFF=1 pnpm test:coverage 2>&1) > /dev/null || true

            # Extract coverage from json-summary (statements and branches only)
            if [ -f "$run_dir/coverage/coverage-summary.json" ] && command -v jq &> /dev/null; then
                cov_statements=$(jq -r '.total.statements.pct // 0' "$run_dir/coverage/coverage-summary.json" 2>/dev/null | cut -d'.' -f1)
                cov_branches=$(jq -r '.total.branches.pct // 0' "$run_dir/coverage/coverage-summary.json" 2>/dev/null | cut -d'.' -f1)

                # Ensure valid integers
                [[ "$cov_statements" =~ ^[0-9]+$ ]] || cov_statements=0
                [[ "$cov_branches" =~ ^[0-9]+$ ]] || cov_branches=0

                echo -e "  ${CYAN}Coverage:${NC}"
                echo -e "    Statements: ${cov_statements}%"
                echo -e "    Branches: ${cov_branches}%"

                report_content+="## Coverage\n\n"
                report_content+="| Metric | Coverage |\n"
                report_content+="|--------|----------|\n"
                report_content+="| Statements | ${cov_statements}% |\n"
                report_content+="| Branches | ${cov_branches}% |\n\n"
            else
                echo -e "  ${YELLOW}Coverage data not available${NC}"
            fi
        fi

        # The recorded artifact must leave this function exactly as the agent
        # left it, coverage step included — it also shells out to pnpm.
        if [ -n "$pkg_backup" ] && [ -f "$pkg_backup" ]; then
            mv "$pkg_backup" "$run_dir/package.json"
        fi
    else
        echo -e "  ${YELLOW}Project dependencies are unavailable in $run_dir${NC}"
        report_content+="Tests not runnable (dependencies not installed)\n\n"
    fi

    # Sanity check: if the agent reports success (experiment-done.txt exists)
    # but our analysis says tests_passed=false, warn about a likely pipeline
    # issue (e.g. pnpm install failure) rather than silently recording a
    # false negative.
    if [ "$tests_passed" = false ] && [ -f "$run_dir/experiment-done.txt" ]; then
        echo -e "  ${RED}WARNING: tests_passed=false but experiment-done.txt exists.${NC}"
        echo -e "  ${RED}This is likely a pipeline issue (pnpm install failure?), not a real test failure.${NC}"
        echo -e "  ${RED}Re-run: analyze-run.sh $run_dir${NC}"
    fi

    # Calculate APP mass if implementation exists
    local total_mass=0
    local constants=0
    local invocations=0
    local conditionals=0
    local loops=0
    local assignments=0

    if [ ${#impl_files[@]} -gt 0 ]; then
        echo -e "\n${YELLOW}APP Mass Estimation:${NC}"
        report_content+="## APP Mass Estimation\n\n"

        # Constants and invocations are spelled the same in all three stacks.
        # The remaining three categories are not, so they carry a per-stack
        # pattern. The TypeScript/Java patterns are frozen byte-for-byte —
        # changing them would silently restate every historical Code Mass.
        local re_conditionals='\bif\b|\bswitch\b|\?.*:'
        local re_loops='\bfor\b|\bwhile\b|\.map\(|\.reduce\(|\.forEach\('
        local re_assignments='[^=!<>]=[^=]|\+\+|--'
        if [ "$stack" = "python-pytest" ]; then
            # No switch and no C-style ternary; `x if c else y` is already
            # covered by the `if` alternative. No `++`/`--` either, and the
            # walrus `:=` needs no alternative of its own because `:` is not
            # in the excluded character class.
            re_conditionals='\bif\b|\belif\b'
            re_loops='\bfor\b|\bwhile\b|\bmap\(|\bfilter\(|\breduce\('
            re_assignments='[^=!<>]=[^=]'
        elif [ "$stack" = "rust-cargo" ]; then
            # `match` is the switch; an `if let` is still one `if`. `loop` is
            # Rust's third loop keyword, and the iterator adapters stand in for
            # the TypeScript array methods. `=>` (a match arm) is excluded from
            # assignments; compound `+=` etc. still match.
            re_conditionals='\bif\b|\bmatch\b'
            re_loops='\bfor\b|\bwhile\b|\bloop\b|\.map\(|\.filter\(|\.fold\(|\.for_each\('
            re_assignments='[^=!<>]=[^=>]'
        fi

        constants=$(grep -hoE '\b[0-9]+\b|"[^"]*"|'\''[^'\'']*'\''' "${impl_files[@]}" 2>/dev/null | wc -l | tr -d '[:space:]')
        invocations=$(grep -hoE '\w+\s*\(' "${impl_files[@]}" 2>/dev/null | wc -l | tr -d '[:space:]')
        conditionals=$(grep -chE "$re_conditionals" "${impl_files[@]}" 2>/dev/null | awk '{s+=$1} END {print s+0}')
        loops=$(grep -chE "$re_loops" "${impl_files[@]}" 2>/dev/null | awk '{s+=$1} END {print s+0}')
        assignments=$(grep -chE "$re_assignments" "${impl_files[@]}" 2>/dev/null | awk '{s+=$1} END {print s+0}')

        # Ensure all variables are valid integers (default to 0 if empty or non-numeric)
        [[ "$constants" =~ ^[0-9]+$ ]] || constants=0
        [[ "$invocations" =~ ^[0-9]+$ ]] || invocations=0
        [[ "$conditionals" =~ ^[0-9]+$ ]] || conditionals=0
        [[ "$loops" =~ ^[0-9]+$ ]] || loops=0
        [[ "$assignments" =~ ^[0-9]+$ ]] || assignments=0

        total_mass=$((constants * 1 + invocations * 2 + conditionals * 4 + loops * 5 + assignments * 6))

        echo -e "  Constants: $constants (×1 = $constants)"
        echo -e "  Invocations: $invocations (×2 = $((invocations * 2)))"
        echo -e "  Conditionals: $conditionals (×4 = $((conditionals * 4)))"
        echo -e "  Loops: $loops (×5 = $((loops * 5)))"
        echo -e "  Assignments: $assignments (×6 = $((assignments * 6)))"
        echo -e "  ${GREEN}Estimated Total Mass: $total_mass${NC}"

        report_content+="| Component | Count | Weight | Score |\n"
        report_content+="|-----------|-------|--------|-------|\n"
        report_content+="| Constants | $constants | ×1 | $constants |\n"
        report_content+="| Invocations | $invocations | ×2 | $((invocations * 2)) |\n"
        report_content+="| Conditionals | $conditionals | ×4 | $((conditionals * 4)) |\n"
        report_content+="| Loops | $loops | ×5 | $((loops * 5)) |\n"
        report_content+="| Assignments | $assignments | ×6 | $((assignments * 6)) |\n"
        report_content+="| **Total Mass** | | | **$total_mass** |\n\n"
    fi

    # Clean Code Metrics
    local production_loc=0
    local function_count=0
    local longest_function=0
    local avg_loc_per_function="0.00"
    local median_loc_per_function="0.00"
    local length_source="null"
    local import_count=0

    if [ ${#impl_files[@]} -gt 0 ]; then
        echo -e "\n${YELLOW}Clean Code Metrics:${NC}"
        report_content+="## Clean Code Metrics\n\n"

        # Comment and import syntax differ per stack. As with Code Mass, the
        # non-Python patterns stay byte-identical so historical runs restate
        # unchanged.
        local re_noncode='^\s*$|^\s*//|^\s*/\*|\^\s*\*'
        local re_import='^\s*import\s+'
        if [ "$stack" = "python-pytest" ]; then
            re_noncode='^\s*$|^\s*#'
            re_import='^\s*(import|from)\s+'
        elif [ "$stack" = "rust-cargo" ]; then
            re_import='^\s*(pub\s+)?use\s+'
        fi

        # LOC (non-blank, non-comment lines) — sum across all impl files
        production_loc=$(grep -hvE "$re_noncode" "${impl_files[@]}" 2>/dev/null | wc -l | tr -d '[:space:]')

        # Count imports — sum across all impl files
        import_count=$(grep -chE "$re_import" "${impl_files[@]}" 2>/dev/null | awk '{s+=$1} END {print s+0}')

        # AWK over all impl files: emits one line per function (its length).
        # We then aggregate (count, max, avg, median) in shell+awk.
        #
        # Python needs its own program: the brace counter below has nothing to
        # count, which is why Java gets no clean_code.functions at all and
        # relies on the PMD NCSS surrogate instead. Python has no such
        # surrogate available, and indentation carries the block structure
        # unambiguously, so it gets a real detector.
        local func_lengths
        if [ "$stack" = "rust-cargo" ]; then
        # rust-code-analysis knows where every fn starts and ends — in impl
        # blocks, with where-clauses, around closures — which a brace counter
        # does not. Closures are not counted as functions, as on TypeScript:
        # rca reports them as kind "function" named "<anonymous>".
        # The same report feeds cognitive/McCabe further down.
        func_lengths=$(rust_rca_report "$run_dir" | jq -r '
            .. | objects | select(.kind? == "function" and .name != "<anonymous>")
            | (.end_line - .start_line + 1)' 2>/dev/null)
        elif [ "$stack" = "python-pytest" ]; then
        func_lengths=$(awk '
            FNR == 1 {
                if (in_func && func_lines > 0) print func_lines
                in_func = 0; func_lines = 0; blanks = 0
            }
            {
                match($0, /^[ \t]*/)
                indent = RLENGTH
                stripped = substr($0, indent + 1)
            }
            stripped ~ /^(async[ \t]+)?def[ \t]+[A-Za-z_]/ {
                # A nested def closes the enclosing one, mirroring how the
                # TypeScript program treats a nested function expression.
                if (in_func && func_lines > 0) print func_lines
                in_func = 1; func_indent = indent; func_lines = 1; blanks = 0
                next
            }
            in_func {
                # Trailing blank lines belong to whatever follows, not to the
                # function; they only count once the body demonstrably resumes.
                if (stripped == "") { blanks++; next }
                if (indent > func_indent) { func_lines += blanks + 1; blanks = 0; next }
                print func_lines
                in_func = 0; func_lines = 0; blanks = 0
            }
            END {
                if (in_func && func_lines > 0) print func_lines
            }
        ' "${impl_files[@]}" 2>/dev/null)
        else
        # The brace counter is the fallback for runs without node_modules. It
        # ends a function where a named inner function starts and misses class
        # methods, so its values are not comparable to the ESLint ones;
        # clean_code.length_source records which of the two applies.
        if [ "$stack" = "typescript-vitest" ]; then
            func_lengths=$(ts_function_lengths "$run_dir" "${impl_files[@]}")
            length_source='"eslint"'
        fi
        if [ -z "$func_lengths" ]; then
        [ "$stack" != "typescript-vitest" ] || length_source='"brace-counter"'
        func_lengths=$(awk '
            FNR == 1 {
                # New file: flush any function still open from previous file
                if (in_func && func_lines > 0) print func_lines
                in_func = 0; func_lines = 0; brace_count = 0
            }
            /^[ \t]*(export[ \t]+)?(async[ \t]+)?function[ \t]+[A-Za-z_]|^[ \t]*(export[ \t]+)?(const|let|var)[ \t]+[A-Za-z_][A-Za-z0-9_]*[ \t]*=[ \t]*(async[ \t]+)?\(/ {
                if (in_func && func_lines > 0) print func_lines
                in_func = 1
                func_lines = 0
                brace_count = 0
            }
            in_func {
                func_lines++
                gsub(/[^{}]/, "")
                for (i = 1; i <= length($0); i++) {
                    c = substr($0, i, 1)
                    if (c == "{") brace_count++
                    else if (c == "}") brace_count--
                }
                if (brace_count <= 0 && func_lines > 1) {
                    print func_lines
                    in_func = 0
                    func_lines = 0
                }
            }
            END {
                if (in_func && func_lines > 0) print func_lines
            }
        ' "${impl_files[@]}" 2>/dev/null)
        fi
        fi

        if [ -n "$func_lengths" ]; then
            function_count=$(echo "$func_lengths" | wc -l | tr -d '[:space:]')
            longest_function=$(echo "$func_lengths" | sort -n | tail -1)
            avg_loc_per_function=$(echo "$func_lengths" | awk '{s+=$1; n++} END {if (n>0) printf "%.2f", s/n; else print "0.00"}')
            median_loc_per_function=$(echo "$func_lengths" | sort -n | awk '
                { a[NR] = $1 }
                END {
                    if (NR == 0) { print "0.00"; exit }
                    if (NR % 2 == 1) printf "%.2f", a[(NR+1)/2]
                    else printf "%.2f", (a[NR/2] + a[NR/2+1]) / 2
                }')
        fi

        # Ensure valid values
        [[ "$production_loc" =~ ^[0-9]+$ ]] || production_loc=0
        [[ "$function_count" =~ ^[0-9]+$ ]] || function_count=0
        [[ "$longest_function" =~ ^[0-9]+$ ]] || longest_function=0
        [[ "$avg_loc_per_function" =~ ^[0-9]+(\.[0-9]+)?$ ]] || avg_loc_per_function="0.00"
        [[ "$median_loc_per_function" =~ ^[0-9]+(\.[0-9]+)?$ ]] || median_loc_per_function="0.00"
        [[ "$import_count" =~ ^[0-9]+$ ]] || import_count=0

        echo -e "  ${CYAN}LOC (non-blank):${NC} $production_loc"
        echo -e "  ${CYAN}Functions:${NC} $function_count"
        echo -e "  ${CYAN}Longest Function:${NC} $longest_function lines"
        echo -e "  ${CYAN}Avg LOC/Function:${NC} $avg_loc_per_function"
        echo -e "  ${CYAN}Median LOC/Function:${NC} $median_loc_per_function"
        echo -e "  ${CYAN}Imports:${NC} $import_count"

        report_content+="| Metric | Value |\n"
        report_content+="|--------|-------|\n"
        report_content+="| LOC (non-blank) | $production_loc |\n"
        report_content+="| Functions | $function_count |\n"
        report_content+="| Longest Function | $longest_function lines |\n"
        report_content+="| Avg LOC/Function | $avg_loc_per_function |\n"
        report_content+="| Median LOC/Function | $median_loc_per_function |\n"
        report_content+="| Imports | $import_count |\n\n"
    fi

    # Code smells and per-unit size. Each stack contributes the same four
    # smell buckets from its own linter, plus `unit_*`: the size of the
    # smallest named unit. Java reads it from PMD NcssCount (statements);
    # TypeScript and Python reuse the function lengths measured above (lines).
    # The two are not interchangeable across stacks — no RQ compares them.
    local smell_total=0
    local smell_complexity=0
    local smell_duplication=0
    local smell_magic_numbers=0
    local smell_code_quality=0
    local unit_count=0
    local unit_size_max=0
    local unit_size_avg=0
    local unit_size_median=0

    if [ "$stack" = "typescript-vitest" ] && [ ${#impl_files[@]} -gt 0 ] \
        && [ -f "$run_dir/eslint.config.mjs" ] && [ -d "$run_dir/node_modules" ]; then
        echo -e "\n${YELLOW}Code Smell Detection:${NC}"
        report_content+="## Code Smells\n\n"

        # Run ESLint and capture JSON output
        local eslint_output
        eslint_output=$(cd "$run_dir" && npx eslint src/*.ts --ignore-pattern "*.spec.ts" --config eslint.config.mjs --format json 2>/dev/null) || true

        if [ -n "$eslint_output" ] && command -v jq &> /dev/null; then
            # Parse ESLint JSON output to count violations by rule category
            local all_rules
            all_rules=$(echo "$eslint_output" | jq -r '.[].messages[].ruleId // empty' 2>/dev/null)

            if [ -n "$all_rules" ]; then
                # Count by category (grep -c returns 1 on no match, so use || true)
                smell_complexity=$(echo "$all_rules" | grep -cE 'cognitive-complexity|max-depth|max-lines-per-function|max-params|no-nested-switch' 2>/dev/null) || smell_complexity=0
                smell_duplication=$(echo "$all_rules" | grep -cE 'no-duplicate-string|no-duplicated-branches|no-identical-functions' 2>/dev/null) || smell_duplication=0
                smell_magic_numbers=$(echo "$all_rules" | grep -cE 'no-magic-numbers' 2>/dev/null) || smell_magic_numbers=0
                smell_code_quality=$(echo "$all_rules" | grep -cE 'no-collapsible-if|no-redundant-jump|no-useless-catch|prefer-immediate-return|prefer-single-boolean-return|no-redundant-boolean|no-gratuitous-expressions|no-unused-collection|no-unreachable' 2>/dev/null) || smell_code_quality=0
            fi

            # Calculate total (ensure values are integers first)
            [[ "$smell_complexity" =~ ^[0-9]+$ ]] || smell_complexity=0
            [[ "$smell_duplication" =~ ^[0-9]+$ ]] || smell_duplication=0
            [[ "$smell_magic_numbers" =~ ^[0-9]+$ ]] || smell_magic_numbers=0
            [[ "$smell_code_quality" =~ ^[0-9]+$ ]] || smell_code_quality=0
            smell_total=$((smell_complexity + smell_duplication + smell_magic_numbers + smell_code_quality))

            if [ $smell_total -eq 0 ]; then
                echo -e "  ${GREEN}No code smells detected${NC}"
            else
                echo -e "  ${CYAN}Complexity:${NC} $smell_complexity"
                echo -e "  ${CYAN}Duplication:${NC} $smell_duplication"
                echo -e "  ${CYAN}Magic Numbers:${NC} $smell_magic_numbers"
                echo -e "  ${CYAN}Code Quality:${NC} $smell_code_quality"
                echo -e "  ${YELLOW}Total Smells: $smell_total${NC}"
            fi

            report_content+="| Category | Count |\n"
            report_content+="|----------|-------|\n"
            report_content+="| Complexity | $smell_complexity |\n"
            report_content+="| Duplication | $smell_duplication |\n"
            report_content+="| Magic Numbers | $smell_magic_numbers |\n"
            report_content+="| Code Quality | $smell_code_quality |\n"
            report_content+="| **Total** | **$smell_total** |\n\n"
        else
            echo -e "  ${YELLOW}ESLint analysis not available${NC}"
        fi
    fi

    # Java quality metrics use the canonical stack ruleset. Swap it in only
    # for analysis, then restore the run's original project file. This lets
    # older Java runs gain newly added measurements without rewriting their
    # preserved source tree.
    local pmd_report="$run_dir/target/pmd.xml"
    if [ "$stack" = "java-junit-maven" ] && [ ${#impl_files[@]} -gt 0 ] \
        && [ -f "$run_dir/pom.xml" ] && [ -f "$run_dir/pmd-ruleset.xml" ]; then
        local canonical_pmd="$EXPERIMENTS_DIR/stacks/java-junit-maven/pmd-ruleset.xml"
        local saved_pmd="$run_dir/.analysis-pmd-ruleset.original"
        if [ -f "$canonical_pmd" ]; then
            cp "$run_dir/pmd-ruleset.xml" "$saved_pmd"
            cp "$canonical_pmd" "$run_dir/pmd-ruleset.xml"
        fi
        (cd "$run_dir" && mvn -q pmd:pmd) >/dev/null 2>&1 || true
        if [ -f "$saved_pmd" ]; then
            mv "$saved_pmd" "$run_dir/pmd-ruleset.xml"
        fi
        if [ -f "$pmd_report" ]; then
            local pmd_rules
            pmd_rules=$(grep -oE 'rule="[^"]+"' "$pmd_report" | cut -d'"' -f2 || true)
            # Cognitive, Cyclomatic, and NCSS findings are score carriers, not smells.
            smell_complexity=$(echo "$pmd_rules" | grep -cE 'NPathComplexity|ExcessiveParameterList|AvoidDeeplyNestedIfStmts' || true)
            smell_duplication=$(echo "$pmd_rules" | grep -c 'AvoidDuplicateLiterals' || true)
            smell_code_quality=$(echo "$pmd_rules" | grep -cvE '^$|CognitiveComplexity|CyclomaticComplexity|NcssCount|NPathComplexity|ExcessiveParameterList|AvoidDeeplyNestedIfStmts|AvoidDuplicateLiterals' || true)
            smell_total=$((smell_complexity + smell_duplication + smell_code_quality))

            local ncss_scores
            ncss_scores=$(python3 - "$pmd_report" <<'PY'
import re, sys, xml.etree.ElementTree as ET
root = ET.parse(sys.argv[1]).getroot()
for node in root.iter():
    if node.tag.endswith("violation") and node.attrib.get("rule") == "NcssCount":
        text = (node.text or "").strip()
        if not re.search(r"The (method|constructor)", text):
            continue
        match = re.search(r"NCSS line count of (\d+)", text)
        if match:
            print(match.group(1))
PY
)
            if [ -n "$ncss_scores" ]; then
                unit_count=$(echo "$ncss_scores" | wc -l | tr -d '[:space:]')
                unit_size_max=$(echo "$ncss_scores" | sort -n | tail -1)
                unit_size_avg=$(echo "$ncss_scores" | awk '{sum+=$1; n++} END {printf "%.2f", sum/n}')
                unit_size_median=$(echo "$ncss_scores" | sort -n | awk '{a[NR]=$1} END {if (NR%2) printf "%.2f", a[(NR+1)/2]; else printf "%.2f", (a[NR/2]+a[NR/2+1])/2}')
            fi
        fi
    fi

    # Python smells come from ruff. The rule selection mirrors the four
    # TypeScript buckets rather than ruff's own categories, so the columns mean
    # the same thing within each stack. C901 is excluded here: like PMD's
    # CognitiveComplexity and CyclomaticComplexity it is a score carrier read
    # further down, not a smell.
    if [ "$stack" = "python-pytest" ] && [ ${#impl_files[@]} -gt 0 ] \
        && [ -x "$run_dir/.venv/bin/ruff" ]; then
        echo -e "\n${YELLOW}Code Smell Detection:${NC}"
        report_content+="## Code Smells\n\n"

        local ruff_rules
        ruff_rules=$(cd "$run_dir" && .venv/bin/ruff check src/ --output-format json 2>/dev/null \
            | jq -r '.[].code // empty' 2>/dev/null) || true

        if [ -n "$ruff_rules" ]; then
            # PLR0912 too-many-branches, PLR0915 too-many-statements,
            # PLR0913 too-many-arguments, PLR1702 too-many-nested-blocks.
            smell_complexity=$(echo "$ruff_rules" | grep -cE '^(PLR0912|PLR0913|PLR0915|PLR1702)$' 2>/dev/null) || smell_complexity=0
            # PLR0133/SIM114 repeated comparisons and identical branch bodies;
            # the nearest ruff has to SonarJS's duplicate-branch family.
            smell_duplication=$(echo "$ruff_rules" | grep -cE '^(PLR0133|SIM114)$' 2>/dev/null) || smell_duplication=0
            smell_magic_numbers=$(echo "$ruff_rules" | grep -cE '^PLR2004$' 2>/dev/null) || smell_magic_numbers=0
            smell_code_quality=$(echo "$ruff_rules" | grep -cvE '^$|^(PLR0912|PLR0913|PLR0915|PLR1702|PLR0133|SIM114|PLR2004|C901)$' 2>/dev/null) || smell_code_quality=0
        fi

        [[ "$smell_complexity" =~ ^[0-9]+$ ]] || smell_complexity=0
        [[ "$smell_duplication" =~ ^[0-9]+$ ]] || smell_duplication=0
        [[ "$smell_magic_numbers" =~ ^[0-9]+$ ]] || smell_magic_numbers=0
        [[ "$smell_code_quality" =~ ^[0-9]+$ ]] || smell_code_quality=0
        # Unlike the Java arm, Python has a magic-number rule, so the total is
        # the same four-term sum the TypeScript arm uses.
        smell_total=$((smell_complexity + smell_duplication + smell_magic_numbers + smell_code_quality))

        if [ $smell_total -eq 0 ]; then
            echo -e "  ${GREEN}No code smells detected${NC}"
        else
            echo -e "  ${CYAN}Complexity:${NC} $smell_complexity"
            echo -e "  ${CYAN}Duplication:${NC} $smell_duplication"
            echo -e "  ${CYAN}Magic Numbers:${NC} $smell_magic_numbers"
            echo -e "  ${CYAN}Code Quality:${NC} $smell_code_quality"
            echo -e "  ${YELLOW}Total Smells: $smell_total${NC}"
        fi

        report_content+="| Category | Count |\n"
        report_content+="|----------|-------|\n"
        report_content+="| Complexity | $smell_complexity |\n"
        report_content+="| Duplication | $smell_duplication |\n"
        report_content+="| Magic Numbers | $smell_magic_numbers |\n"
        report_content+="| Code Quality | $smell_code_quality |\n"
        report_content+="| **Total** | **$smell_total** |\n\n"
    fi

    # Rust smells come from clippy. `cargo clippy` without --tests does not
    # compile `#[cfg(test)]` code, so only production code is linted. The lint
    # selection and thresholds are the stack's canonical ones, passed on the
    # command line and via CLIPPY_CONF_DIR — command-line levels come after
    # Cargo.toml's [lints], so a run that loosened its own manifest is still
    # measured against the same gate, the way the Java arm swaps in the
    # canonical PMD ruleset. In-source `#[allow]` attributes do win; that is
    # the agent's code and is measured as written.
    if [ "$stack" = "rust-cargo" ] && [ ${#impl_files[@]} -gt 0 ]; then
        echo -e "\n${YELLOW}Code Smell Detection:${NC}"
        report_content+="## Code Smells\n\n"

        local rust_stack_dir="$EXPERIMENTS_DIR/stacks/rust-cargo"
        local clippy_flags
        clippy_flags=$(python3 -c '
import sys, tomllib
lints = tomllib.load(open(sys.argv[1], "rb")).get("lints", {}).get("clippy", {})
print(" ".join(f"-W clippy::{k}" for k, v in lints.items() if v in ("warn", "deny")))
' "$rust_stack_dir/Cargo.toml" 2>/dev/null) || clippy_flags=""

        local clippy_rules
        # shellcheck disable=SC2086
        clippy_rules=$(cd "$run_dir" && CLIPPY_CONF_DIR="$rust_stack_dir" \
            cargo clippy --message-format=json -q -- $clippy_flags 2>/dev/null \
            | jq -r 'select(.reason == "compiler-message")
                     | select(.message.level == "warning")
                     | .message.code.code // empty' 2>/dev/null) || true

        if [ -n "$clippy_rules" ]; then
            # Size and nesting gates, mirroring the PLR09xx/PLR1702 bucket.
            smell_complexity=$(echo "$clippy_rules" | grep -cE '^clippy::(too_many_lines|too_many_arguments|excessive_nesting|type_complexity)$' 2>/dev/null) || smell_complexity=0
            # Identical arms and branch bodies — clippy's duplicate-branch family.
            smell_duplication=$(echo "$clippy_rules" | grep -cE '^clippy::(match_same_arms|if_same_then_else|branches_sharing_code|same_functions_in_if_condition|ifs_same_cond)$' 2>/dev/null) || smell_duplication=0
            # Everything else, rustc's own warnings (dead_code, unused_*)
            # included. cognitive_complexity is a score carrier, not a smell.
            smell_code_quality=$(echo "$clippy_rules" | grep -cvE '^$|^clippy::(too_many_lines|too_many_arguments|excessive_nesting|type_complexity|match_same_arms|if_same_then_else|branches_sharing_code|same_functions_in_if_condition|ifs_same_cond|cognitive_complexity)$' 2>/dev/null) || smell_code_quality=0
        fi

        [[ "$smell_complexity" =~ ^[0-9]+$ ]] || smell_complexity=0
        [[ "$smell_duplication" =~ ^[0-9]+$ ]] || smell_duplication=0
        [[ "$smell_code_quality" =~ ^[0-9]+$ ]] || smell_code_quality=0
        # clippy has no magic-number lint, so as on Java the bucket stays 0
        # and the total is three terms.
        smell_magic_numbers=0
        smell_total=$((smell_complexity + smell_duplication + smell_code_quality))

        if [ $smell_total -eq 0 ]; then
            echo -e "  ${GREEN}No code smells detected${NC}"
        else
            echo -e "  ${CYAN}Complexity:${NC} $smell_complexity"
            echo -e "  ${CYAN}Duplication:${NC} $smell_duplication"
            echo -e "  ${CYAN}Code Quality:${NC} $smell_code_quality"
            echo -e "  ${YELLOW}Total Smells: $smell_total${NC}"
        fi

        report_content+="| Category | Count |\n"
        report_content+="|----------|-------|\n"
        report_content+="| Complexity | $smell_complexity |\n"
        report_content+="| Duplication | $smell_duplication |\n"
        report_content+="| Magic Numbers | n/a (clippy has no rule) |\n"
        report_content+="| Code Quality | $smell_code_quality |\n"
        report_content+="| **Total** | **$smell_total** |\n\n"
    fi

    # Outside Java the unit size is the function length already measured in the
    # Clean Code block. Java keeps PMD's NCSS statement count, which is why the
    # two must never be compared across stacks.
    if [ "$stack" != "java-junit-maven" ] && [ -n "$func_lengths" ]; then
        unit_count=$function_count
        unit_size_max=$longest_function
        unit_size_avg=$avg_loc_per_function
        unit_size_median=$median_loc_per_function
    fi

    # Numeric Complexity Scores (McCabe + Cognitive)
    # Second ESLint pass with thresholds=0 forces a message for every function,
    # from which we parse the actual numeric score.
    local mccabe_max=0
    local mccabe_avg=0
    local mccabe_high_count=0
    local cognitive_max=0
    local cognitive_avg=0
    local cognitive_high_count=0
    local complexity_threshold=10

    if [ "$stack" = "java-junit-maven" ] && [ -f "$pmd_report" ]; then
        local pmd_mccabe_scores
        local pmd_cognitive_scores
        pmd_mccabe_scores=$(python3 - "$pmd_report" CyclomaticComplexity <<'PY'
import re, sys, xml.etree.ElementTree as ET
root = ET.parse(sys.argv[1]).getroot()
rule = sys.argv[2]
for node in root.iter():
    if node.tag.endswith("violation") and node.attrib.get("rule") == rule:
        text = (node.text or "").strip()
        if not re.search(r"The (method|constructor)", text):
            continue
        match = re.search(r"cyclomatic complexity of (\d+)", text)
        if match:
            print(match.group(1))
PY
)
        pmd_cognitive_scores=$(python3 - "$pmd_report" CognitiveComplexity <<'PY'
import re, sys, xml.etree.ElementTree as ET
root = ET.parse(sys.argv[1]).getroot()
rule = sys.argv[2]
for node in root.iter():
    if node.tag.endswith("violation") and node.attrib.get("rule") == rule:
        text = (node.text or "").strip()
        match = re.search(r"cognitive complexity of (\d+)", text)
        if match:
            print(match.group(1))
PY
)
        if [ -n "$pmd_mccabe_scores" ]; then
            mccabe_max=$(echo "$pmd_mccabe_scores" | sort -n | tail -1)
            mccabe_avg=$(echo "$pmd_mccabe_scores" | awk '{sum+=$1; n++} END {printf "%.2f", sum/n}')
            mccabe_high_count=$(echo "$pmd_mccabe_scores" | awk -v t="$complexity_threshold" '$1 > t' | wc -l | tr -d '[:space:]')
        fi
        if [ -n "$pmd_cognitive_scores" ]; then
            cognitive_max=$(echo "$pmd_cognitive_scores" | sort -n | tail -1)
            cognitive_avg=$(echo "$pmd_cognitive_scores" | awk '{sum+=$1; n++} END {printf "%.2f", sum/n}')
            cognitive_high_count=$(echo "$pmd_cognitive_scores" | awk -v t="$complexity_threshold" '$1 > t' | wc -l | tr -d '[:space:]')
        fi
    elif [ "$stack" = "python-pytest" ] && [ ${#impl_files[@]} -gt 0 ] \
        && [ -x "$run_dir/.venv/bin/ruff" ]; then
        # Same trick as the other two stacks: force the threshold to 0 so every
        # function reports its own score, then parse the number out of the
        # message. ruff carries McCabe (C901); cognitive complexity is not a
        # ruff rule and comes from complexipy, which reports per function by
        # default and needs no threshold override.
        local ruff_mccabe_scores
        ruff_mccabe_scores=$(cd "$run_dir" && .venv/bin/ruff check src/ \
            --select C901 --config 'lint.mccabe.max-complexity = 0' \
            --output-format json 2>/dev/null \
            | jq -r '.[].message // empty' 2>/dev/null \
            | grep -oE '\([0-9]+ > 0\)' | grep -oE '[0-9]+' | grep -v '^0$') || true

        local complexipy_scores=""
        if [ -x "$run_dir/.venv/bin/complexipy" ]; then
            # complexipy reports one cognitive-complexity score per function
            # by default — no threshold override needed, unlike the McCabe
            # pass above. It writes a flat JSON array of
            # {complexity, function_name, path} to an explicit output path.
            local cx_report="$run_dir/.analysis-complexipy.json"
            (cd "$run_dir" && .venv/bin/complexipy src/ --quiet \
                --output-format json --output "$cx_report") >/dev/null 2>&1 || true
            if [ -f "$cx_report" ]; then
                complexipy_scores=$(jq -r '.[].complexity // empty' "$cx_report" 2>/dev/null)
                rm -f "$cx_report"
            fi
        fi

        if [ -n "$ruff_mccabe_scores" ]; then
            mccabe_max=$(echo "$ruff_mccabe_scores" | sort -n | tail -1)
            mccabe_avg=$(echo "$ruff_mccabe_scores" | awk '{sum+=$1; n++} END {if (n>0) printf "%.2f", sum/n; else print "0"}')
            mccabe_high_count=$(echo "$ruff_mccabe_scores" | awk -v t="$complexity_threshold" '$1 > t' | wc -l | tr -d '[:space:]')
        fi
        if [ -n "$complexipy_scores" ]; then
            cognitive_max=$(echo "$complexipy_scores" | sort -n | tail -1)
            cognitive_avg=$(echo "$complexipy_scores" | awk '{sum+=$1; n++} END {if (n>0) printf "%.2f", sum/n; else print "0"}')
            cognitive_high_count=$(echo "$complexipy_scores" | awk -v t="$complexity_threshold" '$1 > t' | wc -l | tr -d '[:space:]')
        else
            echo -e "  ${YELLOW}complexipy produced no per-function scores${NC}"
        fi
    elif [ "$stack" = "rust-cargo" ] && [ ${#impl_files[@]} -gt 0 ]; then
        # rust-code-analysis reports both scores per function, over the
        # production half of the split (test functions never enter). Closures
        # are folded into their enclosing function, as SonarJS does.
        local rca_json rca_mccabe_scores rca_cognitive_scores
        rca_json=$(rust_rca_report "$run_dir")
        rca_mccabe_scores=$(echo "$rca_json" | jq -r '.. | objects
            | select(.kind? == "function" and .name != "<anonymous>") | .metrics.cyclomatic.sum | floor' 2>/dev/null)
        rca_cognitive_scores=$(echo "$rca_json" | jq -r '.. | objects
            | select(.kind? == "function" and .name != "<anonymous>") | .metrics.cognitive.sum | floor' 2>/dev/null)
        if [ -n "$rca_mccabe_scores" ]; then
            mccabe_max=$(echo "$rca_mccabe_scores" | sort -n | tail -1)
            mccabe_avg=$(echo "$rca_mccabe_scores" | awk '{sum+=$1; n++} END {if (n>0) printf "%.2f", sum/n; else print "0"}')
            mccabe_high_count=$(echo "$rca_mccabe_scores" | awk -v t="$complexity_threshold" '$1 > t' | wc -l | tr -d '[:space:]')
        fi
        if [ -n "$rca_cognitive_scores" ]; then
            cognitive_max=$(echo "$rca_cognitive_scores" | sort -n | tail -1)
            cognitive_avg=$(echo "$rca_cognitive_scores" | awk '{sum+=$1; n++} END {if (n>0) printf "%.2f", sum/n; else print "0"}')
            cognitive_high_count=$(echo "$rca_cognitive_scores" | awk -v t="$complexity_threshold" '$1 > t' | wc -l | tr -d '[:space:]')
        else
            echo -e "  ${YELLOW}rust-code-analysis produced no per-function scores${NC}"
        fi
    elif [ ${#impl_files[@]} -gt 0 ] && [ -f "$run_dir/eslint.config.mjs" ] && [ -d "$run_dir/node_modules" ]; then
        # Write a temporary override config that re-exports the project config
        # but cranks complexity rules down to 0 so every function reports.
        local override_config="$run_dir/.eslint.complexity.mjs"
        cat > "$override_config" <<'EOF'
import sonarjs from "eslint-plugin-sonarjs";
import tseslint from "typescript-eslint";

export default [
  {
    files: ["src/**/*.ts"],
    ignores: ["src/**/*.spec.ts"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { projectService: true },
    },
    plugins: { sonarjs },
    rules: {
      "complexity": ["warn", 0],
      "sonarjs/cognitive-complexity": ["warn", 0],
    },
  },
];
EOF

        local complexity_output
        complexity_output=$(cd "$run_dir" && npx eslint src/*.ts --ignore-pattern "*.spec.ts" --config .eslint.complexity.mjs --format json 2>/dev/null) || true

        if [ -n "$complexity_output" ] && command -v jq &> /dev/null; then
            # Pull out McCabe scores. ESLint message format is stable:
            # "Function 'foo' has a complexity of 7. Maximum allowed is 0."
            local mccabe_scores
            mccabe_scores=$(echo "$complexity_output" \
                | jq -r '.[].messages[] | select(.ruleId == "complexity") | .message' 2>/dev/null \
                | grep -oE 'complexity of [0-9]+' \
                | grep -oE '[0-9]+' || true)

            # Pull out Cognitive scores. Message format:
            # "Refactor this function to reduce its Cognitive Complexity from 12 to the 0 allowed."
            local cognitive_scores
            cognitive_scores=$(echo "$complexity_output" \
                | jq -r '.[].messages[] | select(.ruleId == "sonarjs/cognitive-complexity") | .message' 2>/dev/null \
                | grep -oE 'Complexity from [0-9]+' \
                | grep -oE '[0-9]+' || true)

            if [ -n "$mccabe_scores" ]; then
                mccabe_max=$(echo "$mccabe_scores" | sort -n | tail -1)
                mccabe_avg=$(echo "$mccabe_scores" | awk '{sum+=$1; n++} END {if (n>0) printf "%.2f", sum/n; else print "0"}')
                mccabe_high_count=$(echo "$mccabe_scores" | awk -v t="$complexity_threshold" '$1 > t' | wc -l | tr -d '[:space:]')
            fi

            if [ -n "$cognitive_scores" ]; then
                cognitive_max=$(echo "$cognitive_scores" | sort -n | tail -1)
                cognitive_avg=$(echo "$cognitive_scores" | awk '{sum+=$1; n++} END {if (n>0) printf "%.2f", sum/n; else print "0"}')
                cognitive_high_count=$(echo "$cognitive_scores" | awk -v t="$complexity_threshold" '$1 > t' | wc -l | tr -d '[:space:]')
            fi
        fi

        # Validate (max/high_count are int; avg may be float)
        [[ "$mccabe_max" =~ ^[0-9]+$ ]] || mccabe_max=0
        [[ "$mccabe_high_count" =~ ^[0-9]+$ ]] || mccabe_high_count=0
        [[ "$mccabe_avg" =~ ^[0-9]+(\.[0-9]+)?$ ]] || mccabe_avg=0
        [[ "$cognitive_max" =~ ^[0-9]+$ ]] || cognitive_max=0
        [[ "$cognitive_high_count" =~ ^[0-9]+$ ]] || cognitive_high_count=0
        [[ "$cognitive_avg" =~ ^[0-9]+(\.[0-9]+)?$ ]] || cognitive_avg=0

        rm -f "$override_config"

        echo -e "\n${YELLOW}Complexity Scores (per function):${NC}"
        echo -e "  ${CYAN}McCabe (cyclomatic):${NC} max=$mccabe_max avg=$mccabe_avg high(>$complexity_threshold)=$mccabe_high_count"
        echo -e "  ${CYAN}Cognitive (sonarjs):${NC} max=$cognitive_max avg=$cognitive_avg high(>$complexity_threshold)=$cognitive_high_count"

        report_content+="## Complexity Scores\n\n"
        report_content+="| Metric | Max | Avg | High (>$complexity_threshold) |\n"
        report_content+="|--------|-----|-----|---------------------------|\n"
        report_content+="| McCabe (Cyclomatic) | $mccabe_max | $mccabe_avg | $mccabe_high_count |\n"
        report_content+="| Cognitive (SonarJS) | $cognitive_max | $cognitive_avg | $cognitive_high_count |\n\n"
    fi

    # Extract metrics from transcript-metrics.json (post-hoc transcript analysis).
    # Variables keep the `summary_*` prefix for downstream stability.
    local summary_metrics=""
    local summary_total_tokens=0
    local summary_context_util=0
    local summary_cycle_count=0
    local summary_avg_cycle=0
    local summary_avg_red=0
    local summary_avg_green=0
    local summary_avg_refactor=0
    local summary_pred_correct=0
    local summary_pred_total=0
    local summary_pred_pct=0
    local summary_refactorings=0
    local summary_final_mass=0
    local summary_tests_passed_immediately=0
    local summary_subagent_tokens=0
    local summary_cost_usd=null

    # Note: transcript-metrics.json was already (re)generated above, before
    # the Configuration section, so the model version(s) could be displayed.
    if [ -f "$run_dir/transcript-metrics.json" ]; then
        echo -e "\n${YELLOW}Transcript Metrics:${NC}"
        report_content+="## Transcript Metrics\n\n"

        summary_metrics=$(extract_transcript_metrics "$run_dir/transcript-metrics.json")

        # Parse the pipe-separated values
        summary_total_tokens=$(echo "$summary_metrics" | cut -d'|' -f1)
        summary_context_util=$(echo "$summary_metrics" | cut -d'|' -f2)
        summary_cycle_count=$(echo "$summary_metrics" | cut -d'|' -f3)
        summary_avg_cycle=$(echo "$summary_metrics" | cut -d'|' -f4)
        summary_avg_red=$(echo "$summary_metrics" | cut -d'|' -f5)
        summary_avg_green=$(echo "$summary_metrics" | cut -d'|' -f6)
        summary_avg_refactor=$(echo "$summary_metrics" | cut -d'|' -f7)
        summary_pred_correct=$(echo "$summary_metrics" | cut -d'|' -f8)
        summary_pred_total=$(echo "$summary_metrics" | cut -d'|' -f9)
        summary_pred_pct=$(echo "$summary_metrics" | cut -d'|' -f10)
        summary_refactorings=$(echo "$summary_metrics" | cut -d'|' -f11)
        summary_final_mass=$(echo "$summary_metrics" | cut -d'|' -f12)
        summary_tests_passed_immediately=$(echo "$summary_metrics" | cut -d'|' -f13)
        summary_subagent_tokens=$(echo "$summary_metrics" | cut -d'|' -f14)

        # Ensure valid numbers (int for counts, float allowed for averages)
        [[ "$summary_total_tokens" =~ ^[0-9]+$ ]] || summary_total_tokens=0
        [[ "$summary_context_util" =~ ^[0-9]+$ ]] || summary_context_util=0
        [[ "$summary_cycle_count" =~ ^[0-9]+$ ]] || summary_cycle_count=0
        [[ "$summary_refactorings" =~ ^[0-9]+$ ]] || summary_refactorings=0
        [[ "$summary_pred_correct" =~ ^[0-9]+$ ]] || summary_pred_correct=0
        [[ "$summary_pred_total" =~ ^[0-9]+$ ]] || summary_pred_total=0
        [[ "$summary_tests_passed_immediately" =~ ^[0-9]+$ ]] || summary_tests_passed_immediately=0
        [[ "$summary_subagent_tokens" =~ ^[0-9]+$ ]] || summary_subagent_tokens=0
        [[ "$summary_avg_cycle" =~ ^[0-9]+(\.[0-9]+)?$ ]] || summary_avg_cycle=0
        [[ "$summary_avg_red" =~ ^[0-9]+(\.[0-9]+)?$ ]] || summary_avg_red=0
        [[ "$summary_avg_green" =~ ^[0-9]+(\.[0-9]+)?$ ]] || summary_avg_green=0
        [[ "$summary_avg_refactor" =~ ^[0-9]+(\.[0-9]+)?$ ]] || summary_avg_refactor=0

        # Actual routed cost (USD) if the transcript parser captured it
        # (Requesty /v1/messages path surfaces per-message cost; native/
        # Portkey do not → stays "null", compute-cost.py fills the estimate).
        summary_cost_usd=$(jq -c '.cost_usd // null' "$run_dir/transcript-metrics.json" 2>/dev/null)
        [[ -n "$summary_cost_usd" ]] || summary_cost_usd=null

        # Token Usage
        echo -e "  ${CYAN}Token Usage:${NC}"
        echo -e "    Total tokens: $summary_total_tokens"
        echo -e "    Context utilization: ${summary_context_util}%"

        report_content+="### Token Usage\n\n"
        report_content+="| Metric | Value |\n"
        report_content+="|--------|-------|\n"
        report_content+="| Total Tokens | $summary_total_tokens |\n"
        report_content+="| Context Utilization | ${summary_context_util}% |\n\n"

        # TDD Cycle Metrics
        echo -e "  ${CYAN}TDD Cycles:${NC}"
        echo -e "    Cycle count: $summary_cycle_count"
        echo -e "    Avg cycle time: ${summary_avg_cycle}s"
        echo -e "    Avg Red: ${summary_avg_red}s | Green: ${summary_avg_green}s | Refactor: ${summary_avg_refactor}s"

        report_content+="### TDD Cycle Metrics\n\n"
        report_content+="| Metric | Value |\n"
        report_content+="|--------|-------|\n"
        report_content+="| Cycle Count | $summary_cycle_count |\n"
        report_content+="| Avg Cycle Time | ${summary_avg_cycle}s |\n"
        report_content+="| Avg Red Phase | ${summary_avg_red}s |\n"
        report_content+="| Avg Green Phase | ${summary_avg_green}s |\n"
        report_content+="| Avg Refactor Phase | ${summary_avg_refactor}s |\n\n"

        # Prediction Accuracy (self-reported by red-phase agent).
        # Workflows without a Guessing-Game red phase (v1, v2) emit no markers
        # and are reported as N/A.
        local pred_supported=true
        case "$workflow" in
            v1*|v2*)
                pred_supported=false
                ;;
        esac

        echo -e "  ${CYAN}Prediction Accuracy (self-reported):${NC}"
        if [ "$pred_supported" = "true" ] && [ "$summary_pred_total" -gt 0 ]; then
            echo -e "    Predictions: ${summary_pred_correct}/${summary_pred_total}"
        elif [ "$pred_supported" = "false" ]; then
            echo -e "    N/A (workflow does not require predictions)"
        fi

        report_content+="### Prediction Accuracy (Guessing Game) — Self-Reported\n\n"
        report_content+="| Metric | Value |\n"
        report_content+="|--------|-------|\n"
        if [ "$pred_supported" = "false" ]; then
            report_content+="| Predictions Correct | N/A |\n"
            report_content+="| Predictions Total | N/A |\n"
            report_content+="| Accuracy | N/A |\n\n"
        else
            report_content+="| Predictions Correct | $summary_pred_correct |\n"
            report_content+="| Predictions Total | $summary_pred_total |\n"
            if [ "$summary_pred_total" -gt 0 ]; then
                local calc_pct=$((summary_pred_correct * 100 / summary_pred_total))
                report_content+="| Accuracy | ${calc_pct}% |\n\n"
            else
                report_content+="| Accuracy | N/A |\n\n"
            fi
        fi
        report_content+="_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._\n\n"

        # Refactoring Metrics
        echo -e "  ${CYAN}Refactoring:${NC}"
        echo -e "    Refactorings applied: $summary_refactorings"

        report_content+="### Refactoring Metrics\n\n"
        report_content+="| Metric | Value |\n"
        report_content+="|--------|-------|\n"
        report_content+="| Refactorings Applied | $summary_refactorings |\n\n"

        # TDD Discipline
        echo -e "  ${CYAN}TDD Discipline:${NC}"
        echo -e "    Tests passed immediately (no Green needed): $summary_tests_passed_immediately"

        report_content+="### TDD Discipline\n\n"
        report_content+="| Metric | Value |\n"
        report_content+="|--------|-------|\n"
        report_content+="| Tests Passed Immediately | $summary_tests_passed_immediately |\n\n"
    fi

    # Source code lives next to the report in src/; no need to inline it here.

    # Update metrics.json with analysis results
    if [ -f "$run_dir/metrics.json" ] && command -v jq &> /dev/null; then
        # Ensure all values are valid integers, default to 0
        [[ "$impl_loc" =~ ^[0-9]+$ ]] || impl_loc=0
        [[ "$test_loc" =~ ^[0-9]+$ ]] || test_loc=0
        [[ "$test_count" =~ ^[0-9]+$ ]] || test_count=0
        [[ "$todo_count" =~ ^[0-9]+$ ]] || todo_count=0
        [[ "$total_mass" =~ ^[0-9]+$ ]] || total_mass=0
        [[ "$cov_statements" =~ ^[0-9]+$ ]] || cov_statements=0
        [[ "$cov_branches" =~ ^[0-9]+$ ]] || cov_branches=0
        [[ "$smell_total" =~ ^[0-9]+$ ]] || smell_total=0
        [[ "$smell_complexity" =~ ^[0-9]+$ ]] || smell_complexity=0
        [[ "$smell_duplication" =~ ^[0-9]+$ ]] || smell_duplication=0
        [[ "$smell_magic_numbers" =~ ^[0-9]+$ ]] || smell_magic_numbers=0
        [[ "$smell_code_quality" =~ ^[0-9]+$ ]] || smell_code_quality=0
        [[ "$production_loc" =~ ^[0-9]+$ ]] || production_loc=0
        [[ "$function_count" =~ ^[0-9]+$ ]] || function_count=0
        [[ "$longest_function" =~ ^[0-9]+$ ]] || longest_function=0
        [[ "$avg_loc_per_function" =~ ^[0-9]+(\.[0-9]+)?$ ]] || avg_loc_per_function="0.00"
        [[ "$median_loc_per_function" =~ ^[0-9]+(\.[0-9]+)?$ ]] || median_loc_per_function="0.00"
        [[ "$import_count" =~ ^[0-9]+$ ]] || import_count=0
        [[ "$mccabe_max" =~ ^[0-9]+$ ]] || mccabe_max=0
        [[ "$mccabe_high_count" =~ ^[0-9]+$ ]] || mccabe_high_count=0
        [[ "$mccabe_avg" =~ ^[0-9]+(\.[0-9]+)?$ ]] || mccabe_avg=0
        [[ "$cognitive_max" =~ ^[0-9]+$ ]] || cognitive_max=0
        [[ "$cognitive_high_count" =~ ^[0-9]+$ ]] || cognitive_high_count=0
        [[ "$cognitive_avg" =~ ^[0-9]+(\.[0-9]+)?$ ]] || cognitive_avg=0
        [[ "$unit_count" =~ ^[0-9]+$ ]] || unit_count=0
        [[ "$unit_size_max" =~ ^[0-9]+$ ]] || unit_size_max=0
        [[ "$unit_size_avg" =~ ^[0-9]+(\.[0-9]+)?$ ]] || unit_size_avg=0
        [[ "$unit_size_median" =~ ^[0-9]+(\.[0-9]+)?$ ]] || unit_size_median=0

        # Verification block (for CLI katas with <basename>-verification/)
        # Runs each *.input.json scenario through the CLI defined in
        # runner.json, compares stdout against *.expected.json (canonical
        # JSON via jq -S). Skipped silently for katas without a
        # verification suite.
        local verification_total=0
        local verification_passed=0
        local verification_invoke_failed=0
        # Scenarios whose "output" was a package-manager error rather than
        # anything the agent's CLI produced. See the guard below.
        local verification_pm_failed=0
        # cli_built starts as null (no verification suite present means
        # we have no signal). The block below sets it to true as soon
        # as the suite is detected, and may flip it back to false if
        # every scenario fails to invoke the command.
        local cli_built=null
        local verification_pct="null"

        local kata_basename="$kata"
        for suffix in -prose -user-story -example-mapping -detailed-spec; do
            if [[ "$kata_basename" == *"$suffix" ]]; then
                kata_basename="${kata_basename%$suffix}"
                break
            fi
        done

        local verification_dir="$EXPERIMENTS_DIR/katas/${kata_basename}-verification"
        if [ -d "$verification_dir" ] && [ -f "$verification_dir/runner.json" ] && command -v jq &> /dev/null; then
            local v_command
            local v_timeout
            v_command=$(jq -r '.command' "$verification_dir/runner.json")
            v_timeout=$(jq -r '.timeout_seconds // 30' "$verification_dir/runner.json")
            local prepare_command
            prepare_command=$(jq -r '.prepare_command // empty' "$verification_dir/runner.json")
            if [ -n "$prepare_command" ]; then
                (cd "$run_dir" && bash -c "$prepare_command") >>"$run_dir/verification-prepare.log" 2>&1 || true
            fi
            # Verification suite is present, so we'll have a defined
            # cli_built signal once the loop has run at least once.
            cli_built=true

            # Copy adapter script into run dir if the suite provides one.
            local adapter_file
            adapter_file=$(jq -r '.adapter // empty' "$verification_dir/runner.json")
            if [ -n "$adapter_file" ] && [ -f "$verification_dir/$adapter_file" ]; then
                cp "$verification_dir/$adapter_file" "$run_dir/.verification-adapter.ts"
            fi

            # Ensure tsx is available for adapter execution. Older runs
            # predate the standard pnpm template that included tsx in
            # devDependencies, so install it on demand.
            if [[ "$v_command" == *"tsx"* ]] && [ ! -d "$run_dir/node_modules/tsx" ]; then
                echo -e "  ${YELLOW}tsx missing — installing for verification${NC}"
                local store_dir="$(cd "$run_dir/.." && pwd)/.pnpm-store"
                (cd "$run_dir" && pnpm add -D tsx --store-dir "$store_dir" --prefer-offline --silent 2>&1 | tail -3) || true
            fi

            # Pre-flight: the verification stage shells out to the package
            # manager, so a host pnpm that differs from the container pin
            # produces failures that have nothing to do with the agent's code.
            # The pin is read from the Dockerfile so there is one source of truth.
            # Only the TypeScript stack shells out to pnpm; on the other stacks
            # the warning would be pure noise about an irrelevant tool.
            local pnpm_pin=""
            local pnpm_here=""
            if [ "$stack" = "typescript-vitest" ]; then
                pnpm_pin=$(grep -oE 'pnpm@[0-9]+\.[0-9]+\.[0-9]+' "$EXPERIMENTS_DIR/docker/Dockerfile" 2>/dev/null | head -1 | cut -d@ -f2)
                pnpm_here=$(pnpm --version 2>/dev/null || echo "")
            fi
            if [ -n "$pnpm_pin" ] && [ -n "$pnpm_here" ] && \
               [ "${pnpm_here%%.*}" != "${pnpm_pin%%.*}" ]; then
                echo -e "  ${YELLOW}WARNING: pnpm $pnpm_here here, container pin is $pnpm_pin.${NC}"
                echo -e "  ${YELLOW}Verification may fail for environment reasons. Prefer analyzing in the container.${NC}"
            fi

            : > "$run_dir/verification.log"
            for input_file in "$verification_dir"/scenarios/*.input.json; do
                [ -e "$input_file" ] || break
                verification_total=$((verification_total + 1))
                local expected_file="${input_file%.input.json}.expected.json"
                local scenario_name
                scenario_name=$(basename "$input_file" .input.json)

                local actual
                # `set -e` is global; a non-zero exit from the CLI here
                # would abort the whole analyze run. But a failing CLI
                # is itself a legitimate verification result (e.g. the
                # agent never wrote src/cli.ts) — capture it as
                # exit_code != 0, don't propagate. Disable `set -e`
                # locally so we keep both `actual` and the exit code.
                local exit_code=0
                set +e
                actual=$(cd "$run_dir" && timeout "$v_timeout" bash -c "$v_command" < "$input_file" 2>>"$run_dir/verification.log")
                exit_code=$?
                set -e

                if [ $exit_code -eq 0 ]; then
                    if diff <(echo "$actual" | jq -S .) <(jq -S . "$expected_file") > /dev/null 2>&1; then
                        verification_passed=$((verification_passed + 1))
                        echo "PASS: $scenario_name" >> "$run_dir/verification.log"
                    else
                        echo "FAIL (mismatch): $scenario_name" >> "$run_dir/verification.log"
                    fi
                else
                    echo "FAIL (exit $exit_code): $scenario_name" >> "$run_dir/verification.log"
                    # Distinguish "CLI never started" (no output at all)
                    # from "CLI ran but threw" (some output captured).
                    # The former usually means the entry point doesn't
                    # exist — a hard correctness failure.
                    if [ -z "$actual" ]; then
                        verification_invoke_failed=$((verification_invoke_failed + 1))
                    fi
                    # pnpm prints its own failures to STDOUT, so they land in
                    # $actual and masquerade as CLI output. No agent CLI emits
                    # ERR_PNPM_, so this signature is unambiguous.
                    if echo "$actual" | grep -qE 'ERR_PNPM_|Command failed with exit code [0-9]+: pnpm'; then
                        verification_pm_failed=$((verification_pm_failed + 1))
                    fi
                fi
            done

            if [ $verification_total -gt 0 ]; then
                verification_pct=$(awk "BEGIN {printf \"%.4f\", $verification_passed / $verification_total}")
            fi

            # cli_built reflects whether the agent actually wrote the CLI
            # entry point the verification command invokes — a separate
            # finding from "vitest is red", kept as an orthogonal field so
            # RQs can distinguish internal correctness (tests_passing) from
            # contract fulfilment (cli_built).
            #
            # Ground truth is file existence: parse the entry-point path out
            # of the runner command (e.g. `pnpm exec tsx src/cli.ts` ->
            # src/cli.ts) and check whether it exists in the run dir. The
            # older heuristic — "every scenario failed to produce stdout" —
            # false-positives: a missing src/cli.ts makes tsx print its
            # module-resolution error to stdout, so `actual` is non-empty and
            # verification_invoke_failed never fires, leaving cli_built=true
            # for a run that has no CLI at all. File existence does not have
            # that failure mode.
            local cli_entry
            cli_entry=$(echo "$v_command" | grep -oE '[A-Za-z0-9_./-]+\.(py|ts|js|mjs|cjs)' | head -1)
            local entry_class entry_file
            entry_class=$(jq -r '.entry_class // empty' "$verification_dir/runner.json")
            # A compiled CLI (Rust) is invoked as a binary, so the command
            # names no source file; runner.json then names it explicitly.
            entry_file=$(jq -r '.entry_file // empty' "$verification_dir/runner.json")
            [ -n "$entry_file" ] && cli_entry=$entry_file
            if [ -n "$entry_class" ]; then
                if find "$run_dir/src/main/java" -name "${entry_class}.java" -print -quit 2>/dev/null | grep -q .; then
                    cli_built=true
                else
                    cli_built=false
                    echo -e "${RED}CLI entry class missing: $entry_class${NC}"
                fi
            elif [ -n "$cli_entry" ]; then
                if [ -f "$run_dir/$cli_entry" ]; then
                    cli_built=true
                else
                    cli_built=false
                    echo -e "${RED}CLI entry point missing: $cli_entry not found in run dir${NC}"
                fi
            elif [ "$verification_total" -gt 0 ] && \
                 [ "$verification_invoke_failed" -eq "$verification_total" ]; then
                # Fallback for runners whose command has no parseable entry
                # file: keep the old invocation-side-effect heuristic.
                cli_built=false
                echo -e "${RED}CLI entry point missing (no scenario invoked the command)${NC}"
            fi

            # Harness-failure guard. A scenario producing no stdout is
            # ambiguous on its own: the agent's CLI may be broken, or the
            # package manager may have died before the CLI ever ran. Only the
            # second is an environment fault, and recording it as 0 %
            # correctness is worse than recording nothing — the number is
            # plausible, survives review, and gets quoted into findings.
            # Discriminate on the ERR_PNPM_ signature in what the CLI actually
            # emitted (not the [WARN] lines, which appear even on success).
            # Keying on silence alone would suppress genuine zeros from a CLI
            # that throws; keying on the signature cannot, since no agent CLI
            # produces it.
            # The signature can arrive on either stream depending on the pnpm
            # version: it goes to stdout (captured in $actual, counted as
            # verification_pm_failed) on pnpm 11, and could go to stderr
            # (verification.log) elsewhere. Accept either.
            if [ "$verification_total" -gt 0 ] && \
               { [ "$verification_pm_failed" -eq "$verification_total" ] || \
                 { [ "$verification_invoke_failed" -eq "$verification_total" ] && \
                   grep -qE 'ERR_PNPM_|Command failed with exit code [0-9]+: pnpm' \
                        "$run_dir/verification.log" 2>/dev/null; }; }; then
                echo -e "${RED}Verification could not run: the package manager failed before the CLI.${NC}"
                echo -e "${RED}  pnpm here: ${pnpm_here:-unknown}   container pin: ${pnpm_pin:-unknown}${NC}"
                echo -e "${RED}  All ${verification_total} scenarios returned a package-manager error${NC}"
                echo -e "${RED}  instead of CLI output — an environment fault, not a result.${NC}"
                echo -e "${RED}  metrics.json left UNCHANGED (a 0 here reads as a correctness collapse).${NC}"
                echo -e "${RED}  Re-run this analysis inside the container:${NC}"
                echo -e "${RED}    experiments/reanalyze-in-container.sh $run_dir${NC}"
                exit 3
            fi

            echo -e "${YELLOW}Verification: ${verification_passed}/${verification_total} scenarios passed${NC}"
        fi

        # Map predictions to JSON null when the workflow does not support
        # the Guessing Game (v1/v2). Otherwise emit numeric counts.
        local pred_correct_json="$summary_pred_correct"
        local pred_total_json="$summary_pred_total"
        case "$workflow" in
            v1*|v2*)
                pred_correct_json="null"
                pred_total_json="null"
                ;;
        esac

        # TDD discipline has one source: the phase chain over the stack
        # reporter's event stream, folded in below. The two scripts that used
        # to run here — measure-tdd-rigour.py (cycles from Write/Edit calls)
        # and measure-suite-transitions.py (suite state from transcript text)
        # — measured the same construct from weaker sources and each read zero
        # or wrong somewhere: the first for any model that edits through the
        # shell, the second whenever a bundled type-check landed in the same
        # output as a clean test run. Their columns survive on existing runs
        # under a legacy_ prefix (experiments/migrate-legacy-discipline.py) so
        # old findings stay reproducible; nothing writes them any more.
        # The phase chain's derived metrics, from the stack reporter's event
        # stream. One source for every workflow and harness: no marker, no edit
        # tool, no commit is read, so nothing here can fall silent because a
        # workflow declined to emit something. Empty for runs predating the
        # reporter — see README, "Phase chain metrics".
        local chain_json="{}"
        if [ -f "$EXPERIMENTS_DIR/tdd-report.py" ]; then
            chain_json=$(python3 "$EXPERIMENTS_DIR/tdd-report.py" \
                "$run_dir" --json 2>/dev/null) || chain_json="{}"
            [ -z "$chain_json" ] && chain_json="{}"
        fi

        jq --argjson impl_loc "$impl_loc" \
           --argjson chain "$chain_json" \
           --argjson test_loc "$test_loc" \
           --argjson test_count "$test_count" \
           --argjson todo_count "$todo_count" \
           --argjson total_mass "$total_mass" \
           --argjson tests_passed "$tests_passed" \
           --argjson total_tokens "$summary_total_tokens" \
           --argjson context_util "$summary_context_util" \
           --argjson cycle_count "$summary_cycle_count" \
           --argjson refactorings "$summary_refactorings" \
           --argjson pred_correct "$pred_correct_json" \
           --argjson pred_total "$pred_total_json" \
           --argjson tests_passed_immediately "$summary_tests_passed_immediately" \
           --argjson subagent_tokens "$summary_subagent_tokens" \
           --argjson avg_cycle "$summary_avg_cycle" \
           --argjson avg_red "$summary_avg_red" \
           --argjson avg_green "$summary_avg_green" \
           --argjson avg_refactor "$summary_avg_refactor" \
           --argjson cov_statements "$cov_statements" \
           --argjson cov_branches "$cov_branches" \
           --argjson smell_total "$smell_total" \
           --argjson smell_complexity "$smell_complexity" \
           --argjson smell_duplication "$smell_duplication" \
           --argjson smell_magic_numbers "$smell_magic_numbers" \
           --argjson smell_code_quality "$smell_code_quality" \
           --argjson production_loc "$production_loc" \
           --argjson function_count "$function_count" \
           --argjson longest_function "$longest_function" \
           --argjson avg_loc_per_function "$avg_loc_per_function" \
           --argjson median_loc_per_function "$median_loc_per_function" \
           --argjson import_count "$import_count" \
           --argjson length_source "$length_source" \
           --argjson mccabe_max "$mccabe_max" \
           --argjson mccabe_avg "$mccabe_avg" \
           --argjson mccabe_high_count "$mccabe_high_count" \
           --argjson cognitive_max "$cognitive_max" \
           --argjson cognitive_avg "$cognitive_avg" \
           --argjson cognitive_high_count "$cognitive_high_count" \
           --argjson unit_count "$unit_count" \
           --argjson unit_size_max "$unit_size_max" \
           --argjson unit_size_avg "$unit_size_avg" \
           --argjson unit_size_median "$unit_size_median" \
           --argjson verification_total "$verification_total" \
           --argjson verification_passed "$verification_passed" \
           --argjson verification_pct "$verification_pct" \
           --argjson cli_built "$cli_built" \
           --argjson cost_usd "$summary_cost_usd" \
           '.final_metrics.lines_of_code = $impl_loc |
            .final_metrics.test_lines = $test_loc |
            .final_metrics.tests_total = $test_count |
            .final_metrics.todos_remaining = $todo_count |
            .final_metrics.code_mass = $total_mass |
            .final_metrics.tests_passing = $tests_passed |
            .final_metrics.verification_total = $verification_total |
            .final_metrics.verification_passed = $verification_passed |
            .final_metrics.verification_pct = $verification_pct |
            .final_metrics.cli_built = $cli_built |
            .coverage.statements_pct = $cov_statements |
            .coverage.branches_pct = $cov_branches |
            .code_smells.total = $smell_total |
            .code_smells.complexity = $smell_complexity |
            .code_smells.duplication = $smell_duplication |
            .code_smells.magic_numbers = $smell_magic_numbers |
            .code_smells.code_quality = $smell_code_quality |
            .clean_code.loc = $production_loc |
            .clean_code.functions = $function_count |
            .clean_code.longest_function = $longest_function |
            .clean_code.avg_loc_per_function = $avg_loc_per_function |
            .clean_code.median_loc_per_function = $median_loc_per_function |
            .clean_code.imports = $import_count |
            .clean_code.length_source = $length_source |
            .final_metrics.mccabe_max = $mccabe_max |
            .final_metrics.mccabe_avg = $mccabe_avg |
            .final_metrics.mccabe_high_count = $mccabe_high_count |
            .final_metrics.cognitive_max = $cognitive_max |
            .final_metrics.cognitive_avg = $cognitive_avg |
            .final_metrics.cognitive_high_count = $cognitive_high_count |
            .unit_quality.units = $unit_count |
            .unit_quality.size_max = $unit_size_max |
            .unit_quality.size_avg = $unit_size_avg |
            .unit_quality.size_median = $unit_size_median |
            .summary_metrics.total_tokens = $total_tokens |
            .summary_metrics.context_utilization_pct = $context_util |
            .summary_metrics.predictions_correct = $pred_correct |
            .summary_metrics.predictions_total = $pred_total |
            .summary_metrics.subagent_token_total = $subagent_tokens |
            .summary_metrics.chain_suite_runs = ($chain.suite_runs // null) |
            .summary_metrics.cycles_total = ($chain.cycles_total // null) |
            .summary_metrics.cycles_closed = ($chain.cycles_closed // null) |
            .summary_metrics.test_first_rate = ($chain.test_first_rate // null) |
            .summary_metrics.red_batch_size = ($chain.red_batch_size // null) |
            .summary_metrics.red_batch_max = ($chain.red_batch_max // null) |
            .summary_metrics.red_batch_unmeasurable = ($chain.red_batch_unmeasurable // null) |
            .summary_metrics.green_batch_size = ($chain.green_batch_size // null) |
            .summary_metrics.refactor_events = ($chain.refactor_events // null) |
            .summary_metrics.skip_events = ($chain.skip_events // null) |
            .summary_metrics.refactor_per_cycle = ($chain.refactor_per_cycle // null) |
            .summary_metrics.green_attempts = ($chain.green_attempts // null) |
            .summary_metrics.chain_deviations = ($chain.deviations // null) |
            .summary_metrics.chain_opens_red = (if ($chain | has("opens_red")) then $chain.opens_red else null end) |
            .summary_metrics.chain_ends_green = (if ($chain | has("ends_green")) then $chain.ends_green else null end) |
            .summary_metrics.tdd_discipline = ($chain.tdd_discipline // null) |
            .summary_metrics.tdd_discipline_test_first = ($chain.tdd_discipline_test_first // null) |
            .summary_metrics.tdd_discipline_step = ($chain.tdd_discipline_step // null) |
            .summary_metrics.tdd_discipline_closure = ($chain.tdd_discipline_closure // null) |
            del(.summary_metrics.verification_tests) | del(.summary_metrics.verification_red) |
            .summary_metrics.validation_tests = ($chain.validation_tests // null) |
            .summary_metrics.validation_red = ($chain.validation_red // null) |
            .summary_metrics.tdd_after_cutoff = ($chain.tdd_after_cutoff // null) |
            .summary_metrics.checked_predictions_correct = ($chain.checked_predictions_correct // null) |
            .summary_metrics.checked_predictions_total = ($chain.checked_predictions_total // null) |
            .summary_metrics.checked_predictions_missing = ($chain.checked_predictions_missing // null) |
            .summary_metrics.checked_failures_named = ($chain.checked_failures_named // null) |
            .summary_metrics.checked_failures_total = ($chain.checked_failures_total // null) |
            .summary_metrics.checked_values_correct = ($chain.checked_values_correct // null) |
            .summary_metrics.checked_values_total = ($chain.checked_values_total // null) |
            .summary_metrics.avg_cycle_seconds = $avg_cycle |
            .summary_metrics.avg_red_seconds = $avg_red |
            .summary_metrics.avg_green_seconds = $avg_green |
            .summary_metrics.avg_refactor_seconds = $avg_refactor |
            (if $cost_usd != null then .final_metrics.cost_usd = $cost_usd else . end)' \
           "$run_dir/metrics.json" > "$run_dir/metrics.tmp" && \
        mv "$run_dir/metrics.tmp" "$run_dir/metrics.json"

        echo -e "\n${GREEN}Updated metrics.json with analysis results${NC}"
    fi

    # Save report
    echo -e "$report_content" > "$report_file"
    echo -e "${GREEN}Saved report to: $report_file${NC}"

    # Readable TDD phase chain, derived from the stack reporter's event stream
    # rather than from markers, tool calls or commits — so it reads the same on
    # every workflow and harness. Absent for every run that predates the
    # reporter, which is not an error: no stream, no report, analysis continues.
    if [ -f "$run_dir/tdd-events.jsonl" ] && [ -f "$EXPERIMENTS_DIR/tdd-report.py" ]; then
        if python3 "$EXPERIMENTS_DIR/tdd-report.py" "$run_dir" \
               -o "$run_dir/tdd-report.md" 2>/dev/null; then
            echo -e "${GREEN}Saved TDD phase chain to: $run_dir/tdd-report.md${NC}"
            echo -e "  $(python3 "$EXPERIMENTS_DIR/tdd-report.py" "$run_dir" --chain 2>/dev/null | cut -c1-160)"
        else
            echo -e "${YELLOW}TDD phase chain could not be rendered${NC}"
        fi
    fi

    # Mark the analysis as successfully completed. Reaching this line
    # means every preceding step ran without `set -e` aborting us. If
    # the function exits earlier (jq error, missing tool, ...) this
    # field is not written and the run shows up as analyze_status=null
    # in aggregations — exactly the signal cleanup scripts need to
    # distinguish "analysis ran, no findings" from "analysis crashed".
    if command -v jq &>/dev/null && [ -f "$run_dir/metrics.json" ]; then
        jq '.analyze_status = "ok"' \
           "$run_dir/metrics.json" > "$run_dir/metrics.tmp" && \
        mv "$run_dir/metrics.tmp" "$run_dir/metrics.json"
    fi
}

compare_runs() {
    echo -e "\n${CYAN}Available Runs for Comparison:${NC}"

    local runs=()
    local i=1
    for run in "$RUNS_DIR"/*/; do
        if [ -d "$run" ]; then
            runs+=("$run")
            echo "  $i) $(basename "$run")"
            ((i++))
        fi
    done

    if [ ${#runs[@]} -lt 2 ]; then
        echo -e "${YELLOW}Need at least 2 runs to compare${NC}"
        return
    fi

    echo -e "\n${YELLOW}Select runs to compare (e.g., 1,2,3 or 'all'):${NC} "
    read -r selection

    local indices=()
    if [ "$selection" = "all" ]; then
        # Select all runs
        for i in $(seq 1 ${#runs[@]}); do
            indices+=("$i")
        done
    else
        IFS=',' read -ra indices <<< "$selection"
    fi

    echo -e "\n${BLUE}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}  Comparison Report${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"

    # Collect all run data first
    local run_data=()
    for idx in "${indices[@]}"; do
        idx=$((idx - 1))
        if [ $idx -ge 0 ] && [ $idx -lt ${#runs[@]} ]; then
            local run_dir="${runs[$idx]}"
            local run_name=$(basename "$run_dir")

            # Analyze (also saves individual report)
            analyze_single_run "$run_dir"

            # Extract data
            if [ -f "$run_dir/metrics.json" ] && command -v jq &> /dev/null; then
                local kata=$(jq -r '.kata // "unknown"' "$run_dir/metrics.json")
                local workflow=$(jq -r '.workflow // "unknown"' "$run_dir/metrics.json")
                local model=$(jq -r '.model // "unknown"' "$run_dir/metrics.json")
                local duration=$(jq -r '.duration_seconds // 0' "$run_dir/metrics.json")
                local tests=$(jq -r '.final_metrics.tests_total // 0' "$run_dir/metrics.json")
                local todos=$(jq -r '.final_metrics.todos_remaining // 0' "$run_dir/metrics.json")
                local mass=$(jq -r '.final_metrics.code_mass // 0' "$run_dir/metrics.json")
                local passed=$(jq -r '.final_metrics.tests_passing // false' "$run_dir/metrics.json")
                local started=$(jq -r '.started_at // ""' "$run_dir/metrics.json")
                # New metrics
                local tokens=$(jq -r '.summary_metrics.total_tokens // 0' "$run_dir/metrics.json")
                local ctx_util=$(jq -r '.summary_metrics.context_utilization_pct // 0' "$run_dir/metrics.json")
                local cycles=$(jq -r '.summary_metrics.cycles_closed // .summary_metrics.legacy_cycle_count // 0' "$run_dir/metrics.json")
                local refacts=$(jq -r '.summary_metrics.refactor_events // .summary_metrics.legacy_refactorings_applied // 0' "$run_dir/metrics.json")
                local pred_c=$(jq -r '.summary_metrics.predictions_correct // 0' "$run_dir/metrics.json")
                local pred_t=$(jq -r '.summary_metrics.predictions_total // 0' "$run_dir/metrics.json")
                local immed=$(jq -r '.summary_metrics.skip_events // .summary_metrics.legacy_tests_passed_immediately // 0' "$run_dir/metrics.json")
                # Coverage metrics (statements and branches only)
                local cov_statements=$(jq -r '.coverage.statements_pct // 0' "$run_dir/metrics.json")
                local cov_branches=$(jq -r '.coverage.branches_pct // 0' "$run_dir/metrics.json")
                # Code smell metrics
                local smell_total=$(jq -r '.code_smells.total // 0' "$run_dir/metrics.json")
                # Clean code metrics
                local production_loc=$(jq -r '.clean_code.loc // 0' "$run_dir/metrics.json")
                local function_count=$(jq -r '.clean_code.functions // 0' "$run_dir/metrics.json")
                local longest_function=$(jq -r '.clean_code.longest_function // 0' "$run_dir/metrics.json")

                # Store as: kata|workflow|run_name|duration|tests|todos|mass|passed|started|tokens|ctx_util|cycles|refacts|pred_c|pred_t|immed|cov_statements|cov_branches|smell_total|production_loc|function_count|longest_function|model
                run_data+=("${kata}|${workflow}|${run_name}|${duration}|${tests}|${todos}|${mass}|${passed}|${started}|${tokens}|${ctx_util}|${cycles}|${refacts}|${pred_c}|${pred_t}|${immed}|${cov_statements}|${cov_branches}|${smell_total}|${production_loc}|${function_count}|${longest_function}|${model}")
            fi
        fi
    done

    # Generate comparison report with grouped tables
    generate_grouped_report "${run_data[@]}"
}

# Calculate standard deviation (integer approximation)
# Usage: calc_stddev value1 value2 value3 ...
# For large numbers (tokens), uses scaling to avoid integer overflow
calc_stddev() {
    local values=("$@")
    local count=${#values[@]}

    if [ $count -lt 2 ]; then
        echo "0"
        return
    fi

    # Calculate mean
    local sum=0
    local valid_count=0
    for val in "${values[@]}"; do
        if [[ "$val" =~ ^[0-9]+$ ]]; then
            sum=$((sum + val))
            valid_count=$((valid_count + 1))
        fi
    done

    if [ $valid_count -lt 2 ]; then
        echo "0"
        return
    fi

    local mean=$((sum / valid_count))

    # Check if values are large (> 100000) - use scaling to avoid overflow
    local scale=1
    if [ $mean -gt 100000 ]; then
        scale=1000
    elif [ $mean -gt 10000 ]; then
        scale=100
    elif [ $mean -gt 1000 ]; then
        scale=10
    fi

    # Calculate sum of squared differences (with scaling for large numbers)
    local sq_diff_sum=0
    for val in "${values[@]}"; do
        if [[ "$val" =~ ^[0-9]+$ ]]; then
            local diff=$(( (val - mean) / scale ))
            sq_diff_sum=$((sq_diff_sum + diff * diff))
        fi
    done

    # Variance (scaled)
    local variance=$((sq_diff_sum / valid_count))

    if [ $variance -eq 0 ]; then
        echo "0"
        return
    fi

    # Integer square root using binary search (safer than Newton's method)
    local low=0
    local high=$variance
    local mid=0
    local result=0

    while [ $low -le $high ]; do
        mid=$(( (low + high) / 2 ))
        local sq=$((mid * mid))
        if [ $sq -eq $variance ]; then
            result=$mid
            break
        elif [ $sq -lt $variance ]; then
            result=$mid
            low=$((mid + 1))
        else
            high=$((mid - 1))
        fi
    done

    # Unscale the result
    echo $((result * scale))
}

# Generate report with separate tables per kata, sorted by workflow
generate_grouped_report() {
    local run_data=("$@")
    local comparison_file="$RUNS_DIR/comparison-$(date +%Y%m%d-%H%M%S).md"

    local report_content="# Experiment Comparison Report\n\n"
    report_content+="Generated: $(date -Iseconds)\n\n"

    # Get unique katas (sorted)
    local katas=()
    for entry in "${run_data[@]}"; do
        local kata=$(echo "$entry" | cut -d'|' -f1)
        if [[ ! " ${katas[*]} " =~ " ${kata} " ]]; then
            katas+=("$kata")
        fi
    done
    IFS=$'\n' katas=($(sort <<< "${katas[*]}")); unset IFS

    # Generate table for each kata
    for kata in "${katas[@]}"; do
        report_content+="## Kata: ${kata}\n\n"

        # Main metrics table
        report_content+="### Core Metrics\n\n"
        report_content+="| Workflow | Model | Run | Duration | Tests | Mass | Passed |\n"
        report_content+="|----------|-------|-----|----------|-------|------|--------|\n"

        # Filter and sort entries for this kata by workflow, then by model, then by timestamp
        local kata_entries=()
        for entry in "${run_data[@]}"; do
            local entry_kata=$(echo "$entry" | cut -d'|' -f1)
            if [ "$entry_kata" = "$kata" ]; then
                kata_entries+=("$entry")
            fi
        done

        # Sort by workflow (field 2), then by model (field 23), then by started timestamp (field 9)
        IFS=$'\n' sorted_entries=($(for e in "${kata_entries[@]}"; do echo "$e"; done | sort -t'|' -k2,2 -k23,23 -k9,9)); unset IFS

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local duration=$(echo "$entry" | cut -d'|' -f4)
            local tests=$(echo "$entry" | cut -d'|' -f5)
            local mass=$(echo "$entry" | cut -d'|' -f7)
            local passed=$(echo "$entry" | cut -d'|' -f8)
            local model=$(echo "$entry" | cut -d'|' -f23)

            local passed_icon="❌"
            if [ "$passed" = "true" ]; then
                passed_icon="✅"
            fi

            report_content+="| ${workflow} | ${model} | ${run_name} | ${duration}s | ${tests} | ${mass} | ${passed_icon} |\n"
        done

        # Token & Context table
        report_content+="\n### Token Usage & Context\n\n"
        report_content+="| Workflow | Model | Run | Tokens | Ctx Util | Cycles |\n"
        report_content+="|----------|-------|-----|--------|----------|--------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local tokens=$(echo "$entry" | cut -d'|' -f10)
            local ctx_util=$(echo "$entry" | cut -d'|' -f11)
            local cycles=$(echo "$entry" | cut -d'|' -f12)
            local model=$(echo "$entry" | cut -d'|' -f23)

            report_content+="| ${workflow} | ${model} | ${run_name} | ${tokens} | ${ctx_util}% | ${cycles} |\n"
        done

        # TDD Discipline table
        report_content+="\n### TDD Discipline\n\n"
        report_content+="| Workflow | Model | Run | Refactorings | Pred Accuracy | Tests Immed |\n"
        report_content+="|----------|-------|-----|--------------|---------------|-------------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local refacts=$(echo "$entry" | cut -d'|' -f13)
            local pred_c=$(echo "$entry" | cut -d'|' -f14)
            local pred_t=$(echo "$entry" | cut -d'|' -f15)
            local immed=$(echo "$entry" | cut -d'|' -f16)
            local model=$(echo "$entry" | cut -d'|' -f23)

            local pred_str="N/A"
            if [[ "$pred_t" =~ ^[0-9]+$ ]] && [ "$pred_t" -gt 0 ]; then
                pred_str="${pred_c}/${pred_t}"
            fi

            report_content+="| ${workflow} | ${model} | ${run_name} | ${refacts} | ${pred_str} | ${immed} |\n"
        done

        # Coverage table
        report_content+="\n### Coverage\n\n"
        report_content+="| Workflow | Model | Run | Statements | Branches |\n"
        report_content+="|----------|-------|-----|------------|----------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local cov_statements=$(echo "$entry" | cut -d'|' -f17)
            local cov_branches=$(echo "$entry" | cut -d'|' -f18)
            local model=$(echo "$entry" | cut -d'|' -f23)

            [[ "$cov_statements" =~ ^[0-9]+$ ]] || cov_statements=0
            [[ "$cov_branches" =~ ^[0-9]+$ ]] || cov_branches=0

            report_content+="| ${workflow} | ${model} | ${run_name} | ${cov_statements}% | ${cov_branches}% |\n"
        done

        # Code Smells table
        report_content+="\n### Code Smells\n\n"
        report_content+="| Workflow | Model | Run | Total Smells |\n"
        report_content+="|----------|-------|-----|-------------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local smell_total=$(echo "$entry" | cut -d'|' -f19)
            local model=$(echo "$entry" | cut -d'|' -f23)

            [[ "$smell_total" =~ ^[0-9]+$ ]] || smell_total=0

            report_content+="| ${workflow} | ${model} | ${run_name} | ${smell_total} |\n"
        done

        # Clean Code table
        report_content+="\n### Clean Code Metrics\n\n"
        report_content+="| Workflow | Model | Run | LOC | Functions | LOC/Func | Longest Func |\n"
        report_content+="|----------|-------|-----|-----|-----------|----------|-------------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local production_loc=$(echo "$entry" | cut -d'|' -f20)
            local function_count=$(echo "$entry" | cut -d'|' -f21)
            local longest_function=$(echo "$entry" | cut -d'|' -f22)
            local model=$(echo "$entry" | cut -d'|' -f23)

            [[ "$production_loc" =~ ^[0-9]+$ ]] || production_loc=0
            [[ "$function_count" =~ ^[0-9]+$ ]] || function_count=0
            [[ "$longest_function" =~ ^[0-9]+$ ]] || longest_function=0

            local loc_per_function=0
            [ "$function_count" -gt 0 ] && loc_per_function=$((production_loc / function_count))

            report_content+="| ${workflow} | ${model} | ${run_name} | ${production_loc} | ${function_count} | ${loc_per_function} | ${longest_function} |\n"
        done

        # Get unique workflow+model combinations for this kata (used as grouping key for statistics)
        local wf_models=()
        for entry in "${kata_entries[@]}"; do
            local wf=$(echo "$entry" | cut -d'|' -f2)
            local mdl=$(echo "$entry" | cut -d'|' -f23)
            local wfm="${wf}|${mdl}"
            if [[ ! " ${wf_models[*]} " =~ " ${wfm} " ]]; then
                wf_models+=("$wfm")
            fi
        done
        IFS=$'\n' wf_models=($(sort <<< "${wf_models[*]}")); unset IFS

        # Collect all metrics per workflow+model for statistics
        declare -A wf_count wf_passed_count
        declare -A wf_durations wf_masses wf_tokens wf_ctx_utils wf_cycles wf_refacts wf_pred_c wf_pred_t wf_immeds wf_smells

        for wfm in "${wf_models[@]}"; do
            wf_count[$wfm]=0
            wf_passed_count[$wfm]=0
            wf_durations[$wfm]=""
            wf_masses[$wfm]=""
            wf_tokens[$wfm]=""
            wf_ctx_utils[$wfm]=""
            wf_cycles[$wfm]=""
            wf_refacts[$wfm]=""
            wf_pred_c[$wfm]=0
            wf_pred_t[$wfm]=0
            wf_immeds[$wfm]=""
            wf_cov_statements[$wfm]=""
            wf_cov_branches[$wfm]=""
            wf_smells[$wfm]=""
            wf_production_loc[$wfm]=""
            wf_function_count[$wfm]=""
            wf_longest_function[$wfm]=""
        done

        for entry in "${kata_entries[@]}"; do
            local wf=$(echo "$entry" | cut -d'|' -f2)
            local mdl=$(echo "$entry" | cut -d'|' -f23)
            local wfm="${wf}|${mdl}"
            local dur=$(echo "$entry" | cut -d'|' -f4)
            local mss=$(echo "$entry" | cut -d'|' -f7)
            local psd=$(echo "$entry" | cut -d'|' -f8)
            local tok=$(echo "$entry" | cut -d'|' -f10)
            local ctx=$(echo "$entry" | cut -d'|' -f11)
            local cyc=$(echo "$entry" | cut -d'|' -f12)
            local ref=$(echo "$entry" | cut -d'|' -f13)
            local pc=$(echo "$entry" | cut -d'|' -f14)
            local pt=$(echo "$entry" | cut -d'|' -f15)
            local imm=$(echo "$entry" | cut -d'|' -f16)
            local covs=$(echo "$entry" | cut -d'|' -f17)
            local covb=$(echo "$entry" | cut -d'|' -f18)
            local sml=$(echo "$entry" | cut -d'|' -f19)
            local loc_value=$(echo "$entry" | cut -d'|' -f20)
            local func_value=$(echo "$entry" | cut -d'|' -f21)
            local longest_value=$(echo "$entry" | cut -d'|' -f22)

            wf_count[$wfm]=$((${wf_count[$wfm]} + 1))
            [ "$psd" = "true" ] && wf_passed_count[$wfm]=$((${wf_passed_count[$wfm]} + 1))

            [[ "$dur" =~ ^[0-9]+$ ]] && wf_durations[$wfm]="${wf_durations[$wfm]} $dur"
            [[ "$mss" =~ ^[0-9]+$ ]] && wf_masses[$wfm]="${wf_masses[$wfm]} $mss"
            [[ "$tok" =~ ^[0-9]+$ ]] && wf_tokens[$wfm]="${wf_tokens[$wfm]} $tok"
            [[ "$ctx" =~ ^[0-9]+$ ]] && wf_ctx_utils[$wfm]="${wf_ctx_utils[$wfm]} $ctx"
            [[ "$cyc" =~ ^[0-9]+$ ]] && wf_cycles[$wfm]="${wf_cycles[$wfm]} $cyc"
            [[ "$ref" =~ ^[0-9]+$ ]] && wf_refacts[$wfm]="${wf_refacts[$wfm]} $ref"
            [[ "$pc" =~ ^[0-9]+$ ]] && wf_pred_c[$wfm]=$((${wf_pred_c[$wfm]} + pc))
            [[ "$covs" =~ ^[0-9]+$ ]] && wf_cov_statements[$wfm]="${wf_cov_statements[$wfm]} $covs"
            [[ "$covb" =~ ^[0-9]+$ ]] && wf_cov_branches[$wfm]="${wf_cov_branches[$wfm]} $covb"
            [[ "$pt" =~ ^[0-9]+$ ]] && wf_pred_t[$wfm]=$((${wf_pred_t[$wfm]} + pt))
            [[ "$imm" =~ ^[0-9]+$ ]] && wf_immeds[$wfm]="${wf_immeds[$wfm]} $imm"
            [[ "$sml" =~ ^[0-9]+$ ]] && wf_smells[$wfm]="${wf_smells[$wfm]} $sml"
            [[ "$loc_value" =~ ^[0-9]+$ ]] && wf_production_loc[$wfm]="${wf_production_loc[$wfm]} $loc_value"
            [[ "$func_value" =~ ^[0-9]+$ ]] && wf_function_count[$wfm]="${wf_function_count[$wfm]} $func_value"
            [[ "$longest_value" =~ ^[0-9]+$ ]] && wf_longest_function[$wfm]="${wf_longest_function[$wfm]} $longest_value"
        done

        # Statistics Table 1: Core Metrics
        report_content+="\n### Statistics: Core Metrics\n\n"
        report_content+="| Workflow | Model | Runs | Avg Duration | σ Duration | Avg Mass | σ Mass | Success Rate |\n"
        report_content+="|----------|-------|------|--------------|------------|----------|--------|-------------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local durs=(${wf_durations[$wfm]})
                local msss=(${wf_masses[$wfm]})

                local sum_dur=0; for v in "${durs[@]}"; do sum_dur=$((sum_dur + v)); done
                local sum_mss=0; for v in "${msss[@]}"; do sum_mss=$((sum_mss + v)); done

                local avg_dur=$((sum_dur / cnt))
                local avg_mss=$((sum_mss / cnt))
                local success_rate=$((${wf_passed_count[$wfm]} * 100 / cnt))

                local stddev_dur=$(calc_stddev "${durs[@]}")
                local stddev_mss=$(calc_stddev "${msss[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_dur}s | ±${stddev_dur}s | ${avg_mss} | ±${stddev_mss} | ${success_rate}% |\n"
            fi
        done

        # Statistics Table 2: Token Usage & Context
        report_content+="\n### Statistics: Token Usage & Context\n\n"
        report_content+="| Workflow | Model | Runs | Avg Tokens | σ Tokens | Avg Ctx Util | σ Ctx Util | Avg Cycles | σ Cycles |\n"
        report_content+="|----------|-------|------|------------|----------|--------------|------------|------------|----------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local toks=(${wf_tokens[$wfm]})
                local ctxs=(${wf_ctx_utils[$wfm]})
                local cycs=(${wf_cycles[$wfm]})

                local sum_tok=0; for v in "${toks[@]}"; do sum_tok=$((sum_tok + v)); done
                local sum_ctx=0; for v in "${ctxs[@]}"; do sum_ctx=$((sum_ctx + v)); done
                local sum_cyc=0; for v in "${cycs[@]}"; do sum_cyc=$((sum_cyc + v)); done

                local avg_tok=0; [ ${#toks[@]} -gt 0 ] && avg_tok=$((sum_tok / ${#toks[@]}))
                local avg_ctx=0; [ ${#ctxs[@]} -gt 0 ] && avg_ctx=$((sum_ctx / ${#ctxs[@]}))
                local avg_cyc=0; [ ${#cycs[@]} -gt 0 ] && avg_cyc=$((sum_cyc / ${#cycs[@]}))

                local stddev_tok=$(calc_stddev "${toks[@]}")
                local stddev_ctx=$(calc_stddev "${ctxs[@]}")
                local stddev_cyc=$(calc_stddev "${cycs[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_tok} | ±${stddev_tok} | ${avg_ctx}% | ±${stddev_ctx}% | ${avg_cyc} | ±${stddev_cyc} |\n"
            fi
        done

        # Statistics Table 3: TDD Discipline
        report_content+="\n### Statistics: TDD Discipline\n\n"
        report_content+="| Workflow | Model | Runs | Avg Refactorings | σ Refactorings | Pred Accuracy | Avg Tests Immed | σ Tests Immed |\n"
        report_content+="|----------|-------|------|------------------|----------------|---------------|-----------------|---------------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local refs=(${wf_refacts[$wfm]})
                local imms=(${wf_immeds[$wfm]})
                local pred_c_total=${wf_pred_c[$wfm]}
                local pred_t_total=${wf_pred_t[$wfm]}

                local sum_ref=0; for v in "${refs[@]}"; do sum_ref=$((sum_ref + v)); done
                local sum_imm=0; for v in "${imms[@]}"; do sum_imm=$((sum_imm + v)); done

                local avg_ref=0; [ ${#refs[@]} -gt 0 ] && avg_ref=$((sum_ref / ${#refs[@]}))
                local avg_imm=0; [ ${#imms[@]} -gt 0 ] && avg_imm=$((sum_imm / ${#imms[@]}))

                local stddev_ref=$(calc_stddev "${refs[@]}")
                local stddev_imm=$(calc_stddev "${imms[@]}")

                local pred_str="N/A"
                if [ $pred_t_total -gt 0 ]; then
                    local pred_pct=$((pred_c_total * 100 / pred_t_total))
                    pred_str="${pred_c_total}/${pred_t_total} (${pred_pct}%)"
                fi

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_ref} | ±${stddev_ref} | ${pred_str} | ${avg_imm} | ±${stddev_imm} |\n"
            fi
        done

        # Statistics Table 4: Coverage
        report_content+="\n### Statistics: Coverage\n\n"
        report_content+="| Workflow | Model | Runs | Avg Statements | σ Statements | Avg Branches | σ Branches |\n"
        report_content+="|----------|-------|------|----------------|--------------|--------------|------------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local covss=(${wf_cov_statements[$wfm]})
                local covbs=(${wf_cov_branches[$wfm]})

                local sum_covs=0; for v in "${covss[@]}"; do sum_covs=$((sum_covs + v)); done
                local sum_covb=0; for v in "${covbs[@]}"; do sum_covb=$((sum_covb + v)); done

                local avg_covs=0; [ ${#covss[@]} -gt 0 ] && avg_covs=$((sum_covs / ${#covss[@]}))
                local avg_covb=0; [ ${#covbs[@]} -gt 0 ] && avg_covb=$((sum_covb / ${#covbs[@]}))

                local stddev_covs=$(calc_stddev "${covss[@]}")
                local stddev_covb=$(calc_stddev "${covbs[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_covs}% | ±${stddev_covs}% | ${avg_covb}% | ±${stddev_covb}% |\n"
            fi
        done

        # Statistics Table 5: Code Smells
        report_content+="\n### Statistics: Code Smells\n\n"
        report_content+="| Workflow | Model | Runs | Avg Smells | σ Smells |\n"
        report_content+="|----------|-------|------|------------|----------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local smls=(${wf_smells[$wfm]})

                local sum_sml=0; for v in "${smls[@]}"; do sum_sml=$((sum_sml + v)); done

                local avg_sml=0; [ ${#smls[@]} -gt 0 ] && avg_sml=$((sum_sml / ${#smls[@]}))

                local stddev_sml=$(calc_stddev "${smls[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_sml} | ±${stddev_sml} |\n"
            fi
        done

        # Statistics Table 6: Clean Code
        report_content+="\n### Statistics: Clean Code\n\n"
        report_content+="| Workflow | Model | Runs | Avg LOC | σ LOC | Avg Functions | Avg LOC/Func | Avg Longest Func |\n"
        report_content+="|----------|-------|------|---------|-------|---------------|--------------|------------------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local loc_values=(${wf_production_loc[$wfm]})
                local func_values=(${wf_function_count[$wfm]})
                local longest_values=(${wf_longest_function[$wfm]})

                local sum_ccloc=0; for v in "${loc_values[@]}"; do sum_ccloc=$((sum_ccloc + v)); done
                local sum_ccfunc=0; for v in "${func_values[@]}"; do sum_ccfunc=$((sum_ccfunc + v)); done
                local sum_cclongest=0; for v in "${longest_values[@]}"; do sum_cclongest=$((sum_cclongest + v)); done

                local avg_ccloc=0; [ ${#loc_values[@]} -gt 0 ] && avg_ccloc=$((sum_ccloc / ${#loc_values[@]}))
                local avg_ccfunc=0; [ ${#func_values[@]} -gt 0 ] && avg_ccfunc=$((sum_ccfunc / ${#func_values[@]}))
                local avg_cclongest=0; [ ${#longest_values[@]} -gt 0 ] && avg_cclongest=$((sum_cclongest / ${#longest_values[@]}))

                local avg_loc_per_func=0
                [ "$avg_ccfunc" -gt 0 ] && avg_loc_per_func=$((avg_ccloc / avg_ccfunc))

                local stddev_ccloc=$(calc_stddev "${loc_values[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_ccloc} | ±${stddev_ccloc} | ${avg_ccfunc} | ${avg_loc_per_func} | ${avg_cclongest} |\n"
            fi
        done

        report_content+="\n"
    done

    report_content+="## Metrics Legend\n\n"
    report_content+="| Metric | Description |\n"
    report_content+="|--------|-------------|\n"
    report_content+="| Model | Model configuration (opus, opus-no-thinking, sonnet, sonnet-no-thinking) |\n"
    report_content+="| Duration | Total experiment time in seconds |\n"
    report_content+="| Mass | APP (Absolute Priority Premise) code complexity score |\n"
    report_content+="| Tokens | Total tokens consumed by the AI |\n"
    report_content+="| Ctx Util | Final context window utilization percentage |\n"
    report_content+="| Cycles | Number of TDD Red-Green-Refactor cycles |\n"
    report_content+="| Refactorings | Number of refactorings applied |\n"
    report_content+="| Pred Accuracy | Prediction accuracy in Red phase (correct/total) |\n"
    report_content+="| Tests Immed | Tests that passed immediately (indicates over-implementation) |\n"
    report_content+="| Statements | Statement coverage percentage |\n"
    report_content+="| Branches | Branch coverage percentage |\n"
    report_content+="| Smells | Total code smells detected by ESLint (complexity, duplication, magic numbers, code quality) |\n"
    report_content+="| LOC | Lines of code (non-blank, non-comment) |\n"
    report_content+="| Functions | Number of functions in implementation |\n"
    report_content+="| LOC/Func | Average lines of code per function |\n"
    report_content+="| Longest Func | Lines of code in longest function |\n"
    report_content+="| σ (Sigma) | Standard deviation - lower = more consistent |\n\n"

    report_content+="## Notes\n\n"
    report_content+="- Tables are grouped by **Kata** (experiments are only comparable within the same kata)\n"
    report_content+="- Within each kata, runs are sorted by **Workflow**, then by **Model**, then by **timestamp**\n"
    report_content+="- Statistics are grouped by **Workflow + Model** combination\n"
    report_content+="- Individual analysis reports are saved in each run directory\n"

    echo -e "$report_content" > "$comparison_file"
    echo -e "\n${GREEN}Saved comparison report to: $comparison_file${NC}"
}

analyze_all() {
    echo -e "\n${CYAN}Analyzing all runs...${NC}"

    # Collect all run data
    local run_data=()

    for run in "$RUNS_DIR"/*/; do
        if [ -d "$run" ]; then
            analyze_single_run "$run"

            # Collect data
            if [ -f "$run/metrics.json" ] && command -v jq &> /dev/null; then
                local run_name=$(basename "$run")
                local kata=$(jq -r '.kata // "unknown"' "$run/metrics.json")
                local workflow=$(jq -r '.workflow // "unknown"' "$run/metrics.json")
                local model=$(jq -r '.model // "unknown"' "$run/metrics.json")
                local duration=$(jq -r '.duration_seconds // 0' "$run/metrics.json")
                local tests=$(jq -r '.final_metrics.tests_total // 0' "$run/metrics.json")
                local todos=$(jq -r '.final_metrics.todos_remaining // 0' "$run/metrics.json")
                local mass=$(jq -r '.final_metrics.code_mass // 0' "$run/metrics.json")
                local passed=$(jq -r '.final_metrics.tests_passing // false' "$run/metrics.json")
                local started=$(jq -r '.started_at // ""' "$run/metrics.json")
                # New metrics
                local tokens=$(jq -r '.summary_metrics.total_tokens // 0' "$run/metrics.json")
                local ctx_util=$(jq -r '.summary_metrics.context_utilization_pct // 0' "$run/metrics.json")
                local cycles=$(jq -r '.summary_metrics.cycles_closed // .summary_metrics.legacy_cycle_count // 0' "$run/metrics.json")
                local refacts=$(jq -r '.summary_metrics.refactor_events // .summary_metrics.legacy_refactorings_applied // 0' "$run/metrics.json")
                local pred_c=$(jq -r '.summary_metrics.predictions_correct // 0' "$run/metrics.json")
                local pred_t=$(jq -r '.summary_metrics.predictions_total // 0' "$run/metrics.json")
                local immed=$(jq -r '.summary_metrics.skip_events // .summary_metrics.legacy_tests_passed_immediately // 0' "$run/metrics.json")
                # Coverage metrics (statements and branches only)
                local cov_statements=$(jq -r '.coverage.statements_pct // 0' "$run/metrics.json")
                local cov_branches=$(jq -r '.coverage.branches_pct // 0' "$run/metrics.json")
                # Code smell metrics
                local smell_total=$(jq -r '.code_smells.total // 0' "$run/metrics.json")
                # Clean code metrics
                local production_loc=$(jq -r '.clean_code.loc // 0' "$run/metrics.json")
                local function_count=$(jq -r '.clean_code.functions // 0' "$run/metrics.json")
                local longest_function=$(jq -r '.clean_code.longest_function // 0' "$run/metrics.json")

                run_data+=("${kata}|${workflow}|${run_name}|${duration}|${tests}|${todos}|${mass}|${passed}|${started}|${tokens}|${ctx_util}|${cycles}|${refacts}|${pred_c}|${pred_t}|${immed}|${cov_statements}|${cov_branches}|${smell_total}|${production_loc}|${function_count}|${longest_function}|${model}")
            fi

            echo ""
        fi
    done

    # Generate grouped report
    local all_report="$RUNS_DIR/all-runs-analysis-$(date +%Y%m%d-%H%M%S).md"

    local report_content="# All Experiments Analysis\n\n"
    report_content+="Generated: $(date -Iseconds)\n\n"
    report_content+="Total runs analyzed: ${#run_data[@]}\n\n"

    # Get unique katas (sorted)
    local katas=()
    for entry in "${run_data[@]}"; do
        local kata=$(echo "$entry" | cut -d'|' -f1)
        if [[ ! " ${katas[*]} " =~ " ${kata} " ]]; then
            katas+=("$kata")
        fi
    done
    IFS=$'\n' katas=($(sort <<< "${katas[*]}")); unset IFS

    # Generate table for each kata
    for kata in "${katas[@]}"; do
        report_content+="## Kata: ${kata}\n\n"

        # Filter entries for this kata
        local kata_entries=()
        for entry in "${run_data[@]}"; do
            local entry_kata=$(echo "$entry" | cut -d'|' -f1)
            if [ "$entry_kata" = "$kata" ]; then
                kata_entries+=("$entry")
            fi
        done

        # Sort by workflow, then by model, then by timestamp
        IFS=$'\n' sorted_entries=($(for e in "${kata_entries[@]}"; do echo "$e"; done | sort -t'|' -k2,2 -k23,23 -k9,9)); unset IFS

        # Main metrics table
        report_content+="### Core Metrics\n\n"
        report_content+="| Workflow | Model | Run | Duration | Tests | Mass | Passed |\n"
        report_content+="|----------|-------|-----|----------|-------|------|--------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local duration=$(echo "$entry" | cut -d'|' -f4)
            local tests=$(echo "$entry" | cut -d'|' -f5)
            local mass=$(echo "$entry" | cut -d'|' -f7)
            local passed=$(echo "$entry" | cut -d'|' -f8)
            local model=$(echo "$entry" | cut -d'|' -f23)

            local passed_icon="❌"
            if [ "$passed" = "true" ]; then
                passed_icon="✅"
            fi

            report_content+="| ${workflow} | ${model} | ${run_name} | ${duration}s | ${tests} | ${mass} | ${passed_icon} |\n"
        done

        # Token & Context table
        report_content+="\n### Token Usage & Context\n\n"
        report_content+="| Workflow | Model | Run | Tokens | Ctx Util | Cycles |\n"
        report_content+="|----------|-------|-----|--------|----------|--------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local tokens=$(echo "$entry" | cut -d'|' -f10)
            local ctx_util=$(echo "$entry" | cut -d'|' -f11)
            local cycles=$(echo "$entry" | cut -d'|' -f12)
            local model=$(echo "$entry" | cut -d'|' -f23)

            report_content+="| ${workflow} | ${model} | ${run_name} | ${tokens} | ${ctx_util}% | ${cycles} |\n"
        done

        # TDD Discipline table
        report_content+="\n### TDD Discipline\n\n"
        report_content+="| Workflow | Model | Run | Refactorings | Pred Accuracy | Tests Immed |\n"
        report_content+="|----------|-------|-----|--------------|---------------|-------------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local refacts=$(echo "$entry" | cut -d'|' -f13)
            local pred_c=$(echo "$entry" | cut -d'|' -f14)
            local pred_t=$(echo "$entry" | cut -d'|' -f15)
            local immed=$(echo "$entry" | cut -d'|' -f16)
            local model=$(echo "$entry" | cut -d'|' -f23)

            local pred_str="N/A"
            if [[ "$pred_t" =~ ^[0-9]+$ ]] && [ "$pred_t" -gt 0 ]; then
                pred_str="${pred_c}/${pred_t}"
            fi

            report_content+="| ${workflow} | ${model} | ${run_name} | ${refacts} | ${pred_str} | ${immed} |\n"
        done

        # Coverage table
        report_content+="\n### Coverage\n\n"
        report_content+="| Workflow | Model | Run | Statements | Branches |\n"
        report_content+="|----------|-------|-----|------------|----------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local cov_statements=$(echo "$entry" | cut -d'|' -f17)
            local cov_branches=$(echo "$entry" | cut -d'|' -f18)
            local model=$(echo "$entry" | cut -d'|' -f23)

            [[ "$cov_statements" =~ ^[0-9]+$ ]] || cov_statements=0
            [[ "$cov_branches" =~ ^[0-9]+$ ]] || cov_branches=0

            report_content+="| ${workflow} | ${model} | ${run_name} | ${cov_statements}% | ${cov_branches}% |\n"
        done

        # Code Smells table
        report_content+="\n### Code Smells\n\n"
        report_content+="| Workflow | Model | Run | Total Smells |\n"
        report_content+="|----------|-------|-----|-------------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local smell_total=$(echo "$entry" | cut -d'|' -f19)
            local model=$(echo "$entry" | cut -d'|' -f23)

            [[ "$smell_total" =~ ^[0-9]+$ ]] || smell_total=0

            report_content+="| ${workflow} | ${model} | ${run_name} | ${smell_total} |\n"
        done

        # Clean Code table
        report_content+="\n### Clean Code Metrics\n\n"
        report_content+="| Workflow | Model | Run | LOC | Functions | LOC/Func | Longest Func |\n"
        report_content+="|----------|-------|-----|-----|-----------|----------|-------------|\n"

        for entry in "${sorted_entries[@]}"; do
            local workflow=$(echo "$entry" | cut -d'|' -f2)
            local run_name=$(echo "$entry" | cut -d'|' -f3)
            local production_loc=$(echo "$entry" | cut -d'|' -f20)
            local function_count=$(echo "$entry" | cut -d'|' -f21)
            local longest_function=$(echo "$entry" | cut -d'|' -f22)
            local model=$(echo "$entry" | cut -d'|' -f23)

            [[ "$production_loc" =~ ^[0-9]+$ ]] || production_loc=0
            [[ "$function_count" =~ ^[0-9]+$ ]] || function_count=0
            [[ "$longest_function" =~ ^[0-9]+$ ]] || longest_function=0

            local loc_per_function=0
            [ "$function_count" -gt 0 ] && loc_per_function=$((production_loc / function_count))

            report_content+="| ${workflow} | ${model} | ${run_name} | ${production_loc} | ${function_count} | ${loc_per_function} | ${longest_function} |\n"
        done

        # Get unique workflow+model combinations for this kata
        local wf_models=()
        for entry in "${kata_entries[@]}"; do
            local wf=$(echo "$entry" | cut -d'|' -f2)
            local mdl=$(echo "$entry" | cut -d'|' -f23)
            local wfm="${wf}|${mdl}"
            if [[ ! " ${wf_models[*]} " =~ " ${wfm} " ]]; then
                wf_models+=("$wfm")
            fi
        done
        IFS=$'\n' wf_models=($(sort <<< "${wf_models[*]}")); unset IFS

        # Collect all metrics per workflow+model for statistics
        declare -A wf_count wf_passed_count
        declare -A wf_durations wf_masses wf_tokens wf_ctx_utils wf_cycles wf_refacts wf_pred_c wf_pred_t wf_immeds wf_smells

        for wfm in "${wf_models[@]}"; do
            wf_count[$wfm]=0
            wf_passed_count[$wfm]=0
            wf_durations[$wfm]=""
            wf_masses[$wfm]=""
            wf_tokens[$wfm]=""
            wf_ctx_utils[$wfm]=""
            wf_cycles[$wfm]=""
            wf_refacts[$wfm]=""
            wf_pred_c[$wfm]=0
            wf_pred_t[$wfm]=0
            wf_immeds[$wfm]=""
            wf_cov_statements[$wfm]=""
            wf_cov_branches[$wfm]=""
            wf_smells[$wfm]=""
            wf_production_loc[$wfm]=""
            wf_function_count[$wfm]=""
            wf_longest_function[$wfm]=""
        done

        for entry in "${kata_entries[@]}"; do
            local wf=$(echo "$entry" | cut -d'|' -f2)
            local mdl=$(echo "$entry" | cut -d'|' -f23)
            local wfm="${wf}|${mdl}"
            local dur=$(echo "$entry" | cut -d'|' -f4)
            local mss=$(echo "$entry" | cut -d'|' -f7)
            local psd=$(echo "$entry" | cut -d'|' -f8)
            local tok=$(echo "$entry" | cut -d'|' -f10)
            local ctx=$(echo "$entry" | cut -d'|' -f11)
            local cyc=$(echo "$entry" | cut -d'|' -f12)
            local ref=$(echo "$entry" | cut -d'|' -f13)
            local pc=$(echo "$entry" | cut -d'|' -f14)
            local pt=$(echo "$entry" | cut -d'|' -f15)
            local imm=$(echo "$entry" | cut -d'|' -f16)
            local covs=$(echo "$entry" | cut -d'|' -f17)
            local covb=$(echo "$entry" | cut -d'|' -f18)
            local sml=$(echo "$entry" | cut -d'|' -f19)
            local loc_value=$(echo "$entry" | cut -d'|' -f20)
            local func_value=$(echo "$entry" | cut -d'|' -f21)
            local longest_value=$(echo "$entry" | cut -d'|' -f22)

            wf_count[$wfm]=$((${wf_count[$wfm]} + 1))
            [ "$psd" = "true" ] && wf_passed_count[$wfm]=$((${wf_passed_count[$wfm]} + 1))

            [[ "$dur" =~ ^[0-9]+$ ]] && wf_durations[$wfm]="${wf_durations[$wfm]} $dur"
            [[ "$mss" =~ ^[0-9]+$ ]] && wf_masses[$wfm]="${wf_masses[$wfm]} $mss"
            [[ "$tok" =~ ^[0-9]+$ ]] && wf_tokens[$wfm]="${wf_tokens[$wfm]} $tok"
            [[ "$ctx" =~ ^[0-9]+$ ]] && wf_ctx_utils[$wfm]="${wf_ctx_utils[$wfm]} $ctx"
            [[ "$cyc" =~ ^[0-9]+$ ]] && wf_cycles[$wfm]="${wf_cycles[$wfm]} $cyc"
            [[ "$ref" =~ ^[0-9]+$ ]] && wf_refacts[$wfm]="${wf_refacts[$wfm]} $ref"
            [[ "$pc" =~ ^[0-9]+$ ]] && wf_pred_c[$wfm]=$((${wf_pred_c[$wfm]} + pc))
            [[ "$covs" =~ ^[0-9]+$ ]] && wf_cov_statements[$wfm]="${wf_cov_statements[$wfm]} $covs"
            [[ "$covb" =~ ^[0-9]+$ ]] && wf_cov_branches[$wfm]="${wf_cov_branches[$wfm]} $covb"
            [[ "$pt" =~ ^[0-9]+$ ]] && wf_pred_t[$wfm]=$((${wf_pred_t[$wfm]} + pt))
            [[ "$imm" =~ ^[0-9]+$ ]] && wf_immeds[$wfm]="${wf_immeds[$wfm]} $imm"
            [[ "$sml" =~ ^[0-9]+$ ]] && wf_smells[$wfm]="${wf_smells[$wfm]} $sml"
            [[ "$loc_value" =~ ^[0-9]+$ ]] && wf_production_loc[$wfm]="${wf_production_loc[$wfm]} $loc_value"
            [[ "$func_value" =~ ^[0-9]+$ ]] && wf_function_count[$wfm]="${wf_function_count[$wfm]} $func_value"
            [[ "$longest_value" =~ ^[0-9]+$ ]] && wf_longest_function[$wfm]="${wf_longest_function[$wfm]} $longest_value"
        done

        # Statistics Table 1: Core Metrics
        report_content+="\n### Statistics: Core Metrics\n\n"
        report_content+="| Workflow | Model | Runs | Avg Duration | σ Duration | Avg Mass | σ Mass | Success Rate |\n"
        report_content+="|----------|-------|------|--------------|------------|----------|--------|-------------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local durs=(${wf_durations[$wfm]})
                local msss=(${wf_masses[$wfm]})

                local sum_dur=0; for v in "${durs[@]}"; do sum_dur=$((sum_dur + v)); done
                local sum_mss=0; for v in "${msss[@]}"; do sum_mss=$((sum_mss + v)); done

                local avg_dur=$((sum_dur / cnt))
                local avg_mss=$((sum_mss / cnt))
                local success_rate=$((${wf_passed_count[$wfm]} * 100 / cnt))

                local stddev_dur=$(calc_stddev "${durs[@]}")
                local stddev_mss=$(calc_stddev "${msss[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_dur}s | ±${stddev_dur}s | ${avg_mss} | ±${stddev_mss} | ${success_rate}% |\n"
            fi
        done

        # Statistics Table 2: Token Usage & Context
        report_content+="\n### Statistics: Token Usage & Context\n\n"
        report_content+="| Workflow | Model | Runs | Avg Tokens | σ Tokens | Avg Ctx Util | σ Ctx Util | Avg Cycles | σ Cycles |\n"
        report_content+="|----------|-------|------|------------|----------|--------------|------------|------------|----------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local toks=(${wf_tokens[$wfm]})
                local ctxs=(${wf_ctx_utils[$wfm]})
                local cycs=(${wf_cycles[$wfm]})

                local sum_tok=0; for v in "${toks[@]}"; do sum_tok=$((sum_tok + v)); done
                local sum_ctx=0; for v in "${ctxs[@]}"; do sum_ctx=$((sum_ctx + v)); done
                local sum_cyc=0; for v in "${cycs[@]}"; do sum_cyc=$((sum_cyc + v)); done

                local avg_tok=0; [ ${#toks[@]} -gt 0 ] && avg_tok=$((sum_tok / ${#toks[@]}))
                local avg_ctx=0; [ ${#ctxs[@]} -gt 0 ] && avg_ctx=$((sum_ctx / ${#ctxs[@]}))
                local avg_cyc=0; [ ${#cycs[@]} -gt 0 ] && avg_cyc=$((sum_cyc / ${#cycs[@]}))

                local stddev_tok=$(calc_stddev "${toks[@]}")
                local stddev_ctx=$(calc_stddev "${ctxs[@]}")
                local stddev_cyc=$(calc_stddev "${cycs[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_tok} | ±${stddev_tok} | ${avg_ctx}% | ±${stddev_ctx}% | ${avg_cyc} | ±${stddev_cyc} |\n"
            fi
        done

        # Statistics Table 3: TDD Discipline
        report_content+="\n### Statistics: TDD Discipline\n\n"
        report_content+="| Workflow | Model | Runs | Avg Refactorings | σ Refactorings | Pred Accuracy | Avg Tests Immed | σ Tests Immed |\n"
        report_content+="|----------|-------|------|------------------|----------------|---------------|-----------------|---------------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local refs=(${wf_refacts[$wfm]})
                local imms=(${wf_immeds[$wfm]})
                local pred_c_total=${wf_pred_c[$wfm]}
                local pred_t_total=${wf_pred_t[$wfm]}

                local sum_ref=0; for v in "${refs[@]}"; do sum_ref=$((sum_ref + v)); done
                local sum_imm=0; for v in "${imms[@]}"; do sum_imm=$((sum_imm + v)); done

                local avg_ref=0; [ ${#refs[@]} -gt 0 ] && avg_ref=$((sum_ref / ${#refs[@]}))
                local avg_imm=0; [ ${#imms[@]} -gt 0 ] && avg_imm=$((sum_imm / ${#imms[@]}))

                local stddev_ref=$(calc_stddev "${refs[@]}")
                local stddev_imm=$(calc_stddev "${imms[@]}")

                local pred_str="N/A"
                if [ $pred_t_total -gt 0 ]; then
                    local pred_pct=$((pred_c_total * 100 / pred_t_total))
                    pred_str="${pred_c_total}/${pred_t_total} (${pred_pct}%)"
                fi

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_ref} | ±${stddev_ref} | ${pred_str} | ${avg_imm} | ±${stddev_imm} |\n"
            fi
        done

        # Statistics Table 4: Coverage
        report_content+="\n### Statistics: Coverage\n\n"
        report_content+="| Workflow | Model | Runs | Avg Statements | σ Statements | Avg Branches | σ Branches |\n"
        report_content+="|----------|-------|------|----------------|--------------|--------------|------------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local covss=(${wf_cov_statements[$wfm]})
                local covbs=(${wf_cov_branches[$wfm]})

                local sum_covs=0; for v in "${covss[@]}"; do sum_covs=$((sum_covs + v)); done
                local sum_covb=0; for v in "${covbs[@]}"; do sum_covb=$((sum_covb + v)); done

                local avg_covs=0; [ ${#covss[@]} -gt 0 ] && avg_covs=$((sum_covs / ${#covss[@]}))
                local avg_covb=0; [ ${#covbs[@]} -gt 0 ] && avg_covb=$((sum_covb / ${#covbs[@]}))

                local stddev_covs=$(calc_stddev "${covss[@]}")
                local stddev_covb=$(calc_stddev "${covbs[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_covs}% | ±${stddev_covs}% | ${avg_covb}% | ±${stddev_covb}% |\n"
            fi
        done

        # Statistics Table 5: Code Smells
        report_content+="\n### Statistics: Code Smells\n\n"
        report_content+="| Workflow | Model | Runs | Avg Smells | σ Smells |\n"
        report_content+="|----------|-------|------|------------|----------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local smls=(${wf_smells[$wfm]})

                local sum_sml=0; for v in "${smls[@]}"; do sum_sml=$((sum_sml + v)); done

                local avg_sml=0; [ ${#smls[@]} -gt 0 ] && avg_sml=$((sum_sml / ${#smls[@]}))

                local stddev_sml=$(calc_stddev "${smls[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_sml} | ±${stddev_sml} |\n"
            fi
        done

        # Statistics Table 6: Clean Code
        report_content+="\n### Statistics: Clean Code\n\n"
        report_content+="| Workflow | Model | Runs | Avg LOC | σ LOC | Avg Functions | Avg LOC/Func | Avg Longest Func |\n"
        report_content+="|----------|-------|------|---------|-------|---------------|--------------|------------------|\n"

        for wfm in "${wf_models[@]}"; do
            local cnt=${wf_count[$wfm]}
            if [ $cnt -gt 0 ]; then
                local wf_name=$(echo "$wfm" | cut -d'|' -f1)
                local mdl_name=$(echo "$wfm" | cut -d'|' -f2)
                local loc_values=(${wf_production_loc[$wfm]})
                local func_values=(${wf_function_count[$wfm]})
                local longest_values=(${wf_longest_function[$wfm]})

                local sum_ccloc=0; for v in "${loc_values[@]}"; do sum_ccloc=$((sum_ccloc + v)); done
                local sum_ccfunc=0; for v in "${func_values[@]}"; do sum_ccfunc=$((sum_ccfunc + v)); done
                local sum_cclongest=0; for v in "${longest_values[@]}"; do sum_cclongest=$((sum_cclongest + v)); done

                local avg_ccloc=0; [ ${#loc_values[@]} -gt 0 ] && avg_ccloc=$((sum_ccloc / ${#loc_values[@]}))
                local avg_ccfunc=0; [ ${#func_values[@]} -gt 0 ] && avg_ccfunc=$((sum_ccfunc / ${#func_values[@]}))
                local avg_cclongest=0; [ ${#longest_values[@]} -gt 0 ] && avg_cclongest=$((sum_cclongest / ${#longest_values[@]}))

                local avg_loc_per_func=0
                [ "$avg_ccfunc" -gt 0 ] && avg_loc_per_func=$((avg_ccloc / avg_ccfunc))

                local stddev_ccloc=$(calc_stddev "${loc_values[@]}")

                report_content+="| ${wf_name} | ${mdl_name} | ${cnt} | ${avg_ccloc} | ±${stddev_ccloc} | ${avg_ccfunc} | ${avg_loc_per_func} | ${avg_cclongest} |\n"
            fi
        done

        report_content+="\n"
    done

    report_content+="## Metrics Legend\n\n"
    report_content+="| Metric | Description |\n"
    report_content+="|--------|-------------|\n"
    report_content+="| Model | Model configuration (opus, opus-no-thinking, sonnet, sonnet-no-thinking) |\n"
    report_content+="| Duration | Total experiment time in seconds |\n"
    report_content+="| Mass | APP (Absolute Priority Premise) code complexity score |\n"
    report_content+="| Tokens | Total tokens consumed by the AI |\n"
    report_content+="| Ctx Util | Final context window utilization percentage |\n"
    report_content+="| Cycles | Number of TDD Red-Green-Refactor cycles |\n"
    report_content+="| Refactorings | Number of refactorings applied |\n"
    report_content+="| Pred Accuracy | Prediction accuracy in Red phase (correct/total) |\n"
    report_content+="| Tests Immed | Tests that passed immediately (indicates over-implementation) |\n"
    report_content+="| Statements | Statement coverage percentage |\n"
    report_content+="| Branches | Branch coverage percentage |\n"
    report_content+="| Smells | Total code smells detected by ESLint (complexity, duplication, magic numbers, code quality) |\n"
    report_content+="| LOC | Lines of code (non-blank, non-comment) |\n"
    report_content+="| Functions | Number of functions in implementation |\n"
    report_content+="| LOC/Func | Average lines of code per function |\n"
    report_content+="| Longest Func | Lines of code in longest function |\n"
    report_content+="| σ (Sigma) | Standard deviation - lower = more consistent |\n\n"

    report_content+="## Notes\n\n"
    report_content+="- Tables are grouped by **Kata** (experiments are only comparable within the same kata)\n"
    report_content+="- Within each kata, runs are sorted by **Workflow**, then by **Model**, then by **timestamp**\n"
    report_content+="- Statistics are grouped by **Workflow + Model** combination\n"

    echo -e "$report_content" > "$all_report"
    echo -e "\n${GREEN}Saved all-runs analysis to: $all_report${NC}"
}

# Main
print_header

if [ -n "$1" ]; then
    if [ "$1" = "--all" ]; then
        analyze_all
    else
        # Analyze specific run
        analyze_single_run "$1"
    fi
else
    # Interactive mode
    echo -e "\n${YELLOW}Options:${NC}"
    echo "  1) Analyze single run"
    echo "  2) Compare runs"
    echo "  3) Analyze all runs"
    echo -e "\n${YELLOW}Select option:${NC} "
    read -r option

    case $option in
        1)
            echo -e "\n${CYAN}Available Runs:${NC}"
            i=1
            runs=()
            for run in "$RUNS_DIR"/*/; do
                if [ -d "$run" ]; then
                    runs+=("$run")
                    echo "  $i) $(basename "$run")"
                    ((i++))
                fi
            done

            echo -e "\n${YELLOW}Select run (number):${NC} "
            read -r run_num
            run_idx=$((run_num - 1))
            if [ $run_idx -ge 0 ] && [ $run_idx -lt ${#runs[@]} ]; then
                analyze_single_run "${runs[$run_idx]}"
            fi
            ;;
        2)
            compare_runs
            ;;
        3)
            analyze_all
            ;;
        *)
            echo -e "${RED}Invalid option${NC}"
            ;;
    esac
fi

echo -e "\n${GREEN}Done!${NC}"
