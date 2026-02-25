# Business Monitor Skill

## Description
Consolidates and reports on business performance metrics across Rental Properties, Yamcrest, and Krish Paper Bags. Use to generate health reports, track sales trends, and monitor expansion progress.

## Commands

### Summary
Returns a high-level overview of all three businesses.

```bash
node skills/business-monitor/scripts/monitor.js summary
```

### Detailed Metrics
Returns detailed metrics for a specific pillar.

```bash
node skills/business-monitor/scripts/monitor.js details --business yamcrest
node skills/business-monitor/scripts/monitor.js details --business rental
node skills/business-monitor/scripts/monitor.js details --business paper-bags
```

## Data Sources
- **USER.md**: Primary source for static context (rent status, business info).
- **mission-control/database.sqlite**: Future source for dynamic metrics (sales, vacancy history).
