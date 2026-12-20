export async function fetchIncidents() {
  const res = await fetch('/api/incidents');
  if (!res.ok) throw new Error('Failed to load incidents');
  return res.json();
}

export async function fetchIncidentDetail(id) {
  const res = await fetch(`/api/incidents/${id}`);
  if (!res.ok) throw new Error('Failed to load incident detail');
  return res.json();
}

export async function fetchVisibility() {
  const res = await fetch('/api/visibility');
  if (!res.ok) throw new Error('Failed to load visibility');
  return res.json();
}

export async function fetchMetrics() {
  const res = await fetch('/api/metrics');
  if (!res.ok) throw new Error('Failed to load metrics');
  return res.json();
}

export async function replayHeroScenario() {
  const res = await fetch('/api/simulate/hero', { method: 'POST' });
  if (!res.ok) throw new Error('Replay failed');
  return res.json();
}

export async function decideAction(incidentId, actionId, decision) {
  const res = await fetch(`/api/incidents/${incidentId}/approve-action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actionId, decision, approvedBy: 'soc-analyst-01' }),
  });
  if (!res.ok) throw new Error('Action update failed');
  return res.json();
}

export async function markIncidentFalsePositive(incidentId, reason) {
  const res = await fetch(`/api/incidents/${incidentId}/mark-false-positive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason, createdBy: 'soc-analyst-01' }),
  });
  if (!res.ok) throw new Error('Failed to mark false positive');
  return res.json();
}

export async function simulateFalsifier(incidentId) {
  const res = await fetch(`/api/incidents/${incidentId}/simulate-falsifier`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Falsifier simulation failed');
  return res.json();
}
