#!/usr/bin/env node
// assistant-deliverable.js — Register deliverables/artifacts
// Usage: node assistant-deliverable.js "Title" "https://link-or-path"
const Database = require('better-sqlite3');
const path = require('path');
const { randomUUID } = require('crypto');

const DB_PATH = path.join(__dirname, '../../mission-control/database.sqlite');
const db = new Database(DB_PATH);

const title = process.argv[2];
const link = process.argv[3] || '';

if (!title) { console.error('Usage: assistant-deliverable.js <title> [link]'); process.exit(1); }

const id = 'doc-' + randomUUID().split('-')[0];
db.prepare('INSERT INTO dashboard_deliverables (id, title, link) VALUES (?, ?, ?)').run(id, title, link);
db.prepare('INSERT INTO dashboard_activity (message) VALUES (?)').run(`Deliverable added: ${title} [${id}]`);
db.close();
console.log(`✅ Deliverable registered: ${id}`);
