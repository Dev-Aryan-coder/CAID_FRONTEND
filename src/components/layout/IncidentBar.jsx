import { ChevronDown } from 'lucide-react';
import { STATUS_LABELS } from '../../utils/formatters';
import { CountUp, Severity, Tag } from '../ui/kit';

/** Keeps the open incident in view on every Investigate page, and lets you switch it. */
export default function IncidentBar({ incident, incidents, onSelect }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 lg:px-6">
      <label className="relative">
        <span className="sr-only">Open incident</span>
        <select
          value={incident.incident_id}
          onChange={(e) => onSelect(e.target.value)}
          className="h-8 appearance-none rounded-lg border border-line bg-raised pl-3 pr-8 font-mono text-sm hover:border-strong"
        >
          {!incidents.some((i) => i.incident_id === incident.incident_id) && <option>{incident.incident_id}</option>}
          {incidents.map((i) => <option key={i.incident_id} value={i.incident_id}>{i.incident_id} (risk {i.risk_score})</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-2 size-4 text-dim" />
      </label>
      <p className="min-w-0 flex-1 basis-60 truncate text-sm font-medium" title={incident.title}>{incident.title}</p>
      <div className="flex items-center gap-2">
        <Tag tone="faint">{STATUS_LABELS[incident.status] || incident.status}</Tag>
        <Severity level={incident.severity} />
        <span className="ml-2 text-2xl font-semibold tabular-nums"><CountUp value={incident.risk_score} /></span>
        <span className="text-xs text-dim">risk</span>
      </div>
    </div>
  );
}
