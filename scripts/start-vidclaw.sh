#!/usr/bin/env bash
# VidClaw startup — called by OpenClaw on boot or restart
VIDCLAW_DIR="/home/rudra/.openclaw/workspace/vidclaw"
LOG="/tmp/vidclaw.log"
PID_FILE="/tmp/vidclaw.pid"

# Already running?
if [ -f "$PID_FILE" ] && kill -0 "$(cat $PID_FILE)" 2>/dev/null; then
  echo "VidClaw already running (PID $(cat $PID_FILE))"
  exit 0
fi

# Check port
if curl -s -o /dev/null -m 2 http://localhost:3333/; then
  echo "VidClaw already answering on :3333"
  exit 0
fi

cd "$VIDCLAW_DIR"
nohup node server.js >> "$LOG" 2>&1 &
echo $! > "$PID_FILE"
echo "VidClaw started — PID $(cat $PID_FILE)"
