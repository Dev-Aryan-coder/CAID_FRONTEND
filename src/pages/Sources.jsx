import { Cloud, Database, Laptop, LogIn, Network } from 'lucide-react';
import { Card, Meter, Tag } from '../components/ui/kit';
import { SOURCE_LABELS } from '../utils/formatters';

const ABOUT = {
  identity: [LogIn, 'Who signed in, from where, and failed attempts'],
  cloud_iam: [Cloud, 'Permission and account changes in the cloud'],
  endpoint: [Laptop, 'Programs and commands run on computers'],
  database: [Database, 'Who read data, and how much'],
  network: [Network, 'Connections and data leaving the company'],
};

export default function Sources({ visibility }) {
  const score = Math.round((visibility.score ?? 1) * 100);
  const missing = visibility.missing || [];
  const heard = Object.values(visibility.sources || {}).some(Boolean);
  return (
    <div className="space-y-4">
      <Card title="What CAID can see" action={<span className="text-2xl font-semibold tabular-nums">{heard ? `${score}%` : 'Waiting'}</span>}>
        <Meter value={heard ? score : 0} label="Log sources visible" />
        <p className="mt-3 text-sm text-dim">
          {missing.length
            ? `No logs yet from: ${missing.map((m) => SOURCE_LABELS[m] || m).join(', ')}. Risk scores are lowered while sources are missing.`
            : heard
              ? 'Every log source is sending.'
              : 'No logs have arrived since the backend started. Press Replay attack to see it work.'}
        </p>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Object.entries(ABOUT).map(([id, [Icon, text]]) => {
          const on = Boolean(visibility.sources?.[id]);
          return (
            <div key={id} className={`reveal rounded-xl border bg-panel p-5 ${on ? 'border-strong' : 'border-dashed border-line'}`}>
              <div className="flex items-center justify-between">
                <Icon className={`size-5 ${on ? '' : 'text-dim'}`} />
                <Tag tone={on ? 'solid' : 'faint'}>{on ? 'Receiving' : 'No logs yet'}</Tag>
              </div>
              <h2 className="mt-4 font-semibold">{SOURCE_LABELS[id]}</h2>
              <p className="mt-1 text-sm text-dim">{text}</p>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-dim">A source counts as receiving once it has sent a log since the backend started.</p>
    </div>
  );
}
