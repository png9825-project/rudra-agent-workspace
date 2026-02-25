#!/usr/bin/env node

/**
 * Contractor Payment Reporter
 * Runs on the 5th of each month to prepare the payment report for Ganesh.
 * Uses contractor_payment_calculator.js logic.
 */

const { execSync } = require('child_process');
const path = require('path');

const CALCULATOR_PATH = path.join(__dirname, 'contractor_payment_calculator.js');

// This would typically pull from a database or a file where leaves are tracked
// For now, we'll assume 0 leaves unless specifically noted
const LEAVES = 0; 
const NOTES = "Automated monthly report generation";

try {
    const output = execSync(`node ${CALCULATOR_PATH} ${LEAVES} "${NOTES}"`).toString();
    console.log("Monthly Contractor Payment Report Prepared:");
    console.log(output);
    
    // In a real scenario, this would send an email or message to Ganesh
    // message.send({ to: "Ganesh", body: output });
} catch (error) {
    console.error("Failed to generate monthly report:", error.message);
}
