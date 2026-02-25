# Multi-Agent Architecture for Ganesh's Businesses

## 1. Core Architecture
**Rudra (Orchestrator/PM):**
- **Role:** Main point of contact for Ganesh.
- **Responsibility:** Interprets goals, breaks them into tasks, assigns them to specialized agents, and performs final quality control (QC).
- **Tooling:** Jira management, Mission Control sync, final communication.

## 2. Specialized Agents (The Squad)

### **Friday (Development & Systems)**
- **Why:** To maintain your Mission Control dashboard, automate property tracking scripts, and handle any technical integrations (like connecting paper bag suppliers to a CRM).
- **Specialty:** React, Node.js, SQLite, API integrations.

### **Fury (Market Intelligence & Outreach)**
- **Why:** Crucial for the **Paper Bag** business expansion. This agent handles lead generation, researches US distributors, and drafts high-conversion outreach emails.
- **Specialty:** Web research, business development, cold outreach strategy.

### **Groot (Operations & Maintenance)**
- **Why:** Manages the **Rental Properties**. Tracks lease expiry dates, scans emails for maintenance requests, and maintains the documentation tracker.
- **Specialty:** Document organization, scheduling, routine follow-ups.

### **Hawkeye (Support & Logistics)**
- **Why:** Handles the "squeaky wheel" tasks like the **Indigo Baggage** issue. Moniters status changes 24/7 and pings the Orchestrator (Rudra) only when action is needed.
- **Specialty:** Logistics tracking, support ticket monitoring.

## 3. Memory Management Strategy

To prevent "hallucinations" and ensure agents don't lose context, we use a **Tiered Memory System**:

### **Level 1: Global Truth (MEMORY.md)**
- Accessible by all agents.
- Contains the absolute status of businesses, family preferences, and critical contact info.

### **Level 2: Session Context (Vector DB)**
- Each agent has a local "scratchpad" for their specific task.
- *Example:* Friday's memory contains code snippets; Hawkeye's memory contains baggage claim IDs.

### **Level 3: Inter-Agent Handshake**
- When Rudra hands off a task to Fury, he passes a "Context Packet" (JSON).
- This packet contains only the relevant info needed for that specific sub-task, keeping the token cost low and focus high.

## 4. Communication Flow
1. **Ganesh** sends goal to **Rudra**.
2. **Rudra** creates Jira ticket and updates Mission Control.
3. **Rudra** spawns a **Sub-Agent** (e.g., Fury) with a specific prompt.
4. **Sub-Agent** performs task and reports back to **Rudra**.
5. **Rudra** reviews, notifies **Ganesh**, and closes the loop.
