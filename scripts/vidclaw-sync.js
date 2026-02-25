#!/usr/bin/env node
/**
 * vidclaw-sync.js — Rudra ↔ VidClaw task sync helper
 * Usage:
 *   node vidclaw-sync.js create     --title "..." --desc "..." --priority high|medium|low --status backlog|todo|in-progress|done
 *   node vidclaw-sync.js update     --id <id> --status in-progress|done|error --result "..."
 *   node vidclaw-sync.js pickup     --id <id>
 *   node vidclaw-sync.js complete   --id <id> --result "..."
 *   node vidclaw-sync.js transition --id <id> --state <state> --note "optional note"
 *   node vidclaw-sync.js list
 *
 * Task state machine states:
 *   idle | planning | delegated | waiting_subagent | reviewing | completed | failed
 *   (plus legacy: backlog | todo | in-progress | done)
 */

const BASE = 'http://localhost:3333';

async function api(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

const args = process.argv.slice(2);
const cmd = args[0];
const get = (flag) => {
  const i = args.indexOf(flag);
  return i !== -1 ? args[i + 1] : undefined;
};

(async () => {
  switch (cmd) {
    case 'create': {
      const task = await api('POST', '/api/tasks', {
        title: get('--title') || 'Untitled',
        description: get('--desc') || '',
        priority: get('--priority') || 'medium',
        status: get('--status') || 'in-progress',
        skill: get('--skill') || 'rudra',
        source: 'agent',
      });
      console.log(JSON.stringify({ id: task.id, title: task.title, status: task.status }));
      break;
    }
    case 'pickup': {
      const id = get('--id');
      if (!id) { console.error('--id required'); process.exit(1); }
      const r = await api('POST', `/api/tasks/${id}/pickup`, {});
      console.log(JSON.stringify(r));
      break;
    }
    case 'complete': {
      const id = get('--id');
      const result = get('--result') || 'Done';
      if (!id) { console.error('--id required'); process.exit(1); }
      const r = await api('POST', `/api/tasks/${id}/complete`, { result });
      console.log(JSON.stringify(r));
      break;
    }
    case 'update': {
      const id = get('--id');
      if (!id) { console.error('--id required'); process.exit(1); }
      const patch = {};
      if (get('--status')) patch.status = get('--status');
      if (get('--result')) patch.result = get('--result');
      if (get('--title')) patch.title = get('--title');
      const r = await api('PUT', `/api/tasks/${id}`, patch);
      console.log(JSON.stringify(r));
      break;
    }
    case 'list': {
      const tasks = await api('GET', '/api/tasks');
      if (Array.isArray(tasks)) {
        tasks.forEach(t => console.log(`[${t.status}] ${t.id} — ${t.title}`));
      } else {
        console.log(tasks);
      }
      break;
    }
    case 'transition': {
      const id = get('--id');
      const state = get('--state');
      if (!id) { console.error('--id required'); process.exit(1); }
      if (!state) { console.error('--state required'); process.exit(1); }
      const validStates = ['idle', 'planning', 'delegated', 'waiting_subagent', 'reviewing', 'completed', 'failed', 'backlog', 'todo', 'in-progress', 'done'];
      if (!validStates.includes(state)) {
        console.error(`Invalid state "${state}". Valid: ${validStates.join(', ')}`);
        process.exit(1);
      }
      const note = get('--note');
      // Fetch current task to read existing result
      const current = await api('GET', `/api/tasks`);
      const task = Array.isArray(current) ? current.find(t => t.id === id) : null;
      const existingResult = task ? (task.result || '') : '';
      const timestamp = new Date().toISOString();
      const transitionNote = `[${timestamp}] → ${state}${note ? ': ' + note : ''}`;
      const newResult = existingResult ? existingResult + '\n' + transitionNote : transitionNote;
      const r = await api('PUT', `/api/tasks/${id}`, { status: state, result: newResult });
      console.log(JSON.stringify({ id, state, note: transitionNote, task: { id: r.id, status: r.status } }));
      break;
    }
    case 'comment': {
      // Add a comment to a task: --id <id> --text "..." [--actor rudra|agent]
      const id = get('--id');
      const text = get('--text');
      const actor = get('--actor') || 'rudra';
      if (!id || !text) { console.error('comment requires --id and --text'); process.exit(1); }
      const comment = await api('POST', `/api/tasks/${id}/comments`, { text, actor });
      console.log(`[comment] ${comment.id} added to ${id}`);
      break;
    }
    case 'cleanup-stale': {
      // Auto-close tasks stuck in-progress for 24h+ without updates
      const tasks = await api('GET', '/api/tasks');
      if (!Array.isArray(tasks)) { console.log('No tasks found'); break; }
      const now = Date.now();
      const STALE_MS = 24 * 60 * 60 * 1000; // 24 hours
      let cleaned = 0;
      for (const t of tasks) {
        if (t.status === 'in-progress') {
          const updated = new Date(t.updatedAt || t.createdAt || 0).getTime();
          if (now - updated > STALE_MS) {
            await api('PUT', `/api/tasks/${t.id}`, { status: 'done', result: 'Auto-closed: stale >24h without update' });
            console.log(`[stale-closed] ${t.id} — ${t.title} (last update: ${new Date(updated).toISOString()})`);
            cleaned++;
          }
        }
      }
      console.log(`Cleanup complete: ${cleaned} stale tasks closed`);
      break;
    }
    default:
      console.error(`Unknown command: ${cmd}`);
      console.error('Commands: create | pickup | complete | update | transition | comment | list | cleanup-stale');
      process.exit(1);
  }
})().catch(e => {
  console.error('vidclaw-sync error:', e.message);
  process.exit(1);
});
