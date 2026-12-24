import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Segmented, Tag } from '../components/ui/kit';
import { SOURCE_LABELS, clock, day, ruleText, stageLabel, words } from '../utils/formatters';

const OPTIONS = [
  { value: 'attack', label: 'Attack only' },
  { value: 'all', label: 'With 15 minutes around it' },
];

export default function Timeline({ detail, onInspect }) {
  const [show, setShow] = useState('attack');
  const events = useMemo(() => {
    const attack = detail.events.map((e) => ({ ...e, attack: true }));
    return show === 'attack' ? attack : [...attack, ...(detail.contextTrailEvents || [])].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }, [detail, show]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-dim">{day(events[0]?.timestamp)}, times in UTC</p>
        <Segmented label="Events shown" options={OPTIONS} value={show} onChange={setShow} />
      </div>
      {show === 'all' && !detail.contextTrailEvents?.length && <p className="mb-4 text-sm text-dim">This user did nothing else in the 15 minutes before or after.</p>}
      <ol className="relative">
        <span aria-hidden="true" className="absolute bottom-6 left-[70px] top-6 w-px bg-strong" />
        {events.map((e) => (
          <li key={e.event_id} className="reveal">
            <button type="button" onClick={() => onInspect(e)} className="group flex w-full items-start gap-5 rounded-lg p-3 text-left hover:bg-panel">
              <span className="w-10 pt-0.5 text-right font-mono text-sm tabular-nums">{clock(e.timestamp)}</span>
              <span className={`relative z-10 mt-1.5 size-3 shrink-0 rounded-full border-2 ${e.attack ? 'border-white bg-white' : 'border-strong bg-page'}`} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className={`font-medium ${e.attack ? '' : 'text-dim'}`}>{words(e.action)}</span>
                  {e.attack && <Tag tone="outline">{stageLabel(e.kill_chain_stage)}</Tag>}
                  <Tag tone="faint">{SOURCE_LABELS[e.source_system] || e.source_system}</Tag>
                  {e.mitre_technique && <Tag tone="faint" className="font-mono">{e.mitre_technique}</Tag>}
                </span>
                <span className="mt-1 block text-sm text-dim">
                  <span className="text-soft">{e.raw_actor}</span> on <span className="text-soft">{e.target_asset_id}</span>
                  {e.attack && `. ${ruleText(e)}.`}
                </span>
              </span>
              <ChevronRight className="mt-1 size-4 shrink-0 text-dim opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
