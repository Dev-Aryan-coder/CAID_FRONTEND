import { Card, CountUp, Meter, Severity } from '../components/ui/kit';

const SHADES = ['bg-white', 'bg-[#b5b5b5]', 'bg-[#7d7d7d]', 'bg-[#555]'];

export default function Score({ detail }) {
  const { incident, score_breakdown: score } = detail;
  return (
    <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <Card className="flex flex-col items-center justify-center text-center">
        <p className="text-sm text-dim">Risk score</p>
        <p className="my-1 text-8xl font-semibold tabular-nums tracking-tight"><CountUp value={score.total} /></p>
        <p className="mb-4 text-sm text-dim">out of 100</p>
        <Severity level={incident.severity} />
      </Card>

      <Card title="How it adds up" note="Calculated by a fixed formula. The AI cannot change it.">
        <div className="mb-6 flex h-8 overflow-hidden rounded-lg bg-raised" aria-hidden="true">
          {score.parts.map((p, i) => <div key={p.name} className={`${SHADES[i]} border-r-2 border-panel transition-[width] duration-500`} style={{ width: `${p.points}%` }} />)}
        </div>
        <ul className="space-y-5">
          {score.parts.map((p, i) => (
            <li key={p.name}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-medium"><span className={`size-2.5 rounded-sm ${SHADES[i]}`} />{p.name}</span>
                <span className="font-mono tabular-nums">{p.points.toFixed(1)} <span className="text-dim">of {p.max}</span></span>
              </div>
              <Meter value={p.points} max={p.max} label={p.name} />
              <p className="mt-1.5 text-xs text-dim">{p.reason}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-line pt-4 text-sm text-soft">
          {score.visibility_cost > 0
            ? `The evidence is worth ${score.subtotal.toFixed(1)}. Only ${Math.round(score.visibility * 100)}% of log sources were visible, which takes off ${score.visibility_cost.toFixed(1)}.`
            : `The parts add up to ${score.subtotal.toFixed(1)}. Every log source was visible, so nothing is taken off.`}
        </p>
      </Card>
    </div>
  );
}
