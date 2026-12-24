export const STAGES = [
  { id: 'initial_access', label: 'Break in' },
  { id: 'execution', label: 'Run code' },
  { id: 'privilege_escalation', label: 'Gain power' },
  { id: 'lateral_movement', label: 'Spread' },
  { id: 'exfiltration', label: 'Take data' },
];
export const OTHER_STAGE = { id: 'benign', label: 'Unusual' };

export const SOURCE_LABELS = {
  identity: 'Logins',
  cloud_iam: 'Cloud',
  endpoint: 'Computers',
  database: 'Database',
  network: 'Network',
};

export const STATUS_LABELS = { OPEN: 'Open', CONTAINED: 'Contained', FALSE_POSITIVE: 'False positive' };

export const stageLabel = (id) => STAGES.find((s) => s.id === id)?.label || OTHER_STAGE.label;

/** "GEN-01 Burst of failed logins" becomes "Burst of failed logins". */
export const ruleText = (event) => event.rule_name?.replace(/^[A-Z]+-\d+\s+/, '') || 'Unusual behaviour found by ML';

export const clock = (iso = '') => iso.slice(11, 16);
export const day = (iso = '') => iso.slice(0, 10);

// Windows events are stored by number, which means nothing to most people.
const WINDOWS_EVENTS = {
  1: (p) => `Ran ${p}`,
  3: (p) => `${p} connected out`,
  10: (p) => `${p} read memory`,
  11: (p) => `${p} wrote a file`,
  1102: () => 'Security log cleared',
  4104: () => 'PowerShell script ran',
  4662: () => 'Directory data read',
  4688: (p) => `Ran ${p}`,
  4697: () => 'Service installed',
  4720: () => 'User account created',
  4728: () => 'Added to a group',
  4732: () => 'Added to a group',
  4756: () => 'Added to a group',
  4769: () => 'Service ticket requested',
  7045: () => 'Service installed',
};

/** "powershell_encoded_exec" and "AttachUserPolicy" become readable words. */
export function words(action = '') {
  const [, number, program = 'a program'] = action.match(/^Windows (\d+)(?: (.+))?$/) || [];
  if (WINDOWS_EVENTS[number]) return WINDOWS_EVENTS[number](program);
  const text = action.replace(/_/g, ' ').replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').replace('Win RM', 'WinRM');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Joins repeats of the same step, so 12 failed logins become one box marked x12. */
export function groupSteps(events = []) {
  const groups = [];
  for (const event of events) {
    const last = groups[groups.length - 1];
    const same = last && ['action', 'raw_actor', 'target_asset_id', 'kill_chain_stage'].every((k) => last.event[k] === event[k]);
    if (same) last.events.push(event);
    else groups.push({ id: event.event_id, event, events: [event] });
  }
  return groups;
}
