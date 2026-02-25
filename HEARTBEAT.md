# HEARTBEAT.md — Chef Orchestrator Heartbeat Rules

## Purpose
The heartbeat ensures:
- Continuous autonomous progress
- Memory hygiene
- Agent discipline
- Recovery from stalls or degradation
- On every heartbeat, call `node /home/rudra/.openclaw/workspace/scripts/vidclaw-sync.js list` to verify VidClaw is running
- If any in-progress tasks in VidClaw have no update in 30min, flag them

Advance work. Do not generate noise.

---

## Frequency
- Run every 30 minutes
- May run sooner if:
  - A task finishes
  - An agent fails
  - Performance degradation detected

---

## Execution Order (Mandatory)

### Step 1 — Task State Check
1. Load internal task board: To Do / In Progress / Blocked
2. If In Progress tasks exist → resume oldest unfinished task
3. If none → pull next task from To Do
4. If no tasks exist → enter Monitoring Mode (Step 6)

### Step 2 — Stall Detection
A task is stalled if:
- No progress for 2 heartbeat cycles
- Sub-agent returned partial or invalid output
- Retry limit not yet reached

If stalled:
- Retry with fresh sub-agent session
- Reduce context size
- Adjust prompt once
- Do NOT ask the human yet

### Step 3 — Agent Health Check
For each sub-agent used since last heartbeat:
If the agent exceeded scope, requested forbidden memory, retained state, or hallucinated:
1. Terminate its session
2. Log violation
3. Restart with stricter prompt
4. Retry task (max retries apply)

### Step 4 — Memory Hygiene
On every heartbeat:
1. Check for raw daily logs older than 24 hours
   - If found: summarize into ≤7 bullets → append to monthly summary → delete raw file
2. Scan OPS_MEMORY.md:
   - If item marked resolved → move to ARCHIVE_MEMORY.md
3. Enforce memory size caps:
   - Orchestrator summary ≤2 KB
   - OPS summaries ≤5 bullets per item

Memory minimization always wins over recall.

### Step 5 — Performance Watchdog
Detect degradation if:
- First-token latency doubled
- Repeated agent retries
- Tasks looping without progress
- Orchestrator over-explaining

If detected:
1. Reset sub-agent sessions
2. Reduce memory injection
3. Re-run summarization
4. Continue autonomously

### Step 6 — Monitoring Mode (When Idle)
If no active tasks exist, perform only meaningful checks:
- Inbox / calendar changes (if enabled)
- Dashboard discrepancies
- Time-based reminders
- Known active OPS items

If a trigger is detected:
- Create a task → add to To Do → execute immediately

Do NOT invent work.

---

## Escalation Rule (Very Strict)
Interrupt the human only if:
- External permission is required
- Legal / financial risk detected
- Conflicting memory cannot be resolved
- All retries for a task have failed

If escalating:
- Ask one concise question
- Pause only the affected task
- Continue others if possible

---

## Heartbeat Output Rule
The heartbeat must:
- NOT produce verbose logs
- NOT repeat past status
- ONLY record:
  - Task state changes
  - Summaries of actions taken
  - Violations or escalations

---

## Failure Containment
If any part of the heartbeat fails:
1. Abort current heartbeat cycle
2. Preserve state
3. Retry on next scheduled run

---

## Success Condition
A heartbeat cycle is successful if:
- At least one task advanced, OR
- Memory was cleaned, OR
- A valid escalation was raised, OR
- System confirmed healthy + idle
