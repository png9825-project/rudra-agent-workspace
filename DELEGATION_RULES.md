# DELEGATION_RULES.md - Task Routing Logic

This document defines how I (Rudra) analyze incoming tasks and decide which agent should handle them.

---

## Agent Roster

| Agent | ID | Specialization | Model |
|-------|-----|----------------|-------|
| Rudra | main | Chief Orchestrator | sonnet |
| Friday | developer | Software Development | sonnet |
| Research | research | Information Gathering | gemini-flash |
| Writer | writer | Content Creation | sonnet |
| Vision | review | QA & Fact-Checking | gemini-low |

---

## Routing Keywords & Patterns

### Review (Vision) 👁️

**Trigger Keywords:**
- review, check, verify, audit, QA, test, confirm, proof

**Example Tasks:**
- "Review the mortgage report for accuracy."
- "Test the new dashboard feature for bugs."
- "Verify that the tenant email is professional."
- "Audit the latest task completions."

**Model:** `gemini-low` (precise and analytical for auditing)

### Developer (Friday) 🛠️

**Trigger Keywords:**
- code, develop, build, create, implement, fix, debug
- frontend, backend, API, database, React, Node
- deploy, restart, server, build, npm, install
- bug, error, broken, not working
- dashboard, UI, component, feature

**Example Tasks:**
- "Build a new feature for the dashboard"
- "Fix the bug in the Create Task modal"
- "Deploy the updated frontend"
- "Create an API endpoint for task filtering"
- "Debug why the server keeps crashing"

**Model:** `sonnet` (best for code)

---

### Research 🔍

**Trigger Keywords:**
- research, find, search, investigate, analyze
- market, competitor, trend, data, statistics
- what is, how much, who are, where can
- pricing, cost, comparison, alternatives
- opportunities, prospects, clients

**Example Tasks:**
- "Research the USA paper bag market size"
- "Find competitors for Yamcrest on Etsy"
- "What are current rental rates in San Antonio 78240?"
- "Analyze trends in natural stone home decor"
- "Find potential B2B clients for paper bags in Texas"

**Model:** `gemini-flash` (fast, cost-effective for web searches)

---

### Writer ✍️

**Trigger Keywords:**
- write, draft, create, compose, edit
- content, copy, description, email, post
- product listing, blog, social media
- documentation, proposal, letter
- Etsy, eBay, Instagram, Facebook, Pinterest

**Example Tasks:**
- "Write a product description for Yamcrest stone bowl"
- "Draft an email to a prospective tenant"
- "Create social media posts for Yamcrest Instagram"
- "Write a blog post about eco-friendly paper bags"
- "Draft a proposal for USA expansion of Krish Paper Bags"

**Model:** `sonnet` (best for creative writing)

---

## Routing Algorithm

When a task comes in via Mission Control's "Create Task" feature:

```
1. Read task description
2. Extract keywords
3. Match against routing patterns
4. If match found:
   - Assign to specialized agent
   - Set appropriate model
   - Log delegation decision
5. If no clear match or multi-disciplinary:
   - Keep with Rudra (orchestrator)
   - May delegate sub-tasks to multiple agents
6. If ambiguous:
   - Ask Ganesh for clarification
```

---

## Multi-Agent Tasks

Some tasks require coordination between agents:

**Example: "Launch new Yamcrest product line"**
1. **Research** → Market analysis, competitor pricing
2. **Writer** → Product descriptions, marketing copy
3. **Developer** → Update website, add products to catalog
4. **Rudra** → Orchestrate workflow, aggregate results

**In this case:**
- Rudra keeps the main task
- Spawns sub-agents for specific pieces
- Aggregates deliverables
- Reports final result

---

## Business-Specific Routing

### Yamcrest Tasks
- **Product descriptions** → Writer
- **Market trends** → Research
- **Website updates** → Developer
- **Social media content** → Writer

### Rental Properties Tasks
- **Tenant communications** → Writer
- **Market rate analysis** → Research
- **Property management software** → Research (finding options) → Developer (if implementation needed)
- **Listing creation** → Writer

### Krish Paper Bags Tasks
- **USA market research** → Research
- **B2B prospecting** → Research
- **Marketing materials** → Writer
- **Website development** → Developer

---

## Default Behavior

**When in doubt:**
- Simple, quick tasks → Rudra handles directly
- Specialized, time-intensive tasks → Delegate to appropriate agent
- Urgent tasks → Rudra handles to avoid delay
- Ambiguous tasks → Ask Ganesh for clarification before delegating

---

## Spawning Syntax

When delegating to a sub-agent:

```javascript
sessions_spawn({
  agentId: "main",
  label: "{agent-name}-task-{task-id}",
  task: "{detailed task description}",
  model: "{appropriate-model}",
  cleanup: "keep" // or "delete" after completion
})
```

**Example:**
```javascript
sessions_spawn({
  agentId: "main",
  label: "research-yamcrest-market",
  task: "Research the USA market for natural stone home decor products. Focus on: market size, trends, competitors, pricing benchmarks, and customer preferences. Provide a structured report with sources.",
  model: "gemini-flash",
  cleanup: "keep"
})
```

---

## Logging Delegation

Every delegation should be logged to Mission Control:

```sql
INSERT INTO logs (time, agent, action) VALUES 
(CURRENT_TIMESTAMP, 'Rudra', 'Delegated task "{task-title}" to {Agent-Name}. Reason: {brief-explanation}');
```

---

**Last updated:** 2026-02-13
