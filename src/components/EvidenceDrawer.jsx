import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { SOURCE_LABELS, clock, day, ruleText, stageLabel, words } from '../utils/formatters';
import { Tag } from './ui/kit';

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-6 border-b border-line py-2 text-sm">
      <dt className="shrink-0 text-dim">{label}</dt>
      <dd className="break-all text-right">{children || 'Not recorded'}</dd>
    </div>
  );
}

export default function EvidenceDrawer({ event, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label="Event evidence"
      className="m-0 ml-auto h-dvh max-h-none w-[min(28rem,100vw)] max-w-none animate-rise border-l border-strong bg-panel p-0 text-white backdrop:bg-black/60"
    >
      <div className="flex min-h-full flex-col p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-dim">{event.event_id}</p>
            <h2 className="mt-1 text-lg font-semibold">{words(event.action)}</h2>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="text-dim hover:text-white">
            <X className="size-5" />
          </button>
        </div>
        <p className="mb-4 rounded-lg bg-white p-3 text-sm text-black">
          <strong>Why it was flagged:</strong> {ruleText(event)}
        </p>
        <dl>
          <Row label="Time (UTC)">{day(event.timestamp)} {clock(event.timestamp)}</Row>
          <Row label="Account">{event.raw_actor}</Row>
          <Row label="Same person as">{event.resolved_entity_id}</Row>
          <Row label="System">{event.target_asset_id}</Row>
          <Row label="From address">{event.source_ip}</Row>
          <Row label="From computer">{event.source_host}</Row>
          <Row label="Log source">{SOURCE_LABELS[event.source_system] || event.source_system}</Row>
          <Row label="Result">{event.outcome}</Row>
          <Row label="Attack stage">{stageLabel(event.kill_chain_stage)}</Row>
          <Row label="MITRE technique">{event.mitre_technique}</Row>
          <Row label="Rule strength">{Math.round(event.rule_score * 100)}%</Row>
          <Row label="How unusual (ML)">{Math.round(event.ml_anomaly_score * 100)}%</Row>
        </dl>
        {event.ml_contributors?.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs text-dim">What the ML model noticed</p>
            <div className="flex flex-wrap gap-1.5">
              {event.ml_contributors.map((c) => <Tag key={c} className="whitespace-normal font-mono">{c}</Tag>)}
            </div>
          </div>
        )}
        <details className="mt-5 text-xs">
          <summary className="cursor-pointer text-soft">Full record</summary>
          <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-page p-3 font-mono text-soft">{JSON.stringify(event, null, 2)}</pre>
        </details>
      </div>
    </dialog>
  );
}
