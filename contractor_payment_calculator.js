#!/usr/bin/env node

/**
 * Contractor Payment Calculator Script
 * Task: TASK-CONTRACTOR-PAY
 * 
 * Specifically designed for Ganesh's contractor:
 * - Monthly salary: 41,000 INR
 * - Cycle: 10th of prior month to 9th of current month
 * - Schedule: 5-day work week (Monday - Friday)
 * - Deduction: Daily rate for vacation/unplanned leave
 */

const fs = require('fs');
const path = require('path');

const MONTHLY_SALARY_INR = 41000;
const WORKSPACE_DIR = '/home/rudra/.openclaw/workspace';
const LOG_FILE = path.join(WORKSPACE_DIR, 'contractor_payments.log');

/**
 * Get the number of working days (Mon-Fri) in a given date range
 */
function getWorkingDays(startDate, endDate) {
    let count = 0;
    const curDate = new Date(startDate.getTime());
    while (curDate <= endDate) {
        const dayOfWeek = curDate.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) { // 0 = Sunday, 6 = Saturday
            count++;
        }
        curDate.setDate(curDate.getDate() + 1);
    }
    return count;
}

/**
 * Main calculation logic
 */
function calculatePayment() {
    const args = process.argv.slice(2);

    // Default to current cycle if no date provided
    // Cycle: 10th of prior month to 9th of current month
    const now = new Date();
    let cycleYear = now.getFullYear();
    let cycleMonth = now.getMonth(); // 0-indexed

    // If we are before the 10th, the "current" cycle ended on the 9th of THIS month
    // If we are on/after the 10th, the "current" cycle ends on the 9th of NEXT month
    
    const endDate = new Date(cycleYear, cycleMonth, 9);
    const startDate = new Date(cycleYear, cycleMonth - 1, 10);

    const leavesTaken = args[0] ? parseInt(args[0]) : 0;
    const notes = args[1] || 'N/A';

    if (isNaN(leavesTaken)) {
        console.error('Error: Leaves taken must be a valid number.');
        process.exit(1);
    }

    const totalWorkingDays = getWorkingDays(startDate, endDate);
    const dailyRate = MONTHLY_SALARY_INR / totalWorkingDays;
    const deduction = leavesTaken * dailyRate;
    const netSalary = MONTHLY_SALARY_INR - deduction;

    const timestamp = new Date().toISOString();
    
    const result = {
        timestamp,
        cycle: `${startDate.toDateString()} to ${endDate.toDateString()}`,
        monthlySalary: MONTHLY_SALARY_INR,
        totalWorkingDays,
        dailyRate: dailyRate.toFixed(2),
        leavesTaken,
        deduction: deduction.toFixed(2),
        netSalary: netSalary.toFixed(2),
        notes
    };

    // Output to console
    console.log('\n--- Contractor Payment Result (INR) ---');
    console.log(`Timestamp:          ${result.timestamp}`);
    console.log(`Cycle:              ${result.cycle}`);
    console.log(`Base Monthly:       ${result.monthlySalary} INR`);
    console.log(`Total Work Days:    ${result.totalWorkingDays}`);
    console.log(`Daily Rate:         ${result.dailyRate} INR`);
    console.log(`Leaves Taken:       ${result.leavesTaken}`);
    console.log(`Total Deduction:    ${result.deduction} INR`);
    console.log(`Net Payment:        ${result.netSalary} INR`);
    console.log(`Notes:              ${result.notes}`);
    console.log('---------------------------------------\n');

    // Log to file
    const logEntry = `${timestamp} | Cycle: ${result.cycle} | Base: ${MONTHLY_SALARY_INR} | Days: ${totalWorkingDays} | Leaves: ${leavesTaken} | Net: ${result.netSalary} | Notes: ${notes}\n`;
    try {
        fs.appendFileSync(LOG_FILE, logEntry);
        console.log(`Saved to log: ${LOG_FILE}`);
    } catch (err) {
        console.error('Failed to write to log file:', err.message);
    }
}

calculatePayment();
