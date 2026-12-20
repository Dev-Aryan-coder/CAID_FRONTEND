import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Database, Zap, ShieldAlert, CheckCheck } from 'lucide-react';
import { BentoGrid, BentoGridItem } from '../ui/bento-grid';

export default function KPIStrip({ metrics }) {
  const compressionData = [
    { stage: 'Raw Logs', count: metrics.rawEvents || 0, color: '#38bdf8' },
    { stage: 'Triggers', count: metrics.triggers || 0, color: '#f59e0b' },
    { stage: 'Incidents', count: metrics.incidents || 0, color: '#f43f5e' },
  ];

  return (
    <section className="relative z-10 px-6 py-4 border-b border-slate-800/60">
      <BentoGrid>
        <BentoGridItem
          title="Raw Logs Ingested"
          value={<span className="text-sky-400">{metrics.rawEvents}</span>}
          icon={<Database className="w-4 h-4" />}
          accentClass="from-sky-500/15 via-transparent to-transparent"
        />
        <BentoGridItem
          title="Standalone Triggers"
          value={<span className="text-amber-400">{metrics.triggers}</span>}
          icon={<Zap className="w-4 h-4" />}
          accentClass="from-amber-500/15 via-transparent to-transparent"
        />
        <BentoGridItem
          title="Correlated Incidents"
          value={<span className="text-rose-400">{metrics.incidents}</span>}
          icon={<ShieldAlert className="w-4 h-4" />}
          accentClass="from-rose-500/15 via-transparent to-transparent"
        />
        <BentoGridItem
          title="Suppressed Changes"
          value={<span className="text-emerald-400">{metrics.suppressedChanges}</span>}
          subtext="via known_changes"
          icon={<CheckCheck className="w-4 h-4" />}
          accentClass="from-emerald-500/15 via-transparent to-transparent"
        />
        <BentoGridItem
          className="sm:col-span-2 lg:col-span-2 p-2.5"
          accentClass="from-indigo-500/15 via-cyan-500/10 to-transparent"
        >
          <div className="flex items-center gap-3 h-full">
            <div className="text-xs font-semibold text-slate-300 w-28 shrink-0">
              Alert Compression Funnel
            </div>
            <div className="h-16 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={compressionData}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="stage"
                    width={65}
                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      fontSize: 11,
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {compressionData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </BentoGridItem>
      </BentoGrid>
    </section>
  );
}
