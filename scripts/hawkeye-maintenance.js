const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// Paths
const WORKSPACE_DIR = '/home/rudra/.openclaw/workspace';
const EMAIL_SKILL_DIR = path.join(WORKSPACE_DIR, 'skills/imap-smtp-email');
const DB_PATH = path.join(WORKSPACE_DIR, 'businesses/rental-properties/maintenance.sqlite');
const DASHBOARD_DB = path.join(WORKSPACE_DIR, 'mission-control/database.sqlite');
const ATTACHMENTS_DIR = path.join(WORKSPACE_DIR, 'businesses/rental-properties/attachments');

// Ensure directories exist
if (!fs.existsSync(path.dirname(DB_PATH))) fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
if (!fs.existsSync(ATTACHMENTS_DIR)) fs.mkdirSync(ATTACHMENTS_DIR, { recursive: true });

// Initialize Maintenance DB
const db = new Database(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uid TEXT UNIQUE,
    tenant_name TEXT,
    unit TEXT,
    property TEXT,
    description TEXT,
    status TEXT DEFAULT 'OPEN',
    visit_date TEXT,
    payment_amount REAL,
    receipt_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

const dashboardDb = new Database(DASHBOARD_DB);

const args = process.argv.slice(2);

if (args.includes('--remind')) {
  sendDailyReminders();
} else {
  checkEmails();
}

async function checkEmails() {
  console.log('Hawkeye: Checking for new maintenance requests...');
  
  try {
    const searchCmd = `export NODE_PATH=$NODE_PATH:${EMAIL_SKILL_DIR}/node_modules && node ${EMAIL_SKILL_DIR}/scripts/imap.js search --unseen --limit 10`;
    console.log('Running search command...');
    let searchOutput;
    try {
      searchOutput = execSync(searchCmd, { timeout: 60000 }).toString(); // 60s timeout
    } catch (e) {
      console.error('Search command failed or timed out:', e.message);
      return;
    }

    if (!searchOutput || !searchOutput.trim().startsWith('[')) {
      console.log('No valid JSON output from search command. Output:', searchOutput);
      return;
    }

    const emails = JSON.parse(searchOutput);
    console.log(`Found ${emails.length} unseen emails.`);

    for (const email of emails) {
      const subject = (email.subject || '').toLowerCase();
      const bodySnippet = email.snippet ? email.snippet.toLowerCase() : '';
      
      const keywords = ['maintenance', 'repair', 'leak', 'broken', 'toilet', 'faucet', 'light', 'lock', 'door', 'window', 'ac', 'heating'];
      const isMaintenance = keywords.some(k => subject.includes(k) || bodySnippet.includes(k));

      if (isMaintenance) {
        console.log(`Processing maintenance email: ${email.subject}`);
        const existing = db.prepare('SELECT id FROM requests WHERE uid = ?').get(email.uid);
        if (existing) {
          console.log(`Email UID ${email.uid} already processed.`);
          continue;
        }

        const fetchCmd = `export NODE_PATH=$NODE_PATH:${EMAIL_SKILL_DIR}/node_modules && node ${EMAIL_SKILL_DIR}/scripts/imap.js fetch ${email.uid}`;
        let fetchOutput;
        try {
          fetchOutput = execSync(fetchCmd, { timeout: 30000 }).toString();
        } catch (e) {
          console.error(`Failed to fetch email ${email.uid}:`, e.message);
          continue;
        }

        if (!fetchOutput || !fetchOutput.trim().startsWith('{')) {
          console.error(`Invalid fetch output for UID ${email.uid}`);
          continue;
        }

        const fullEmail = JSON.parse(fetchOutput);

        const downloadDir = path.join(ATTACHMENTS_DIR, email.uid);
        if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true });
        const downloadCmd = `export NODE_PATH=$NODE_PATH:${EMAIL_SKILL_DIR}/node_modules && node ${EMAIL_SKILL_DIR}/scripts/imap.js download ${email.uid} --dir ${downloadDir}`;
        try {
          execSync(downloadCmd, { timeout: 30000 });
        } catch (e) {
          console.error(`Failed to download attachments for UID ${email.uid}:`, e.message);
        }

        let tenantName = email.from.split('<')[0].trim() || 'Unknown Tenant';
        let unit = 'Unknown Unit';
        let property = 'Unknown Property';

        const bodyText = fullEmail.text || '';
        const unitMatch = bodyText.match(/unit\s*[:#-]?\s*([a-z0-9-]+)/i);
        if (unitMatch) unit = unitMatch[1];

        const bodyLow = bodyText.toLowerCase();
        if (bodyLow.includes('kingsbury') || bodyLow.includes('kbw') || bodyLow.includes('san antonio') || bodyLow.includes('78240')) {
          property = 'Kingsbury Wood (KBW)';
        } else if (bodyLow.includes('sunhillow') || bodyLow.includes('austin') || bodyLow.includes('78758')) {
          property = 'Sunhillow Bnd';
        }

        const insert = db.prepare('INSERT INTO requests (uid, tenant_name, unit, property, description) VALUES (?, ?, ?, ?, ?)');
        const result = insert.run(email.uid, tenantName, unit, property, bodyText);
        const requestId = result.lastInsertRowid;

        const taskId = `MAINT-${requestId}`;
        const taskTitle = `Maintenance: ${property} Unit ${unit} (${tenantName})`;
        dashboardDb.prepare('INSERT INTO tasks (id, title, agent, status, priority, time) VALUES (?, ?, ?, ?, ?, ?)')
          .run(taskId, taskTitle, 'Groot', 'ASSIGNED', 'High', new Date().toLocaleString());
        
        dashboardDb.prepare('INSERT INTO logs (time, agent, action) VALUES (?, ?, ?)')
          .run(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 'Hawkeye', `Detected and assigned to Groot: ${taskId}`);

        const englishTemplate = `Hello, this is property management. We received a maintenance request for ${property} Unit ${unit}. The maintenance person typically visits on weekends. Please let us know when you can visit.`;
        const spanishTemplate = `Hola, somos de la administración de la propiedad. Recibimos una solicitud de mantenimiento para ${property} Unidad ${unit}. El encargado de mantenimiento suele visitar los fines de semana. Por favor, avísenos cuándo puede venir.`;

        const telegramMsg = `🔱 *New Maintenance Request Detected* 🔱\n\n` +
          `*ID:* ${taskId}\n` +
          `*Property:* ${property}\n` +
          `*Unit:* ${unit}\n` +
          `*Tenant:* ${tenantName}\n\n` +
          `*Description:* ${bodyText.substring(0, 300)}...\n\n` +
          `*Action:* Drafted response sent to savaliya.jignesh20@gmail.com.\n\n` +
          `*Maintenance Instructions (Weekend only):*\n` +
          `*Spanish:* ${spanishTemplate}\n\n` +
          `Pictures: ${downloadDir}`;

        console.log('TELEGRAM_NOTIFY:' + JSON.stringify({ message: telegramMsg }));

        const draftSubject = `Review Required: Maintenance Response for ${property} Unit ${unit}`;
        const draftBody = `Hi Ganesh,\n\nI've received a maintenance request from ${tenantName} for ${property} Unit ${unit}.\n\nDraft response to tenant:\n---\nSubject: Re: Maintenance Request - ${property} Unit ${unit}\n\nHi ${tenantName},\n\nWe received your request regarding "${bodyText.substring(0, 50)}...". Our technician visits on weekends. We will provide a specific timeline shortly.\n\nBest,\nProperty Management\n---\n\nNote: For KBW, I will try to combine this with other visits.`;

        const draftCmd = `export NODE_PATH=$NODE_PATH:${EMAIL_SKILL_DIR}/node_modules && node ${EMAIL_SKILL_DIR}/scripts/smtp.js send --to savaliya.jignesh20@gmail.com --subject "${draftSubject}" --body "${draftBody.replace(/"/g, "'")}"`;
        try {
          execSync(draftCmd, { timeout: 30000 });
        } catch (e) {
          console.error(`Failed to send draft email for UID ${email.uid}:`, e.message);
        }
      }
    }
  } catch (err) {
    console.error('Hawkeye Error:', err);
  }
}

async function sendDailyReminders() {
  console.log('Hawkeye: Sending daily reminders for open requests...');
  try {
    const openRequests = db.prepare("SELECT * FROM requests WHERE status != 'RESOLVED'").all();
    const now = new Date();
    
    for (const req of openRequests) {
      const created = new Date(req.created_at);
      const daysOpen = Math.floor((now - created) / (1000 * 60 * 60 * 24));
      
      let urgency = '';
      if (daysOpen >= 21) urgency = '⚠️ *URGENT: OVER 3 WEEKS OLD* ⚠️\n';

      const msg = `🔱 *Daily Maintenance Reminder* 🔱\n\n` +
        urgency +
        `*ID:* MAINT-${req.id}\n` +
        `*Property:* ${req.property}\n` +
        `*Unit:* ${req.unit}\n` +
        `*Days Open:* ${daysOpen}\n\n` +
        `Please check if visit is confirmed for this weekend.`;
      
      console.log('TELEGRAM_NOTIFY:' + JSON.stringify({ message: msg }));
    }
  } catch (err) {
    console.error('Hawkeye Reminder Error:', err);
  }
}
