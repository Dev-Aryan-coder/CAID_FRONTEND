import { Gauge } from 'lucide-react';

const BAR_COLORS = ['bg-orange-400', 'bg-rose-400', 'bg-indigo-400', 'bg-cyan-400'];

/** Shows how the risk score adds up. The numbers come from the backend formula, not from the AI. */
export default function ScorePanel({ incident, breakdown }) {
  if (!incident || !breakdown) return null;
  const { parts, subtotal, visibility, visibility_cost: cost, total } = breakdown;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-orange-400" />
          <h2 className="text-sm font-semibold text-slate-100">Why this score?</h2>
        </div>
        <span className="font-mono text-lg font-bold text-white">
          {total}
          <span className="text-xs font-normal text-slate-400">/100</span>
        </span>
      </div>

      <div className="space-y-2.5">
        {parts.map((part, i) => (
          <div key={part.name} className="text-xs">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-medium text-slate-200">{part.name}</span>
              <span className="font-mono text-slate-300 shrink-0">
                {part.points.toFixed(1)} of {part.max}
              </span>
            </div>
            <div className="my-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${BAR_COLORS[i]}`}
                style={{ width: `${(part.points / part.max) * 100}%` }}
              />
            </div>
            <p className="text-slate-400">{part.reason}</p>
          </div>
        ))}
      </div>

      <p className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-300">
        {cost > 0
          ? `The evidence is worth ${subtotal.toFixed(1)}. Only ${Math.round(visibility * 100)}% of log sources were visible, which takes off ${cost.toFixed(1)}.`
          : `The parts add up to ${subtotal.toFixed(1)}. All log sources were visible, so nothing is taken off.`}
      </p>
    </div>
  );
}
