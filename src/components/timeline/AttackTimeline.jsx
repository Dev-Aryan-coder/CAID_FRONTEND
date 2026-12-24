import React, { useState } from 'react';
import { Clock } from 'lucide-react';

export default function AttackTimeline({ events = [], contextTrailEvents = [], onSelectEvent }) {
  const [showContextTrail, setShowContextTrail] = useState(false);

  const timelineEvents = showContextTrail
    ? [...events, ...contextTrailEvents].sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    : events;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-slate-100">Attack Timeline</h2>
        </div>
        <button
          onClick={() => setShowContextTrail((v) => !v)}
          className={`text-[11px] px-2.5 py-1 rounded-md border transition cursor-pointer ${
            showContextTrail
              ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
              : 'bg-slate-800 border-slate-700 text-slate-300'
          }`}
        >
          {showContextTrail ? 'Showing ±15m Context Trail' : 'Show ±15m Context Trail'}
        </button>
      </div>

      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {timelineEvents.map((ev) => {
          const isContextOnly = ev.kill_chain_stage === 'benign';
          return (
            <div
              key={ev.event_id}
              onClick={() => onSelectEvent?.(ev)}
              className={`rounded-lg border p-2.5 text-xs cursor-pointer transition ${
                isContextOnly
                  ? 'border-slate-800/80 bg-slate-950/40 opacity-75'
                  : 'border-slate-800 bg-slate-950/80 hover:border-indigo-500/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400">{ev.timestamp}</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] uppercase text-sky-300">
                    {ev.source_system}
                  </span>
                  {ev.mitre_technique && (
                    <span className="px-1.5 py-0.5 rounded bg-orange-500/15 text-[10px] text-orange-300 border border-orange-500/30">
                      {ev.mitre_technique}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  Rule {ev.rule_score?.toFixed(2)} · ML {ev.ml_anomaly_score?.toFixed(2)}
                </span>
              </div>
              <div className="mt-1 font-medium text-slate-200">
                {ev.raw_actor} → <span className="text-indigo-300">{ev.action}</span> on {ev.target_asset_id} ({ev.outcome})
              </div>
              {ev.rule_name && <div className="mt-0.5 text-amber-200/90">Why: {ev.rule_name}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
