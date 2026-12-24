import { memo, useContext } from 'react';
import { BaseEdge, EdgeLabelRenderer, Handle, Position, getSmoothStepPath } from '@xyflow/react';
import { Crown, Server, User } from 'lucide-react';
import { clock, stageLabel, words } from '../../utils/formatters';
import { StepContext } from './stepContext';

const hidden = { opacity: 0, pointerEvents: 'none' };

const Ports = memo(function Ports() {
  return (
    <>
      <Handle id="in" type="target" position={Position.Left} style={hidden} />
      <Handle id="right" type="source" position={Position.Right} style={hidden} />
      <Handle id="down" type="source" position={Position.Bottom} style={hidden} />
      <Handle id="up" type="source" position={Position.Top} style={hidden} />
      <Handle id="left" type="source" position={Position.Left} style={hidden} />
      <Handle id="top" type="target" position={Position.Top} style={hidden} />
      <Handle id="end" type="target" position={Position.Right} style={hidden} />
    </>
  );
});

/** One attack step: bright when it is the current one, faint before it is reached. */
export const StepNode = memo(function StepNode({ data }) {
  const { step, onPick } = useContext(StepContext);
  const current = data.number === step;
  const reached = data.number <= step;
  return (
    <button
      type="button"
      onClick={() => onPick(data.number)}
      aria-label={`Step ${data.number}: ${words(data.event.action)}`}
      className={`flex h-[78px] w-[190px] flex-col justify-between rounded-lg border p-2.5 text-left transition-[opacity,background-color,color,border-color] duration-300 ${
        current ? 'border-white bg-white text-black' : 'border-strong bg-raised text-white hover:border-white'
      } ${reached ? '' : 'opacity-15'}`}
    >
      <Ports />
      <span className={`flex items-center justify-between font-mono text-[11px] ${current ? 'text-black' : 'text-soft'}`}>
        <span className="font-semibold">Step {data.number}</span>
        <span>{data.count > 1 && `x${data.count} · `}{clock(data.event.timestamp)}</span>
      </span>
      <span className="truncate text-[13px] font-semibold">{words(data.event.action)}</span>
      <span className={`truncate text-[11px] ${current ? 'text-black/70' : 'text-dim'}`}>{stageLabel(data.event.kill_chain_stage)} · {data.event.raw_actor}</span>
    </button>
  );
});

export const LaneNode = memo(function LaneNode({ data }) {
  return (
    <div style={{ width: data.width, height: data.height }} className={`flex items-center border-b border-dashed border-line text-white ${data.used ? '' : 'opacity-45'}`}>
      <div className="w-[130px] pl-3">
        <p className="font-mono text-[11px] text-dim">Stage {data.number}</p>
        <p className="text-sm font-semibold">{data.label}</p>
      </div>
    </div>
  );
});

export const SystemNode = memo(function SystemNode({ data }) {
  const Icon = data.kind === 'account' ? User : data.critical ? Crown : Server;
  return (
    <div className={`flex h-14 w-[200px] items-center gap-3 border px-3 text-white ${data.kind === 'account' ? 'rounded-full border-strong bg-raised' : 'rounded-lg bg-panel'} ${data.critical ? 'border-2 border-white' : 'border-strong'}`}>
      <Ports />
      <Icon className="size-4 shrink-0" />
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold">{data.label}</span>
        <span className="block text-[11px] text-dim">{data.kind === 'account' ? 'Account used' : data.critical ? 'Critical system' : 'System'}</span>
      </span>
    </div>
  );
});

export const PipelineNode = memo(function PipelineNode({ data }) {
  const Icon = data.icon;
  return (
    <div className={`w-[220px] rounded-xl border p-4 ${data.bright ? 'border-white bg-white text-black' : 'border-strong bg-panel text-white'}`}>
      <Ports />
      <div className="mb-2 flex items-center justify-between">
        <Icon className="size-4" />
        {data.value !== undefined && <span className="font-mono text-lg font-bold tabular-nums">{data.value.toLocaleString('en')}</span>}
      </div>
      <p className="text-sm font-semibold">{data.label}</p>
      <p className={`mt-1 text-xs leading-snug ${data.bright ? 'text-black/70' : 'text-dim'}`}>{data.text}</p>
    </div>
  );
});

/** A line between two steps. The one leading to the current step is bright and carries a moving dot. */
export const StepEdge = memo(function StepEdge({ id, data, markerEnd, ...at }) {
  const { step } = useContext(StepContext);
  const [path] = getSmoothStepPath({ ...at, borderRadius: 10 });
  const current = data.number === step;
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={{ stroke: current ? '#fff' : '#6b6b6b', strokeWidth: current ? 2 : 1.5, opacity: data.number <= step ? 1 : 0.12 }} />
      {current && (
        <circle r="4" fill="#fff" className="moving-dot">
          <animateMotion dur="1.4s" repeatCount="indefinite" path={path} />
        </circle>
      )}
    </>
  );
});

export const SystemEdge = memo(function SystemEdge({ id, data, markerEnd, ...at }) {
  const { onPick } = useContext(StepContext);
  const [path, x, y] = getSmoothStepPath({ ...at, borderRadius: 14 });
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={{ stroke: '#8a8a8a', strokeWidth: 1.5 }} />
      <EdgeLabelRenderer>
        <button
          type="button"
          onClick={() => onPick(data.steps[0])}
          style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`, pointerEvents: 'all' }}
          className="nodrag nopan absolute rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-black"
        >
          {data.steps.length > 1 ? 'Steps' : 'Step'} {data.steps.length > 4 ? `${data.steps.slice(0, 3).join(', ')}...` : data.steps.join(', ')}
        </button>
      </EdgeLabelRenderer>
    </>
  );
});
