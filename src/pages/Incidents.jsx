import { useMemo, useState } from 'react';
import { ListFilter, Search } from 'lucide-react';
import { Button, Empty, Segmented, Severity, Tag } from '../components/ui/kit';
import { STATUS_LABELS, day } from '../utils/formatters';

const FILTERS = [{ value: 'ALL', label: 'All' }, ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))];
const PAGE_SIZE = 25;

export default function Incidents({ incidents, selectedId, onOpenIncident }) {
  const [status, setStatus] = useState('ALL');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return incidents.filter((i) => (status === 'ALL' || i.status === status)
      && (!q || `${i.incident_id} ${i.title} ${i.primary_entity_id} ${i.severity}`.toLowerCase().includes(q)));
  }, [incidents, status, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-full overflow-x-auto"><Segmented label="Status" options={FILTERS} value={status} onChange={setStatus} /></div>
        <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-line bg-panel px-3 focus-within:border-white sm:w-72">
          <Search className="size-4 text-dim" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Incident, account or severity" aria-label="Search incidents" className="w-full bg-transparent text-sm outline-none placeholder:text-dim" />
        </label>
      </div>

      {shown.length === 0 ? (
        <Empty icon={ListFilter} title={incidents.length ? 'No matches' : 'No incidents yet'}>
          {incidents.length ? 'Try another status or a shorter search.' : 'Incidents appear here as soon as CAID links suspicious events.'}
        </Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-panel">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs text-dim">
              <tr>
                {['Risk', 'Incident', 'Severity', 'Account', 'Events', 'Status', 'Created'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {shown.slice(0, limit).map((i) => (
                <tr key={i.incident_id} onClick={() => onOpenIncident(i.incident_id)} className={`cursor-pointer border-b border-line last:border-0 hover:bg-raised ${i.incident_id === selectedId ? 'bg-raised' : ''}`}>
                  <td className="px-4 py-3 text-xl font-semibold tabular-nums">{i.risk_score}</td>
                  <td className="max-w-xs px-4 py-3">
                    <button type="button" className="block w-full text-left">
                      <span className="block truncate font-medium">{i.title}</span>
                      <span className="font-mono text-xs text-dim">{i.incident_id}</span>
                    </button>
                  </td>
                  <td className="px-4 py-3"><Severity level={i.severity} /></td>
                  <td className="max-w-40 truncate px-4 py-3 font-mono text-xs">{i.primary_entity_id}</td>
                  <td className="px-4 py-3 tabular-nums">{i.event_count}</td>
                  <td className="px-4 py-3"><Tag tone={i.status === 'OPEN' ? 'outline' : 'faint'}>{STATUS_LABELS[i.status] || i.status}</Tag></td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-dim">{day(i.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {shown.length > limit && (
        <div className="text-center"><Button onClick={() => setLimit(limit + PAGE_SIZE)}>Show {Math.min(PAGE_SIZE, shown.length - limit)} more</Button></div>
      )}
    </div>
  );
}
