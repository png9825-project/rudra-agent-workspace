#!/usr/bin/env node
// assistant-log.js — Append entry to activity log
// Usage: node assistant-log.js "message here"
const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../mission-control/database.sqlite');
const db = new Database(DB_PATH);

const message = process.argv[2];
if (!message) { console.error('Usage: assistant-log.js <message>'); process.exit(1); }

db.prepare('INSERT INTO dashboard_activity (message) VALUES (?)').run(message);
db.close();
console.log(`[logged] ${message}`);
