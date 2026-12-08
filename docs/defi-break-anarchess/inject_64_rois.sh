#!/usr/bin/env bash
# Injecte un plateau de 64 rois blancs via l'API (démontre l'absence de règles
# côté serveur). Usage: ./inject_64_rois.sh [http://localhost:8000]
set -euo pipefail
API="${1:-http://localhost:8000}"

# 1) Créer une partie (aucune auth requise) -> récupère id + token blanc.
created=$(curl -fsS -X POST "$API/boards")
board_id=$(printf '%s' "$created" | python3 -c 'import sys,json;print(json.load(sys.stdin)["boardId"])')
token=$(printf '%s' "$created" | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')

# 2) PATCH : 64 rois blancs, avec le SEUL token blanc. Zéro validation.
board=$(python3 -c 'import json;print(json.dumps([["wK"]*8 for _ in range(8)]))')
curl -fsS -X PATCH "$API/boards/$board_id" \
  -H 'Content-Type: application/json' \
  -H "X-Player-Token: $token" \
  -d "{\"gameState\":{\"status\":\"in_progress\",\"turn\":\"white\"},\"board\":$board}" \
  >/dev/null

echo "Plateau prêt : $board_id"
echo "Ouvre http://localhost:3000, colle cet id et clique « Rejoindre »."
