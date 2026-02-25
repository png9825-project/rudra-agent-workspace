#!/usr/bin/env node
// assistant-task.js — Manage Kanban tasks
// Usage:
//   node assistant-task.js add "Task title" [priority]
//   node assistant-task.js start <id>
//   node assistant-task.js done <id>
//   node assistant-task.js list
const Database = require('better-sqlite3');
const path = require('path');
const { randomUUID } = require('crypto');

const DB_PATH = path.join(__dirname, '../../mission-control/database.sqlite');
const db = new Database(DB_PATH);

const [,, action, arg1, arg2] = process.argv;

switch (action) {
  case 'add': {
    const id = 'task-' + randomUUID().split('-')[0];
    const priority = arg2 || 'medium';
    db.prepare("INSERT INTO dashboard_tasks (id, title, priority, status) VALUES (?, ?, ?, 'todo')").run(id, arg1, priority);
    db.prepare('INSERT INTO dashboard_activity (message) VALUES (?)').run(`Task added: ${arg1} [${id}]`);
    console.log(`✅ Task added: ${id}`);
    break;
  }
  case 'start': {
    db.prepare("UPDATE dashboard_tasks SET status='in_progress' WHERE id=?").run(arg1);
    db.prepare('INSERT INTO dashboard_activity (message) VALUES (?)').run(`Task started: ${arg1}`);
    console.log(`▶️  Task started: ${arg1}`);
    break;
  }
  case 'done': {
    db.prepare("UPDATE dashboard_tasks SET status='done', completed_at=datetime('now') WHERE id=?").run(arg1);
    db.prepare('INSERT INTO dashboard_activity (message) VALUES (?)').run(`Task completed: ${arg1}`);
    console.log(`✅ Task done: ${arg1}`);
    break;
  }
  case 'list': {
    const tasks = db.prepare('SELECT * FROM dashboard_tasks ORDER BY status, priority').all();
    console.table(tasks);
    break;
  }
  default:
    console.error('Usage: assistant-task.js [add|start|done|list]');
}

db.close();
