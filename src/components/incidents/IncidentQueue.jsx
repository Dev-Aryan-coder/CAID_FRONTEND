import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, User } from 'lucide-react';
import { SEVERITY_STYLES } from '../../utils/formatters';
import { CardSpotlight } from '../ui/card-spotlight';

export default function IncidentQueue({ incidents, selectedId, onSelect }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const listRef = useRef(null);

  // Keep the open incident in view, because the list reorders as scores change.
  useEffect(() => {
    const list = listRef.current;
    const card = list?.querySelector(`[data-incident="${selectedId}"]`);
    if (!card) return;
    const offset = card.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (offset < 0 || offset + card.offsetHeight > list.clientHeight) {
      list.scrollTo({ top: list.scrollTop + offset - 8, behavior: 'smooth' });
    }
  }, [selectedId, incidents]);
  const filtered = incidents.filter((inc) =>
    statusFilter === 'ALL' ? true : inc.status === statusFilter
  );

  return (
    <aside className="xl:col-span-3 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          Incidents &amp; History
        </h2>
        <select
          id="incident-status-filter"
          name="incident-status-filter"
          aria-label="Filter incidents by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-950/90 border border-slate-800 rounded-md px-2 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-indigo-500/60"
        >
          <option value="ALL">All</option>
          <option value="OPEN">Open</option>
          <option value="CONTAINED">Contained</option>
          <option value="FALSE_POSITIVE">False Positive</option>
        </select>
      </div>

      <div ref={listRef} className="space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-500">
            No incidents yet. Click <strong>Replay Attack Stream</strong> to ingest simulated multi-stage logs.
          </div>
        )}
        {filtered.map((inc) => {
          const isSelected = selectedId === inc.incident_id;
          return (
            <CardSpotlight
              key={inc.incident_id}
              radius={180}
              color={isSelected ? 'rgba(99, 102, 241, 0.25)' : 'rgba(148, 163, 184, 0.12)'}
              className={
                isSelected
                  ? 'border-indigo-500/80 bg-indigo-950/25 shadow-[0_0_20px_-8px_rgba(99,102,241,0.65)]'
                  : 'border-slate-800/90 hover:border-slate-700'
              }
            >
              <button
                data-incident={inc.incident_id}
                onClick={() => onSelect(inc.incident_id)}
                className="w-full text-left p-3.5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-mono font-bold text-indigo-300">
                    {inc.incident_id}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                      SEVERITY_STYLES[inc.severity] || SEVERITY_STYLES.MEDIUM
                    }`}
                  >
                    {inc.severity} · {inc.risk_score}/100
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-100 line-clamp-2">
                  {inc.title}
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1 font-mono">
                    <User className="w-3 h-3 text-slate-500" />
                    {inc.primary_entity_id}
                  </span>
                  <span className="uppercase px-1.5 py-0.5 rounded bg-slate-800/90 border border-slate-700/60 text-[10px] text-indigo-200 font-medium">
                    {inc.mode}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Blast Radius: {inc.blast_radius_hops} hop(s)</span>
                  <span
                    className={
                      inc.status === 'CONTAINED'
                        ? 'text-emerald-400 font-medium'
                        : inc.status === 'FALSE_POSITIVE'
                        ? 'text-slate-400'
                        : 'text-amber-300/90 font-medium'
                    }
                  >
                    Status: {inc.status}
                  </span>
                </div>
              </button>
            </CardSpotlight>
          );
        })}
      </div>
    </aside>
  );
}
