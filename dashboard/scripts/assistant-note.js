#!/usr/bin/env node
// assistant-note.js — Notes inbox (heartbeat-ready)
// Usage:
//   node assistant-note.js add "note content"
//   node assistant-note.js process   (marks all unseen as seen)
//   node assistant-note.js list
const Database = require('better-sqlite3');
const path = require('path');
const { randomUUID } = require('crypto');

const DB_PATH = path.join(__dirname, '../../mission-control/database.sqlite');
const db = new Database(DB_PATH);

const [,, action, content] = process.argv;

switch (action) {
  case 'add': {
    const id = 'note-' + randomUUID().split('-')[0];
    db.prepare('INSERT INTO dashboard_notes (id, content) VALUES (?, ?)').run(id, content);
    db.prepare('INSERT INTO dashboard_activity (message) VALUES (?)').run(`Note added: ${id}`);
    console.log(`✅ Note added: ${id}`);
    break;
  }
  case 'process': {
    const result = db.prepare('UPDATE dashboard_notes SET seen=1 WHERE seen=0').run();
    db.prepare('INSERT INTO dashboard_activity (message) VALUES (?)').run(`Processed ${result.changes} unseen notes`);
    console.log(`✅ Processed ${result.changes} notes`);
    break;
  }
  case 'list': {
    const notes = db.prepare('SELECT * FROM dashboard_notes ORDER BY created_at DESC').all();
    console.table(notes);
    break;
  }
  default:
    console.error('Usage: assistant-note.js [add|process|list]');
}

db.close();
