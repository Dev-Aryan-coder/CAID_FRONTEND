import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, FileSearch, Pause, Play } from 'lucide-react';
import FlowCanvas from '../components/graph/FlowCanvas';
import { stageLayout, systemLayout } from '../components/graph/layouts';
import { StepContext } from '../components/graph/stepContext';
import { Button, Segmented, Tag } from '../components/ui/kit';
import { SOURCE_LABELS, clock, groupSteps, ruleText, stageLabel, words } from '../utils/formatters';

const VIEWS = [
  { value: 'stages', label: 'By attack stage' },
  { value: 'systems', label: 'By account and system' },
];

export default function AttackFlow({ detail, onInspect }) {
  const groups = useMemo(() => groupSteps(detail.events), [detail.events]);
  const [view, setView] = useState('stages');
  // null follows the newest step, which is what a live replay needs.
  const [picked, setPicked] = useState(null);
  const [playing, setPlaying] = useState(false);
  const total = groups.length;
  const step = Math.min(picked ?? total, total);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => {
      if (step >= total) setPlaying(false);
      else setPicked(step + 1);
    }, 1300);
    return () => clearTimeout(timer);
  }, [playing, step, total]);

  const graph = useMemo(() => (view === 'stages' ? stageLayout(groups) : systemLayout(groups)), [view, groups]);
  const context = useMemo(() => ({
    step,
    onPick: (n) => {
      setPlaying(false);
      setPicked(n);
    },
  }), [step]);

  const group = groups[step - 1];
  if (!group) return null;
  const { event } = group;
  const move = (n) => context.onPick(Math.max(1, Math.min(total, n)));
  const play = () => {
    if (!playing && step >= total) setPicked(1);
    setPlaying(!playing);
  };

  return (
    <StepContext.Provider value={context}>
      <div className="grid gap-4 xl:h-full xl:grid-cols-[minmax(0,1fr)_19rem]">
        <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3">
            <Segmented label="Graph view" options={VIEWS} value={view} onChange={setView} />
            <p className="text-xs text-dim">Click a step to read it. Drag to move around.</p>
          </div>
          <div className="h-[460px] xl:h-auto xl:min-h-[420px] xl:flex-1">
            <FlowCanvas key={view} nodes={graph.nodes} edges={graph.edges} label="Attack flow" focus={view === 'stages' ? groups[step - 1]?.id : undefined} />
          </div>
          <div className="flex items-center gap-3 border-t border-line p-3">
            <Button look="main" icon={playing ? Pause : Play} onClick={play} className="w-24">{playing ? 'Pause' : 'Play'}</Button>
            <input
              type="range" min={1} max={total} value={step} aria-label="Attack step"
              onChange={(e) => move(Number(e.target.value))}
              className="h-1.5 min-w-0 flex-1 cursor-pointer accent-white"
            />
            <span className="font-mono text-xs tabular-nums text-soft">{step} of {total}</span>
          </div>
        </section>

        <aside className="flex flex-col rounded-xl border border-line bg-panel p-5" aria-live="polite">
          <div className="flex items-center justify-between">
            <Tag tone="solid">Step {step}</Tag>
            <div className="flex gap-1">
              <Button look="ghost" aria-label="Previous step" icon={ChevronLeft} onClick={() => move(step - 1)} disabled={step === 1} className="px-2" />
              <Button look="ghost" aria-label="Next step" icon={ChevronRight} onClick={() => move(step + 1)} disabled={step === total} className="px-2" />
            </div>
          </div>
          <h2 className="mt-4 text-xl font-semibold leading-snug">{words(event.action)}</h2>
          <p className="mt-1 text-sm text-dim">{ruleText(event)}</p>
          <dl className="mt-5 space-y-3 text-sm">
            {[
              ['Time', `${clock(event.timestamp)} UTC`],
              ['Account', event.raw_actor],
              ['System', event.target_asset_id],
              ['From', event.source_ip || event.source_host || 'Not recorded'],
              ['Attack stage', stageLabel(event.kill_chain_stage)],
              ['Seen in', SOURCE_LABELS[event.source_system] || event.source_system],
              ['Technique', event.mitre_technique || 'None'],
              ...(group.events.length > 1 ? [['Repeated', `${group.events.length} times`]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="shrink-0 text-dim">{k}</dt>
                <dd className="break-all text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <Button icon={FileSearch} onClick={() => onInspect(event)} className="mt-6 w-full xl:mt-auto">See the evidence</Button>
        </aside>
      </div>
    </StepContext.Provider>
  );
}
