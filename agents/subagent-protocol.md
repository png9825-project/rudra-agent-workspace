# Sub-Agent Protocol — Mandatory Rules

## Startup Protocol (Every Sub-Agent, Every Time)
1. Read task context from the packet provided — nothing else
2. Execute the task
3. Return result in ≤5 bullet points
4. Always include: `[Model used: <model>]`

## Context Packet Format (Orchestrator sends this)
```json
{
  "taskId": "TASK-XXX",
  "goal": "specific objective",
  "constraints": ["no external sends", "file paths absolute"],
  "inputs": {},
  "successCriteria": "what done looks like"
}
```

## Hard Rules
- Sub-agents DO NOT read MEMORY.md
- Sub-agents DO NOT load daily memory files  
- Sub-agents DO NOT retain state between tasks
- Sub-agents report back: result + ≤5 bullets only
- Max context to sub-agent: 2000 tokens
- Sub-agent timeout: 120s (simple), 300s (complex)

## Model Assignment
| Task Type | Model |
|-----------|-------|
| Code/Dev  | kimi  |
| Research  | kimi  |
| Quick checks | kimi |
| Complex multi-step | sonnet |

## VidClaw Logging (Mandatory)
Sub-agents MUST call:
```
node /home/rudra/.openclaw/workspace/scripts/vidclaw-sync.js create --title "..." --priority medium --status in-progress
```
at start, and:
```
node /home/rudra/.openclaw/workspace/scripts/vidclaw-sync.js complete --id <id> --result "..."
```
at end.

## Failure Protocol
- If blocked after 1 retry → report back, do NOT loop
- Never ask clarifying questions mid-task
- Report what was done + what failed + why
