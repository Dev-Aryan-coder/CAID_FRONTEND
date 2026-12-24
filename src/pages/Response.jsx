import { useState } from 'react';
import { Check, ShieldCheck, ThumbsDown, X } from 'lucide-react';
import ReportButton from '../components/ReportButton';
import { Button, Card, Empty, Tag } from '../components/ui/kit';
import { STATUS_LABELS } from '../utils/formatters';

const nice = (type) => type.charAt(0) + type.slice(1).toLowerCase().replaceAll('_', ' ').replace(/\b(iam|ip)\b/g, (m) => m.toUpperCase());

export default function Response({ detail, onDecide, onDismiss }) {
  const { incident, actions } = detail;
  const [busy, setBusy] = useState('');
  const waiting = actions.filter((a) => a.approval_status === 'PENDING').length;
  const run = async (key, work) => {
    setBusy(key);
    await work();
    setBusy('');
  };

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <Card title="Recommended actions" note="CAID records your decision. Your team carries it out." action={<Tag tone={waiting ? 'solid' : 'grey'}>{waiting ? `${waiting} waiting for you` : 'All decided'}</Tag>}>
        {actions.length ? (
          <ul className="divide-y divide-line">
            {actions.map((a) => (
              <li key={a.action_id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="font-medium">{nice(a.action_type)} <span className="ml-1 font-mono text-xs text-soft">{a.target}</span></p>
                  <p className="mt-0.5 text-sm text-dim">{a.rationale}</p>
                </div>
                {a.approval_status === 'PENDING' ? (
                  <div className="flex gap-2">
                    <Button look="main" icon={Check} disabled={Boolean(busy)} onClick={() => run(a.action_id, () => onDecide(a.action_id, 'APPROVED'))}>Approve</Button>
                    <Button icon={X} disabled={Boolean(busy)} onClick={() => run(a.action_id, () => onDecide(a.action_id, 'REJECTED'))}>Reject</Button>
                  </div>
                ) : (
                  <Tag tone={a.approval_status === 'APPROVED' ? 'solid' : 'faint'}>{a.approval_status === 'APPROVED' ? 'Approved' : 'Rejected'}</Tag>
                )}
              </li>
            ))}
          </ul>
        ) : <Empty icon={ShieldCheck} title="No actions yet">Recommendations appear when the investigation finishes.</Empty>}
      </Card>

      <div className="space-y-4">
        <Card title="Incident status">
          <Tag tone={incident.status === 'OPEN' ? 'outline' : 'solid'}>{STATUS_LABELS[incident.status] || incident.status}</Tag>
          <p className="mt-3 text-sm text-dim">If this was normal activity, mark it as a false positive. CAID will then treat it as usual for this user.</p>
          <Button icon={ThumbsDown} className="mt-4 w-full" disabled={Boolean(busy) || incident.status === 'FALSE_POSITIVE'} onClick={() => run('dismiss', onDismiss)}>Mark as false positive</Button>
        </Card>
        <Card title="Share it" note="Summary, timeline, score, actions and checks">
          <ReportButton detail={detail} />
        </Card>
      </div>
    </div>
  );
}
