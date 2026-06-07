#!/usr/bin/env bash
set -euo pipefail

# Omakase team guard hook (PreToolUse on Bash).
# Reads the hook payload from stdin, inspects the proposed command, and:
#   - hard-blocks force-pushes (exit 2)
#   - flags production deploys for human approval (permissionDecision: ask)
#   - otherwise gets out of the way (exit 0)

INPUT=$(cat)
CMD=$(echo "$INPUT" | jq -r '.tool_input.command // ""')

# Force-push: --force, --force-with-lease, or -f on a git push. Hard block.
if echo "$CMD" | grep -Eq 'git[[:space:]]+push([[:space:]]+[^&|;]*)?([[:space:]]+(--force(-with-lease)?|-f))([[:space:]]|=|$)'; then
  echo "BLOCKED: force-push is forbidden. History is left as it was found." >&2
  exit 2
fi

# Production deploy: vercel --prod, vercel deploy, or a bare 'deploy'. Flag for a human.
if echo "$CMD" | grep -Eq '(vercel[[:space:]].*--prod|vercel[[:space:]]+deploy|(^|[[:space:]&|;])deploy([[:space:]]|$))'; then
  jq -n '{
    "hookSpecificOutput": {
      "hookEventName": "PreToolUse",
      "permissionDecision": "ask",
      "permissionDecisionReason": "Production deploy detected. A human must approve SHIP."
    }
  }'
  exit 0
fi

exit 0
