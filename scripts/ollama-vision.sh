#!/usr/bin/env bash
# Usage: scripts/ollama-vision.sh <vision-model> <image> "<prompt>"
set -euo pipefail
MODEL="${1:?model}"; IMG="${2:?image}"; PROMPT="${3:?prompt}"
HOST="${OLLAMA_HOST:-http://localhost:11434}"
python3 - "$MODEL" "$IMG" "$PROMPT" "$HOST" <<'PY'
import base64, json, sys, urllib.request
model, img, prompt, host = sys.argv[1:5]
b64 = base64.b64encode(open(img, "rb").read()).decode()
req = urllib.request.Request(host + "/api/generate",
    data=json.dumps({"model": model, "prompt": prompt, "images": [b64], "stream": False}).encode(),
    headers={"Content-Type": "application/json"})
print(json.load(urllib.request.urlopen(req, timeout=600))["response"])
PY
