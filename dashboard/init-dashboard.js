#!/usr/bin/env node
// init-dashboard.js — Initialize dashboard tables in mission-control SQLite
const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '../mission-control/database.sqlite');
const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS dashboard_status (
    id INTEGER PRIMARY KEY,
    state TEXT DEFAULT 'idle',
    current_task TEXT DEFAULT '',
    updated_at DATETIME DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS dashboard_tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'todo',
    created_at DATETIME DEFAULT (datetime('now')),
    completed_at DATETIME
  );

  CREATE TABLE IF NOT EXISTS dashboard_notes (
    id TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    seen INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS dashboard_deliverables (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    link TEXT,
    created_at DATETIME DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS dashboard_activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT (datetime('now'))
  );
`);

// Seed default status row if empty
const existing = db.prepare('SELECT COUNT(*) as c FROM dashboard_status').get();
if (existing.c === 0) {
  db.prepare("INSERT INTO dashboard_status (state, current_task) VALUES ('idle', '')").run();
}

db.close();
console.log('✅ Dashboard tables initialized in mission-control/database.sqlite');
