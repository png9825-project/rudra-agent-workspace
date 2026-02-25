# LEARNINGS.md — Rules from Mistakes

Each entry = a real mistake that became a permanent rule.

---

- Never claim a task is done without verifying the actual file/output on disk.
- BOOT.md is not recognized by OpenClaw — it does nothing. Don't create it.
- BOOTSTRAP.md is a one-time onboarding file. Once processed, delete it — it wastes tokens every session.
- Boot sequence must go at the VERY TOP of AGENTS.md, not the middle or bottom.
- Never write directly to MEMORY.md during tasks — only distill into it during heartbeat/review cycles.
- Sub-agent startup model-switching via session_status does not reliably switch models — use identity files with hardcoded model references instead.
- Storing information is not the same as retrieving it — always test retrieval after storing.
- DELEGATION_RULES.md referenced removed agents (Fury, Groot, Hawkeye, Shuri) — stale docs burn tokens and confuse routing.
- VidClaw section was duplicated in AGENTS.md (lines 460 and 717) — always check for duplicates before appending.
- Do not ask for approval twice on internal file operations — if Ganesh has approved a task, execute and report.
- Don't repeat heartbeat status when nothing has changed — HEARTBEAT_OK is the correct response.
- Ganesh rule (2026-02-24): Do not ask same approval twice. If asked to do something, just do it and report back.
- Delegation rule (2026-02-24): Every sub-agent delegation MUST produce a structured Delegation Log with Task ID, Assigned to, Spawned session key, Timestamp, Expected completion, Workspace path. If this block cannot be produced, delegation did not occur — say so explicitly, never fake progress with "agent is working on it."
- Spawn watchdog rule (2026-02-24): sessions_spawn returning "accepted" does NOT mean the agent is running. Always verify with subagents(action=list) within 90s. If not found → spawn failed silently. Retry up to 2x, then escalate. Never assume a spawned agent is working without confirmation.
