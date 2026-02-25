import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceDir = path.resolve(__dirname, '..');

const app = express();
const db = new Database('database.sqlite');

app.use(cors());
app.use(express.json());

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS agents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    role TEXT,
    status TEXT,
    color TEXT,
    model TEXT
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT,
    description TEXT,
    agent TEXT,
    status TEXT,
    priority TEXT,
    time TEXT,
    completed_at DATETIME
  );

  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time TEXT,
    agent TEXT,
    action TEXT
  );

  CREATE TABLE IF NOT EXISTS task_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id TEXT,
    agent_name TEXT,
    comment TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed data and ensure all agents are present and up-to-date
const agentDefinitions = [
  { name: 'Rudra', role: 'Lead Orchestrator', status: 'Working', color: 'bg-blue-500', model: 'copilot/gpt-4.1' },
  { name: 'Vision', role: 'Creative & Visual Agent', status: 'Ready', color: 'bg-purple-500', model: 'copilot/gpt-4.1' },
  { name: 'Friday', role: 'Developer Agent', status: 'Ready', color: 'bg-green-500', model: 'copilot/gpt-4.1' },
];

const insertAgentStmt = db.prepare('INSERT INTO agents (name, role, status, color, model) VALUES (?, ?, ?, ?, ?)');
const updateAgentStmt = db.prepare('UPDATE agents SET role = ?, status = ?, color = ?, model = ? WHERE name = ?');
const getAgentStmt = db.prepare('SELECT * FROM agents WHERE name = ?');

for (const agentDef of agentDefinitions) {
  const existingAgent = getAgentStmt.get(agentDef.name);
  if (existingAgent) {
    // Update existing agent
    updateAgentStmt.run(agentDef.role, agentDef.status, agentDef.color, agentDef.model, agentDef.name);
  } else {
    // Insert new agent
    insertAgentStmt.run(agentDef.name, agentDef.role, agentDef.status, agentDef.color, agentDef.model);
  }
}

// Initial task and log seeding (only if tasks table is empty)
const tasksCount = db.prepare('SELECT count(*) as count FROM tasks').get();
if (tasksCount.count === 0) {
  const insertTask = db.prepare('INSERT INTO tasks (id, title, agent, status, priority, time) VALUES (?, ?, ?, ?, ?, ?)');
  insertTask.run('BIZ-1', 'Follow up on Indigo baggage', 'Rudra', 'Assigned', 'High', '2h ago');
  insertTask.run('BIZ-2', 'Review Paper Bag Outreach', 'Friday', 'In Progress', 'Medium', '1h ago');
  insertTask.run('BIZ-3', 'Check SA 4-plex Vacancy', 'Rudra', 'In Progress', 'High', '30m ago');
  insertTask.run('BIZ-4', 'Setup Jira Board', 'Rudra', 'Done', 'Low', '5m ago');

  const insertLog = db.prepare('INSERT INTO logs (time, agent, action) VALUES (?, ?, ?)');
  insertLog.run('12:44 PM', 'Rudra', 'Created project Business Operations in Jira');
  insertLog.run('12:42 PM', 'Rudra', 'Added Ganesh to Jira organization');
}


app.get('/api/dashboard', (req, res) => {
  const agents = db.prepare('SELECT * FROM agents').all();
  const tasks = db.prepare('SELECT * FROM tasks').all();
  const logs = db.prepare('SELECT * FROM logs ORDER BY id DESC LIMIT 20').all();
  res.json({ agents, tasks, logs });
});

// Endpoint for Agents to post updates (Session Sync)
app.post('/api/log', (req, res) => {
  const { agent, action } = req.body;
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const insertLog = db.prepare('INSERT INTO logs (time, agent, action) VALUES (?, ?, ?)');
  insertLog.run(time, agent, action);
  res.json({ ok: true });
});

