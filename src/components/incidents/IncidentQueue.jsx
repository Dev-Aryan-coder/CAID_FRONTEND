import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { SEVERITY_STYLES } from '../../utils/formatters';

export default function IncidentQueue({ incidents, selectedId, onSelect }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const filtered = incidents.filter((inc) =>
    statusFilter === 'ALL' ? true : inc.status === statusFilter
  );

  return (
    <aside className="xl:col-span-3 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          Incidents &amp; History
        </h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300"
        >
          <option value="ALL">All</option>
          <option value="OPEN">Open</option>
          <option value="CONTAINED">Contained</option>
          <option value="FALSE_POSITIVE">False Positive</option>
        </select>
      </div>

      <div className="space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
            No incidents yet. Click <strong>Replay Attack Stream</strong> to ingest simulated multi-stage logs.
          </div>
        )}
        {filtered.map((inc) => (
          <button
            key={inc.incident_id}
            onClick={() => onSelect(inc.incident_id)}
            className={`w-full text-left rounded-xl border p-3.5 transition cursor-pointer ${
              selectedId === inc.incident_id
                ? 'border-indigo-500 bg-indigo-950/25'
                : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-mono font-bold text-indigo-300">{inc.incident_id}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${SEVERITY_STYLES[inc.severity] || SEVERITY_STYLES.MEDIUM}`}>
                {inc.severity} · {inc.risk_score}/100
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-100 line-clamp-2">{inc.title}</div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
              <span>👤 {inc.primary_entity_id}</span>
              <span className="uppercase px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                {inc.mode}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
              <span>Blast Radius: {inc.blast_radius_hops} hop(s)</span>
              <span>Status: {inc.status}</span>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
