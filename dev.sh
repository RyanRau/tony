#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Source shell profile so node/npm are on PATH inside screen sessions
PROFILE=""
[ -f "$HOME/.zshrc" ]        && PROFILE="$HOME/.zshrc"
[ -f "$HOME/.bashrc" ]       && PROFILE="$HOME/.bashrc"
[ -f "$HOME/.bash_profile" ] && PROFILE="$HOME/.bash_profile"
SOURCE_CMD=""
[ -n "$PROFILE" ] && SOURCE_CMD="source '$PROFILE' 2>/dev/null; "

case "${1:-start}" in
  start)
    screen -S tony-agent -X quit 2>/dev/null
    screen -S tony-ui    -X quit 2>/dev/null
    # Kill any stale process still holding port 3000
    lsof -ti :3000 | xargs kill -9 2>/dev/null || true
    screen -dmS tony-agent bash -c "${SOURCE_CMD}cd '$SCRIPT_DIR' && npm install && npm start; exec bash"
    screen -dmS tony-ui    bash -c "${SOURCE_CMD}cd '$SCRIPT_DIR/ui' && npm install && npm run dev; exec bash"
    echo "Started:"
    echo "  tony-agent → screen -r tony-agent  (API on :3000)"
    echo "  tony-ui    → screen -r tony-ui     (UI  on :5173)"
    ;;
  stop)
    screen -S tony-agent -X quit 2>/dev/null && echo "Stopped tony-agent" || echo "tony-agent not running"
    screen -S tony-ui    -X quit 2>/dev/null && echo "Stopped tony-ui"    || echo "tony-ui not running"
    ;;
  status)
    screen -ls | grep -E "tony-agent|tony-ui" || echo "No tony sessions running"
    ;;
  *)
    echo "Usage: $0 [start|stop|status]"
    exit 1
    ;;
esac
