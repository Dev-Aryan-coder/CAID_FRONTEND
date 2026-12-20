import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function KPIStrip({ metrics }) {
  const compressionData = [
    { stage: 'Raw Logs', count: metrics.rawEvents || 0, color: '#38bdf8' },
    { stage: 'Triggers', count: metrics.triggers || 0, color: '#f59e0b' },
    { stage: 'Incidents', count: metrics.incidents || 0, color: '#f43f5e' },
  ];

  return (
    <section className="px-6 py-4 grid grid-cols-1 lg:grid-cols-6 gap-3 border-b border-slate-800/70">
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
        <div className="text-[11px] text-slate-400 uppercase">Raw Logs Ingested</div>
        <div className="text-2xl font-bold text-sky-400 mt-1">{metrics.rawEvents}</div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
        <div className="text-[11px] text-slate-400 uppercase">Standalone Triggers</div>
        <div className="text-2xl font-bold text-amber-400 mt-1">{metrics.triggers}</div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
        <div className="text-[11px] text-slate-400 uppercase">Correlated Incidents</div>
        <div className="text-2xl font-bold text-rose-400 mt-1">{metrics.incidents}</div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
        <div className="text-[11px] text-slate-400 uppercase">Suppressed Changes</div>
        <div className="text-2xl font-bold text-emerald-400 mt-1">{metrics.suppressedChanges}</div>
        <div className="text-[10px] text-slate-500">via known_changes</div>
      </div>
      <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/60 p-2.5 flex items-center gap-3">
        <div className="text-xs font-semibold text-slate-300 w-28 shrink-0">
          Alert Compression Funnel
        </div>
        <div className="h-16 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={compressionData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="stage" width={65} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 11 }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {compressionData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
