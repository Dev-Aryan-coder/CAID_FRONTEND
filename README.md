# CAID Frontend — Cyber AI Defence SOC Dashboard

**CAID (Cyber AI Defence)** is an entity-aware, cross-platform multi-stage cyberattack correlation, kill-chain graph reconstruction, and falsifier-verified AI investigation platform built for **PS-01 // Cybersecurity**.

This repository (`CAID_FRONTEND`) contains the **React 19 + Vite + Tailwind CSS v4** Security Operations Center (SOC) investigation dashboard.

- **Frontend Repository:** `https://github.com/Dev-Aryan-coder/CAID_FRONTEND.git`
- **Backend + AI/ML Repository:** `https://github.com/Dev-Aryan-coder/CAID_BACKEND_AIML.git`

---

## Core Capabilities

- **Live Multi-Stage Incident Queue:** Real-time Server-Sent Events (`GET /api/stream/incidents`) streaming correlated incidents with risk scores, severity badges, MITRE ATT&CK stages, and alert compression metrics (`Raw Events → Suspicious Triggers → Correlated Incidents`).
- **Interactive Kill-Chain Attack Graph (`@xyflow/react`):** Visualizes entity-resolved relationships (`User / Identity → Host / Endpoint → Cloud IAM → Production Database → External IP`) with clickable nodes/edges.
- **Evidence Drawer:** Click any stage or graph node to inspect the exact underlying ECS-normalized log event IDs, timestamps, source systems, IP addresses, and Isolation Forest anomaly scores.
- **Chronological Attack Timeline:** Reconstructs multi-stage attack progression across Initial Access, Privilege Escalation, Lateral Movement, Data Access, and Exfiltration.
- **Falsifier-Verified AI Case File Panel:** Displays the Groq Multi-LLM investigation output (`Router`, `Investigator`, `Challenger`, `Report Writer`, `Guard`) alongside **4 deterministic Plain-Code Falsifier checks** (Citation Existence/Ownership, Temporal Causality, Claim-vs-Evidence Gate, and Independent Risk Re-computation).
- **Human-in-the-Loop Response & Feedback:**
  - Approve or reject recommended containment actions (`POST /api/incidents/{id}/approve-action`).
  - Mark false positives to feed the Pitfall Registry (`POST /api/incidents/{id}/mark-false-positive`).
  - Trigger a live **Test Falsifier** demonstration (`POST /api/incidents/{id}/simulate-falsifier`) to watch plain-code checks catch and downgrade an unsupported exfiltration claim.
- **Telemetry Visibility & Hero Scenario Replay:** Shows connected vs. missing log sources (`GET /api/visibility`) and triggers the simulated multi-stage attack replay (`POST /api/simulate/hero`).

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **UI Framework** | React `19.3.1` + Vite `8.4.3` | Fast SPA development and production bundling |
| **Styling** | Tailwind CSS `^4.3.5` (`@tailwindcss/vite`) | Dark SOC theme and responsive layout |
| **Attack Graph** | `@xyflow/react` `^13.1.0` | Interactive node-and-edge kill-chain graph |
| **Charts** | `recharts` `^3.11.3` | Risk and telemetry visualizations |
| **Icons** | `lucide-react` `^1.94.0` | Crisp security & status iconography |
| **Realtime** | Native `EventSource` (SSE) | Live incident updates without polling |

---

## Project Structure

```text
CAID/
├── index.html
├── package.json
├── vite.config.js                  # Proxies /api -> http://localhost:8080
└── src/
    ├── App.jsx                     # Root app shell
    ├── main.jsx                    # React entry point
    ├── index.css                   # Tailwind v4 imports & base styles
    ├── api/
    │   └── caidApi.js              # REST + SSE client for Spring Boot backend
    ├── hooks/
    │   └── useCaidSoc.js           # Central SOC state, SSE listener, and actions
    ├── pages/
    │   └── SocDashboard.jsx        # Main 3-column SOC investigation workspace
    ├── components/
    │   ├── layout/
    │   │   └── Topbar.jsx          # Hero replay trigger, source visibility, status
    │   ├── dashboard/
    │   │   └── KPIStrip.jsx        # Alert compression & active incident metrics
    │   ├── incidents/
    │   │   └── IncidentQueue.jsx   # Prioritized incident list with risk badges
    │   ├── graph/
    │   │   ├── AttackGraph.jsx     # React Flow kill-chain graph
    │   │   └── EvidenceDrawer.jsx  # Raw/ECS evidence inspector per event/node
    │   ├── timeline/
    │   │   └── AttackTimeline.jsx  # Chronological stage-by-stage attack story
    │   └── ai/
    │       └── CaseFilePanel.jsx   # AI investigation, Falsifiers & response approval
    └── utils/
        └── formatters.js           # Date, risk, severity, and badge helpers
```

---

## Prerequisites

- **Node.js** `18+` (or `20+` LTS) and **npm**
- **CAID Backend & ML/AI Service** running locally (see `CAID_BACKEND_AIML` README):
  - Spring Boot API on `http://localhost:8080`
  - FastAPI ML & Groq AI Service on `http://localhost:8001`
  - MySQL 8.0 database `CAID_db`

---

## Getting Started

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/Dev-Aryan-coder/CAID_FRONTEND.git
cd CAID_FRONTEND
npm install
```

### 2. Run in Development Mode

Vite is configured in `vite.config.js` to run on port `5173` and proxy all `/api/*` requests to `http://localhost:8080`:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on `http://localhost:5173` with `/api` proxy |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across `src/` |

---

## Backend API Endpoints Consumed

All requests go through `/api` (proxied to Spring Boot `:8080`):

- `GET /api/incidents` — List all correlated incidents ordered by risk
- `GET /api/incidents/{id}` — Fetch full incident details, events, graph nodes/edges, and AI case file
- `POST /api/incidents/{id}/approve-action` — Approve/execute a recommended defensive response
- `POST /api/incidents/{id}/mark-false-positive` — Flag false positive & record in Pitfall Registry
- `POST /api/incidents/{id}/simulate-falsifier` — Run live Falsifier hallucination-catch demo
- `POST /api/simulate/hero` — Replay the multi-stage Hero Attack Scenario into ingestion
- `GET /api/visibility` — Connected vs. missing telemetry sources
- `GET /api/metrics` — Raw events, suspicious triggers, correlated incidents, and compression ratio
- `GET /api/stream/incidents` — Server-Sent Events (SSE) stream for real-time dashboard updates
