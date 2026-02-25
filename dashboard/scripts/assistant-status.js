#!/usr/bin/env node
// assistant-status.js — Update agent status panel
// Usage: node assistant-status.js <state> [current_task]
// States: idle, working, offline
const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../mission-control/database.sqlite');
const db = new Database(DB_PATH);

const state = process.argv[2] || 'idle';
const current_task = process.argv[3] || '';

db.prepare("UPDATE dashboard_status SET state=?, current_task=?, updated_at=datetime('now') WHERE id=1").run(state, current_task);
db.prepare('INSERT INTO dashboard_activity (message) VALUES (?)').run(`Status updated: ${state} - ${current_task}`);
db.close();
console.log(`✅ Status: ${state} — ${current_task}`);
