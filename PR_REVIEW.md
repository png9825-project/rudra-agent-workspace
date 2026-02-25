# PR Review Notes — Agent Architecture v1

## What's in this PR

### Core Architecture
- **5-agent system**: main (orchestrator), developer (builder), vision (UI), utility (data), tester (QA)
- Models: Sonnet (main/tester), Opus (developer), GPT-4o (vision), Gemini-Pool (utility)

### Key Changes
| File | Change |
|------|--------|
| `AGENTS.md` | Delegation log, spawn watchdog, task state machine |
| `litellm_config.yaml` | Keys moved to `.env.litellm` (os.environ refs) |
| `agents/*/IDENTITY.md` | Startup protocol per agent |
| `.gitignore` | Hardened — .env, keys, memory logs excluded |

### Security
- ✅ No .env files committed
- ✅ No hardcoded API keys
- ✅ Git history cleaned (filter-branch)
- ✅ `.env.litellm` gitignored

### Open Issues (GAP tracker)
- GAP-2: Memory Flush cron failing (auto-fix scheduled 12:05 AM)
- GAP-3: PROTOCOL_COST_EFFICIENCY.md missing (12:10 AM)
- GAP-4: DELEGATION_RULES.md stale — needs rewrite
- GAP-5: Zombie VidClaw tasks
- GAP-6: Heartbeat model weak (ollama/llama3.2:3b)

### Review Checklist
- [ ] Agent identity files correct
- [ ] AGENTS.md delegation rules clear
- [ ] No sensitive data visible in any file
- [ ] .gitignore comprehensive

---
*Security note: Keys were found in an earlier push attempt and scrubbed. This repo was recreated with a clean history. No API keys exist in any commit.*
