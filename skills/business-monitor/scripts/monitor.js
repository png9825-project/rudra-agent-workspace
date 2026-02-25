const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const DB_PATH = path.resolve(__dirname, '../../../mission-control/database.sqlite');

// Mock Data (Based on USER.md)
const MOCK_DATA = {
  rental: {
    name: "Rental Properties",
    properties: [
      { location: "Austin, TX (78758)", type: "Duplex", status: "2/2 Rented", notes: "Fully occupied" },
      { location: "San Antonio, TX (78240)", type: "Four-plex", status: "3/4 Rented", notes: "1 Unit Vacant - Active Search ⚠️" }
    ],
    metrics: {
      occupancyRate: "83%", // 5/6 units
      pendingActions: ["Find tenant for San Antonio unit"]
    }
  },
  yamcrest: {
    name: "Yamcrest (Natural Stone)",
    channels: ["Website (yamcrest.com)", "Etsy", "eBay"],
    metrics: {
      monthlySales: "TBD (Connect DB)",
      topProduct: "Natural Stone Coasters (Placeholder)"
    },
    status: "Operational"
  },
  'paper-bags': {
    name: "Krish Paper Bags",
    market: "India (Current)",
    goal: "US Expansion",
    metrics: {
      leads: 0,
      activeDeals: 0
    },
    status: "Planning / Expansion Strategy"
  }
};

// Helper: Attempt to read from SQLite (Future Implementation)
function getDbMetrics() {
  if (!fs.existsSync(DB_PATH)) return null;
  try {
    // Example: const output = execSync(`sqlite3 ${DB_PATH} "SELECT * FROM metrics;"`, { encoding: 'utf-8' });
    // return parseOutput(output);
    return null; // Not implemented yet
  } catch (e) {
    return null;
  }
}

// Command Parsers
const args = process.argv.slice(2);
const command = args[0];
const businessFlagIndex = args.indexOf('--business');
const businessType = businessFlagIndex !== -1 ? args[businessFlagIndex + 1] : null;

function printHeader(text) {
  console.log(`\n=== ${text.toUpperCase()} ===`);
}

function formatRental(data) {
  let output = `Business: ${data.name}\n`;
  output += `Occupancy: ${data.metrics.occupancyRate}\n`;
  output += `Properties:\n`;
  data.properties.forEach(p => {
    output += `  - ${p.location} (${p.type}): ${p.status} [${p.notes}]\n`;
  });
  if (data.metrics.pendingActions.length) {
    output += `\nActions Needed:\n`;
    data.metrics.pendingActions.forEach(a => output += `  [!] ${a}\n`);
  }
  return output;
}

function formatYamcrest(data) {
  let output = `Business: ${data.name}\n`;
  output += `Status: ${data.status}\n`;
  output += `Channels: ${data.channels.join(', ')}\n`;
  output += `Metrics:\n`;
  output += `  - Monthly Sales: ${data.metrics.monthlySales}\n`;
  output += `  - Top Product: ${data.metrics.topProduct}\n`;
  return output;
}

function formatPaperBags(data) {
  let output = `Business: ${data.name}\n`;
  output += `Market: ${data.market} -> Goal: ${data.goal}\n`;
  output += `Status: ${data.status}\n`;
  output += `Metrics:\n`;
  output += `  - Leads: ${data.metrics.leads}\n`;
  output += `  - Active Deals: ${data.metrics.activeDeals}\n`;
  return output;
}

function run() {
  if (command === 'summary') {
    printHeader("Business Summary Report");
    console.log(formatRental(MOCK_DATA.rental));
    console.log("-".repeat(30) + "\n");
    console.log(formatYamcrest(MOCK_DATA.yamcrest));
    console.log("-".repeat(30) + "\n");
    console.log(formatPaperBags(MOCK_DATA['paper-bags']));
  } else if (command === 'details') {
    if (!businessType || !MOCK_DATA[businessType]) {
      console.error("Error: Please specify a valid business using --business <rental|yamcrest|paper-bags>");
      return;
    }
    printHeader(`${MOCK_DATA[businessType].name} Details`);
    if (businessType === 'rental') console.log(formatRental(MOCK_DATA.rental));
    else if (businessType === 'yamcrest') console.log(formatYamcrest(MOCK_DATA.yamcrest));
    else if (businessType === 'paper-bags') console.log(formatPaperBags(MOCK_DATA['paper-bags']));
  } else {
    console.log("Usage:");
    console.log("  node monitor.js summary");
    console.log("  node monitor.js details --business <rental|yamcrest|paper-bags>");
  }
}

run();
