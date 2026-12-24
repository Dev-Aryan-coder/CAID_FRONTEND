# CAID dashboard

The React dashboard for **CAID: Cyber AI Defence**, which turns scattered security alerts into one attack story and checks what the AI says about it. Built for hackathon problem statement **PS-01, Cybersecurity**.

The backend, ML service and test results are in [CAID_BACKEND_AIML](https://github.com/Dev-Aryan-coder/CAID_BACKEND_AIML).

## What you can do

- **Watch an attack grow:** click **Replay attack** and the attack flow and score build up step by step. Press **Play** to watch any past attack again.
- **See why:** each event shows the rule that flagged it, and **Risk score** shows how the score adds up.
- **Check the AI:** each sentence shows its evidence, and unsupported sentences are crossed out. A label shows whether the report is live AI, a saved answer or rule-based.
- **Try to fool it:** **AI report > Try to fool the checks** tests the five Falsifiers with an invented claim, without changing the real report.
- **Decide:** approve or reject each recommended action, or mark the incident as a false positive. CAID records decisions and does not carry them out.
- **Turn animations on or off:** use the switch at the bottom of the sidebar. By default CAID follows the computer's animation setting.
- **Find things fast:** press **Ctrl K** to jump to any page or incident.
- **Share it:** **Response > Download PDF report** saves the open incident. The PDF supports English and Western European letters.

## Set up

You need **Node.js 22.12 or newer** (or 20.19 and later in version 20) and the CAID backend running on port 8080.

```powershell
git clone https://github.com/Dev-Aryan-coder/CAID_FRONTEND.git
cd CAID_FRONTEND
npm install
```

Create a file named `.env` in this folder with the same key as the backend:

```properties
CAID_API_KEY=THE_SAME_KEY_AS_THE_BACKEND
```

Then start it and open http://localhost:5173:

```powershell
npm run dev
```

The local Vite server adds the key to each request, so it never reaches the browser. The built version from `npm run build` cannot do this. To host it, put it behind a server that forwards `/api` and adds the `X-API-Key` header.

## Problems

| What you see | What to do |
|---|---|
| "Cannot reach the CAID backend", or "Not connected" | Check that the backend is running and that both keys match, then restart `npm run dev` |
| "Rule-based, no AI" | Groq keys are missing or the daily limit is used up |
| "AI service offline" | Start the ML service on port 8001 |

## Main files

| File | Purpose |
|---|---|
| `src/navigation.js` | Sidebar pages, names and icons |
| `src/App.jsx` | Layout, page switching and shortcuts |
| `src/pages/` | One file per sidebar page |
| `src/components/ui/kit.jsx` | Shared cards, tags, buttons and meters |
| `src/components/graph/` | Attack flow: layouts, boxes and lines |
| `src/hooks/useCaidSoc.js` | Data loading, live updates and actions |
| `src/utils/incidentReport.js` | PDF report |
| `vite.config.js` | Local server, API forwarding and key |

The design uses black, grey and white only. Urgency is shown by brightness and filled bars, never by colour alone.

Built with React 19, Vite 8, Tailwind CSS 4, React Flow, dagre and jsPDF. The layout ideas were inspired by Aceternity UI, EvilCharts, BoardUI and beUI; no code was copied from them.
