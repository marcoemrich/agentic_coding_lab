#!/bin/bash
# Runs one OpenCode agent command inside a worker and exports its sessions.
# Called by batch_coordinator.py as: opencode-run.sh <command...>
# stdout and stderr become the agent log the exit reason is read from.

data_dir="$HOME/.local/share/opencode"
config_dir="$HOME/.config/opencode"

# The image preinstalls the plugin package OpenCode wants in its global config
# directory and in the project's .opencode/. Without it OpenCode installs both
# with an npm embedded in the agent process: the event loop stalls for minutes
# and memory climbs to several GB. Measured 2026-12-22: 1-4 GB and one
# out-of-memory kill without this, 340 MB with it.
if [ -d "$config_dir/node_modules/@opencode-ai/plugin" ] && [ -d .opencode ]; then
    cp -r "$config_dir"/{node_modules,package.json,package-lock.json} .opencode/
fi

"$@" &
agent=$!

# On an exhausted subscription window OpenCode retries silently until our
# timeout and reports it only in its own log. Stop it and leave the message
# the coordinator's rate-limit handling looks for.
limit_hit=false
while kill -0 "$agent" 2>/dev/null; do
    if grep -qsE '^ERROR .*usage_limit_reached' "$data_dir"/log/*.log; then
        limit_hit=true
        kill -TERM "$agent" 2>/dev/null
        break
    fi
    sleep 5
done
wait "$agent"
code=$?
if [ "$limit_hit" = true ]; then
    echo "OpenAI subscription usage limit reached"
    code=1
fi

# Sessions live in the container's database. Export to files, never into a
# pipe: opencode exits before a pipe is drained and cuts the JSON off after
# 64 KB. Every subagent runs in a session of its own and can launch further
# ones, and the parent's export carries only the parent's tokens.
export_session() { timeout 60 opencode export "$1" > "$2" 2>/dev/null; }
task_sessions='.messages[]?.parts[]? | select(.tool == "task") | .state.metadata.sessionId // empty'

root=$(opencode session list -n 1 --format json 2>/dev/null | jq -r '.[0].id // empty')
if [ -n "$root" ]; then
    export_session "$root" transcript-opencode.json
    children=$(mktemp -d)
    mapfile -t queue < <(jq -r "$task_sessions" transcript-opencode.json 2>/dev/null)
    while [ "${#queue[@]}" -gt 0 ]; do
        child="${queue[0]}"
        queue=("${queue[@]:1}")
        [ -e "$children/$child.json" ] && continue
        export_session "$child" "$children/$child.json" || echo "exporting subagent session $child failed"
        mapfile -t -O "${#queue[@]}" queue < <(jq -r "$task_sessions" "$children/$child.json" 2>/dev/null)
    done
    if compgen -G "$children/*.json" > /dev/null; then
        jq -s '.' "$children"/*.json > transcript-opencode-subagents.json
    fi
fi
exit "$code"
