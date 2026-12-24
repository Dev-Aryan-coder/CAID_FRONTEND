import {
  BrainCircuit, Clock, Gauge, LayoutDashboard, ListFilter, RadioTower, ShieldCheck, Waypoints, Workflow,
} from 'lucide-react';

export const NAV = [
  {
    group: 'Monitor',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard, hint: 'What needs attention now' },
      { id: 'incidents', label: 'Incidents', icon: ListFilter, hint: 'Every incident, with search and filters' },
    ],
  },
  {
    group: 'Investigate',
    incident: true,
    items: [
      { id: 'graph', label: 'Attack flow', icon: Waypoints, hint: 'How the attack moved, step by step' },
      { id: 'timeline', label: 'Timeline', icon: Clock, hint: 'Every event in order, with the reason it was flagged' },
      { id: 'score', label: 'Risk score', icon: Gauge, hint: 'How the score adds up' },
      { id: 'report', label: 'AI report', icon: BrainCircuit, hint: 'What the AI says, checked against the evidence' },
      { id: 'response', label: 'Response', icon: ShieldCheck, hint: 'Approve or reject recommended actions' },
    ],
  },
  {
    group: 'System',
    items: [
      { id: 'sources', label: 'Log sources', icon: RadioTower, hint: 'Which logs CAID can see' },
      { id: 'pipeline', label: 'How it works', icon: Workflow, hint: 'From raw logs to a decision' },
    ],
  },
];

export const PAGES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, { ...i, incident: Boolean(g.incident) }])));