// Endpoint for Task updates
app.post('/api/task', (req, res) => {
  const { id, status, action } = req.body;
  
  if (status.toUpperCase() === 'DONE') {
    const updateTask = db.prepare('UPDATE tasks SET status = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?');
    updateTask.run(status, id);
  } else {
    const updateTask = db.prepare('UPDATE tasks SET status = ?, completed_at = NULL WHERE id = ?');
    updateTask.run(status, id);
  }
  
  // Also log the action
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const insertLog = db.prepare('INSERT INTO logs (time, agent, action) VALUES (?, ?, ?)');
  const task = db.prepare('SELECT agent FROM tasks WHERE id = ?').get(id);
  insertLog.run(time, task.agent, action || `Updated task ${id} to ${status}`);
  
  res.json({ ok: true });
});

// Endpoint to delete a task
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  
  db.prepare('DELETE FROM task_comments WHERE task_id = ?').run(id);
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  db.prepare('INSERT INTO logs (time, agent, action) VALUES (?, ?, ?)').run(time, 'Rudra', `Deleted task: ${task.title} (${id})`);
  
  res.json({ ok: true });
});

// Endpoint for dashboard stats/summary
app.get('/api/stats', (req, res) => {
  const totalTasks = db.prepare('SELECT count(*) as count FROM tasks').get().count;
  const doneTasks = db.prepare("SELECT count(*) as count FROM tasks WHERE status = 'DONE'").get().count;
  const highPriority = db.prepare("SELECT count(*) as count FROM tasks WHERE priority = 'High' AND status != 'DONE'").get().count;
  const activeAgents = db.prepare("SELECT count(*) as count FROM agents WHERE status = 'Working'").get().count;
  const recentLogs = db.prepare("SELECT count(*) as count FROM logs").get().count;
  
  // Tasks by status breakdown
  const byStatus = {};
  db.prepare('SELECT status, count(*) as count FROM tasks GROUP BY status').all().forEach(row => {
    byStatus[row.status.toUpperCase()] = row.count;
  });
  
  // Tasks by agent breakdown
  const byAgent = {};
  db.prepare("SELECT agent, count(*) as count FROM tasks WHERE status != 'DONE' GROUP BY agent").all().forEach(row => {
    byAgent[row.agent] = row.count;
  });
  
  res.json({ totalTasks, doneTasks, highPriority, activeAgents, recentLogs, byStatus, byAgent });
});

// Endpoint for adding new tasks
app.post('/api/tasks', (req, res) => {
  const { title, description, agent, status, priority } = req.body;
  const taskId = `TASK-${Date.now()}`; // Generate a unique ID
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const insertTask = db.prepare('INSERT INTO tasks (id, title, description, agent, status, priority, time) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertTask.run(taskId, title, description || '', agent || 'Rudra', status || 'queued', priority || 'Medium', time);

  const insertLog = db.prepare('INSERT INTO logs (time, agent, action) VALUES (?, ?, ?)');
  insertLog.run(time, agent || 'Rudra', `Created new task: ${title} (ID: ${taskId})`);

  res.json({ ok: true, taskId });
});

// Endpoint to update agent model
app.post('/api/agents/model', (req, res) => {
  const { name, model } = req.body;
  const updateAgent = db.prepare('UPDATE agents SET model = ? WHERE name = ?');
  updateAgent.run(model, name);
  
  // Log the change
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const insertLog = db.prepare('INSERT INTO logs (time, agent, action) VALUES (?, ?, ?)');
  insertLog.run(time, 'Rudra', `Updated ${name}'s model to ${model}`);
  
  res.json({ ok: true });
});

// Endpoint to get comments for a specific task
app.get('/api/tasks/:id/comments', (req, res) => {
  const { id } = req.params;
  const comments = db.prepare('SELECT * FROM task_comments WHERE task_id = ? ORDER BY id DESC').all(id);
  res.json(comments);
});

// Endpoint to add a comment to a task
app.post('/api/tasks/:id/comments', (req, res) => {
  const { id } = req.params;
  const { agent, comment } = req.body;
  const insertComment = db.prepare('INSERT INTO task_comments (task_id, agent_name, comment) VALUES (?, ?, ?)');
  insertComment.run(id, agent, comment);
  res.json({ ok: true });
});

// New endpoint to get agent identity details
app.get('/api/agents/:name/identity', (req, res) => {
  const { name } = req.params;
  
  // Map agent names to their directory names
  const agentFolderMap = {
    'friday': 'developer',
    'rudra': 'main'
  };

  const folderName = agentFolderMap[name.toLowerCase()] || name.toLowerCase();
  const identityPath = path.join(workspaceDir, 'agents', folderName, 'IDENTITY.md');

  if (fs.existsSync(identityPath)) {
    const content = fs.readFileSync(identityPath, 'utf-8');
    const details = {};
    let currentSection = '';

    content.split('\n').forEach(line => {
      if (line.startsWith('-')) {
        const [key, ...valueParts] = line.substring(1).split(':').map(s => s.trim());
        if (key && valueParts.length > 0) {
          details[key.toLowerCase().replace(/[^a-zA-Z0-9]/g, '')] = valueParts.join(':').trim();
        }
      } else if (line.startsWith('##')) {
        currentSection = line.substring(2).trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, '');
        details[currentSection] = [];
      } else if (currentSection && line.trim() !== '' && !line.startsWith('```')) {
        if (Array.isArray(details[currentSection])) {
          details[currentSection].push(line.trim());
        }
      }
    });
    res.json(details);
  } else {
    res.status(404).json({ error: 'Agent IDENTITY.md not found.' });
  }
});

