#!/usr/bin/env bash
# Runs a CI step and, if it fails, surfaces the tail of its output as a
# GitHub annotation so the failure is readable from the run summary.
# Usage: .github/scripts/step.sh "Step name" command [args...]
set -uo pipefail

name="$1"
shift

log="$(mktemp)"
"$@" 2>&1 | tee "$log"
status=${PIPESTATUS[0]}

if [ "$status" -ne 0 ]; then
    message="$(tail -n 80 "$log" | sed -e 's/%/%25/g' -e 's/\r//g' | sed -e ':a;N;$!ba;s/\n/%0A/g')"
    echo "::error title=${name} failed::${message}"
fi

exit "$status"
