#!/usr/bin/env bash
# Usage: scripts/ollama.sh <model> "<prompt>" [file ...]
# Sends a prompt (plus optional file contents) to the local Ollama server and prints the answer.
set -euo pipefail
MODEL="${1:?model required}"; PROMPT="${2:?prompt required}"; shift 2
HOST="${OLLAMA_HOST:-http://localhost:11434}"
CONTEXT=""
for f in "$@"; do CONTEXT+=$'\n\n--- FILE: '"$f"$' ---\n'"$(cat "$f")"; done
python3 - "$MODEL" "$PROMPT$CONTEXT" "$HOST" <<'PY'
import json, sys, urllib.request
model, prompt, host = sys.argv[1], sys.argv[2], sys.argv[3]
req = urllib.request.Request(host + "/api/generate",
    data=json.dumps({"model": model, "prompt": prompt, "stream": False}).encode(),
    headers={"Content-Type": "application/json"})
print(json.load(urllib.request.urlopen(req, timeout=600))["response"])
PY