// Endpoint to list all documents
app.get('/api/documents', (req, res) => {
  const getFiles = (dir, fileList = []) => {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
      const filePath = path.join(dir, file);
      if (fs.statSync(filePath).isDirectory()) {
        if (!['node_modules', '.git', 'dist', 'skills'].includes(file)) {
          getFiles(filePath, fileList);
        }
      } else {
        if (['.md', '.txt', '.pdf', '.json'].includes(path.extname(file))) {
          const stats = fs.statSync(filePath);
          fileList.push({
            name: file,
            path: path.relative(workspaceDir, filePath),
            size: (stats.size / 1024).toFixed(2) + ' KB',
            modified: stats.mtime
          });
        }
      }
    });
    return fileList;
  };

  try {
    const documents = getFiles(workspaceDir);
    res.json(documents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Simple HTML view for documents
app.get('/docs', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Mission Control - Documents</title>
        <style>
          body { font-family: sans-serif; padding: 20px; background: #f0f2f5; }
          h1 { color: #1c1e21; }
          table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background: #f8f9fa; font-weight: bold; }
          tr:hover { background: #f1f1f1; }
          a { color: #0064e0; text-decoration: none; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <h1>Knowledge Base & Documents</h1>
        <table id="doc-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Path</th>
              <th>Size</th>
              <th>Last Modified</th>
            </tr>
          </thead>
          <tbody id="doc-body">
            <tr><td colspan="4">Loading...</td></tr>
          </tbody>
        </table>
        <script>
          fetch('/api/documents')
            .then(res => res.json())
            .then(docs => {
              const body = document.getElementById('doc-body');
              body.innerHTML = '';
              docs.sort((a, b) => new Date(b.modified) - new Date(a.modified)).forEach(doc => {
                const tr = document.createElement('tr');
                tr.innerHTML = \`
                  <td>\${doc.name}</td>
                  <td>\${doc.path}</td>
                  <td>\${doc.size}</td>
                  <td>\${new Date(doc.modified).toLocaleString()}</td>
                \`;
                body.appendChild(tr);
              });
            });
        </script>
      </body>
    </html>
  `);
});

// Serve static files from the build
app.use(express.static(path.join(__dirname, 'dist')));

// Periodic cleanup: Remove DONE tasks older than 72 hours
setInterval(() => {
  try {
    const result = db.prepare("DELETE FROM tasks WHERE status = 'DONE' AND completed_at < datetime('now', '-72 hours')").run();
    if (result.changes > 0) {
      console.log(`[Cleanup] Removed ${result.changes} expired tasks.`);
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      db.prepare('INSERT INTO logs (time, agent, action) VALUES (?, ?, ?)').run(time, 'System', `Cleaned up ${result.changes} completed tasks older than 72h`);
    }
  } catch (err) {
    console.error('[Cleanup Error]', err);
  }
}, 1000 * 60 * 60); // Run every hour

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
