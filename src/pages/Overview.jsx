import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Button, Card, CountUp, Empty, Meter, Severity, Tag } from '../components/ui/kit';
import { SOURCE_LABELS } from '../utils/formatters';

const LEVELS = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
const FILLS = ['#ffffff', 'url(#hatch)', '#5c5c5c', '#333333'];

function SeverityChart({ rows }) {
  const top = Math.max(1, ...rows.map((r) => r.count));
  return (
    <svg viewBox="0 0 320 220" className="w-full" role="img" aria-label={rows.map((r) => `${r.level}: ${r.count}`).join(', ')}>
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#2a2a2a" />
          <rect width="3" height="6" fill="#d4d4d4" />
        </pattern>
      </defs>
      {rows.map((r, i) => {
        const height = Math.max(3, (r.count / top) * 155);
        return (
          <g key={r.level} transform={`translate(${i * 80 + 12} 0)`}>
            <text x="28" y={186 - height - 9} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="600">{r.count}</text>
            <rect y={186 - height} width="56" height={height} rx="5" fill={FILLS[i]} />
            <text x="28" y="209" textAnchor="middle" fill="#9a9a9a" fontSize="13">{r.level}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Stat({ label, value, note }) {
  return (
    <div className="reveal rounded-xl border border-line bg-panel p-5">
      <p className="text-xs text-dim">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums"><CountUp value={value} /></p>
      <p className="mt-1 text-xs text-dim">{note}</p>
    </div>
  );
}

function Funnel({ metrics }) {
  const rows = [
    ['Raw logs', metrics.rawEvents, 'Everything received'],
    ['Suspicious events', metrics.triggers, 'Matched a rule or looked unusual'],
    ['Incidents', metrics.incidents, 'Linked attack stories to read'],
  ];
  const top = Math.log10(Math.max(10, metrics.rawEvents) + 1);
  return (
    <ol className="space-y-4">
      {rows.map(([label, value, note]) => (
        <li key={label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span>{label} <span className="ml-1 text-xs text-dim max-sm:hidden">{note}</span></span>
            <span className="font-mono font-semibold tabular-nums"><CountUp value={value} /></span>
          </div>
          <Meter value={Math.log10(value + 1)} max={top} label={label} />
        </li>
      ))}
      <li className="text-xs text-dim">Bars use a log scale, so small numbers stay visible.</li>
    </ol>
  );
}

export default function Overview({ incidents, metrics, visibility, onOpenIncident, onGo, onReplay }) {
  const open = incidents.filter((i) => i.status === 'OPEN');
  const urgent = open.filter((i) => i.severity === 'CRITICAL' || i.severity === 'HIGH');
  const chart = LEVELS.map((l) => ({ level: l.charAt(0) + l.slice(1).toLowerCase(), count: open.filter((i) => i.severity === l).length }));
  const sources = Object.entries(visibility.sources || {});
  const receiving = sources.filter(([, on]) => on).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Need attention" value={urgent.length} note="Open, critical or high" />
        <Stat label="Open incidents" value={open.length} note={`${incidents.length} in total`} />
        <Stat label="Logs read" value={metrics.rawEvents} note="Since the database was created" />
        <Stat label="Approved changes ignored" value={metrics.suppressedChanges} note="Planned work, not attacks" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card title="Start here" note="Open incidents, highest risk first" className="xl:col-span-2" action={<Button look="ghost" onClick={() => onGo('incidents')}>See all</Button>}>
          {open.length ? (
            <ul className="-mx-2">
              {open.slice(0, 5).map((i) => (
                <li key={i.incident_id}>
                  <button type="button" onClick={() => onOpenIncident(i.incident_id)} className="group flex w-full items-center gap-4 rounded-lg px-2 py-2.5 text-left hover:bg-raised">
                    <span className="w-9 text-2xl font-semibold tabular-nums">{i.risk_score}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{i.title}</span>
                      <span className="font-mono text-xs text-dim">{i.incident_id} · {i.event_count} events</span>
                    </span>
                    <Severity level={i.severity} />
                    <ArrowRight className="size-4 shrink-0 text-dim group-hover:text-white" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={ShieldCheck} title="Nothing is open" action={<Button look="main" onClick={onReplay}>Replay attack</Button>}>
              Replay the sample attack to see how CAID builds an incident.
            </Empty>
          )}
        </Card>

        <Card title="Open incidents by severity">
          <SeverityChart rows={chart} />
        </Card>

        <Card title="From noise to answers" note="How much CAID saves you from reading" className="xl:col-span-2">
          <Funnel metrics={metrics} />
        </Card>

        <Card title="Log sources" action={sources.length > 0 && <Tag tone={receiving < sources.length ? 'outline' : 'grey'}>{receiving} of {sources.length} sending</Tag>}>
          {sources.length ? (
            <ul className="space-y-3 text-sm">
              {sources.map(([id, on]) => (
                <li key={id} className="flex items-center justify-between">
                  <span className="flex items-center gap-3">
                    <span className={`size-2 rounded-full ${on ? 'bg-white' : 'border border-dim'}`} />
                    {SOURCE_LABELS[id] || id}
                  </span>
                  <span className={on ? 'text-soft' : 'text-dim'}>{on ? 'Receiving' : 'No logs yet'}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-dim">Waiting for the backend.</p>}
        </Card>
      </div>
    </div>
  );
}
