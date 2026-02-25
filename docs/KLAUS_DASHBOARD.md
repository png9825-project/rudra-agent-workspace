# Klaus-Style Autonomous AI Agent Dashboard Documentation

---

## 1. What is "Klaus"? (Concept Overview)

"Klaus" is the archetype for a **proactive, autonomous AI agent** operating within the OpenClaw ecosystem. It refers to an agent that:
- Self-manages tasks (not awaiting user prompts)
- Maintains its own task board & activity log
- Tracks sub-agent sessions and heartbeat/status
- Surfaces operational health/data in a dashboard UI

The goals:
- Enable continuous agent activity without micromanagement
- Provide transparent monitoring for status, history, and system health

---

## 2. Key Dashboard Components (Feature Breakdown)

To build a "Klaus" dashboard, include:

**A. Task Board**
- List current agent tasks (pending, in-progress, completed)
- Assign priority/status per task
- Manual add/edit for escalation/override

**B. Activity Log**
- Chronological log of agent events (tasks executed, messages sent, errors)
- Include user-triggered and autonomous actions

**C. Heartbeat/Status Monitor**
- Track agent's heartbeat (last ping/status)
- Visual health for agent/sub-agents (uptime, error flags, restart count)

**D. Sub-Agent Session Tracker**
- List all active, idle, and historical sub-agent sessions
- Session metadata: type, start/end, errors, memory/ref count

**E. Resource/Health Metrics**
- Display system stats: CPU, RAM, disk (sparklines)
- Optionally: cost tracking, API rate limit monitoring

**F. Control Actions**
- Manual agent/service restart
- View/edit workspace/memory files

---

## 3. Integration with OpenClaw (How It Works)

OpenClaw presents a Chef-Orchestrator pattern:
- Main agent manages sub-agents and session lifecycle
- SQLite/Node.js Mission Control Dashboard exists at `/workspace/mission-control`
- Key APIs/files:
    - **session_spawn**: For new agent/sub-agent tasks
    - **cron**: For periodic agent tasks/heartbeat
    - **heartbeat**: For status ping, error detection
    - **Mission Control DB**: For storing task/agent/session metadata

**Dashboard runs alongside OpenClaw Gateway, reads from workspace/db and agent logs.**

---

## 4. Step-by-Step Dashboard Implementation

### Step 1: Project Setup

- Use Node.js (18+) for backend (recommended for OpenClaw compatibility)
- Leverage your existing `/workspace/mission-control` and `database.sqlite`
- Optionally, study [openclaw-dashboard](https://github.com/tugcantopaloglu/openclaw-dashboard) for features/code structure

### Step 2: Define Data Models

- **Tasks**: id, agent, status, priority, created_at, completed_at
- **Sessions**: id, type (main, developer, vision, utility), start/end, status, error
- **Activity Log**: timestamp, agent, event type, message, error
- **Heartbeat**: timestamp, agent_id, status (OK, degraded, error)

Extend mission-control SQLite with tables/fields for above if needed.

### Step 3: API/Data Access Layer

- Read/Write from SQLite for dashboard data
- Add Node.js endpoints for:
    - `/api/tasks` (list/add/update)
    - `/api/sessions` (list/history)
    - `/api/activity` (log fetch)
    - `/api/heartbeat` (latest status)
- Include any OpenClaw log files as needed

### Step 4: UI Design (Web Frontend)

- Build with React/Vue/Svelte or plain Node & EJS
- UI Elements:
    - Task Board: Kanban or list view
    - Activity Log: timeline/table
    - Heartbeat: status widget (green/yellow/red)
    - Sub-agent tracker: session list/metatable
    - System metrics: mini sparklines or status icons
    - Controls: restart/update buttons

### Step 5: Agent Integration

- Main agent/sub-agents POST updates to mission-control
- Schedule heartbeats via OpenClaw cron or heartbeat protocol
- Ensure session_spawn events are logged/tracked

**Example: Session Logging**
```js
// Node.js: Log agent session to DB
const logSession = (agentId, type, status) => {
  db.run('INSERT INTO sessions (agent_id, type, status, start_time) VALUES (?, ?, ?, ?)',
    [agentId, type, status, Date.now()]);
};
```

### Step 6: Real-Time/Auto-Refresh

- Use websockets or polling (auto-refresh every 5s) for live data
- Notify user when agent status degrades/errors

### Step 7: Security & Controls

- Username/password auth (optionally TOTP MFA)
- Session tokens and browser notifications for alerts
- Role-based controls if needed

---

## 5. Architecture Outline

```
+-------------------------------+
|      Klaus Dashboard UI       |
+-------------------------------+
  |       |       |       |
 Task | Activity | Heartbeat | Sub-Agent
Board| Log      | Monitor   | Tracker
  |       |       |       |
+--------API layer (Node.js)----+
  | (SQLite, OpenClaw logs/files)
+-------OpenClaw Gateway--------+
```

- UI connects to Node.js API (via mission-control or standalone)
- API manages data from SQLite, logs, agents
- Agents push status/logs via mission-control
- Cron/heartbeat maintain agent health monitoring

---

## 6. Example: Heartbeat Cron Setup

Edit your OpenClaw setup to run heartbeat cron jobs:

```bash
# openclaw_cron.sh
#!/bin/bash
sqlite3 $WORKSPACE_DIR/mission-control/database.sqlite "UPDATE heartbeat SET status='OK', timestamp=datetime('now') WHERE agent_id='main';"
```
Set cron to run every 2m:
```
*/2 * * * * /path/to/openclaw_cron.sh
```

---

## 7. Useful Code Snippets

**Node.js Express API example:**
```js
const express = require('express');
const app = express();
const db = require('./mission-control/database'); // SQLite wrapper

app.get('/api/tasks', (req, res) => {
  db.all('SELECT * FROM tasks ORDER BY priority DESC', (err, rows) => res.json(rows));
});
app.get('/api/heartbeat', (req, res) => {
  db.get('SELECT * FROM heartbeat WHERE agent_id="main" ORDER BY timestamp DESC LIMIT 1', (err, row) => res.json(row));
});
```

**Frontend UI (React-style):**
```jsx
function HeartbeatStatus({status}) {
  return (
    <div className={`heartbeat ${status}`}>Status: {status}</div>
  );
}
```

---

## 8. Deployment & Maintenance

- Run dashboard server (Node.js)
- Connect dashboard to localhost:3000 (Mission Control); optionally use port 7000 as in openclaw-dashboard
- Monitor logs, database, and agent health
- Maintain proper security, session rotation, and regular heartbeat polling

---

## 9. References

- [OpenClaw official docs](https://docs.openclaw.ai)
- [openclaw-dashboard GitHub](https://github.com/tugcantopaloglu/openclaw-dashboard)
- Mission Control Dashboard source/scripts
---

## 10. Practical Next Steps

1. Review your mission-control DB schema and add tables/fields for session tracking, heartbeat, and full activity logs as needed (if not present)
2. Sketch your desired dashboard UI (task board, activity log, etc.)
3. Implement API endpoints to surface agent/task/session data
4. Build frontend components for monitoring and control
5. Integrate with OpenClaw cron/session/heartbeat system for full agent visibility

---

**End of Documentation**
