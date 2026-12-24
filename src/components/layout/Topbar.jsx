import React from 'react';
import { Shield, Eye, Radio, Play } from 'lucide-react';
import { Spotlight } from '../ui/spotlight';
import { MovingBorderButton } from '../ui/moving-border';

function replayLabel(replay) {
  if (!replay || replay.error) return 'Replay Attack Live';
  if (!replay.total) return 'Loading normal activity...';
  return `Attack step ${replay.step} of ${replay.total}${replay.waitingForAi ? ', AI investigating' : ''}`;
}

export default function Topbar({ visibility, sseConnected, replay, onReplay }) {
  return (
    <header className="relative overflow-hidden border-b border-slate-800/80 glass-panel px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 z-20">
      <Spotlight className="-top-44 left-0 md:left-32" fill="#6366f1" />

      <div className="relative z-10 flex items-center gap-3">
        <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/40 shadow-[0_0_20px_-6px_rgba(99,102,241,0.75)]">
          <Shield className="w-5 h-5 text-indigo-300" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">
            CAID{' '}
            <span className="text-xs font-medium text-indigo-400 ml-1 tracking-normal">
              Cyber AI Defence · PS-01
            </span>
          </h1>
          <p className="text-[11px] text-slate-400">
            Entity-Aware Multi-Stage Correlation &amp; Falsifier-Verified SOC
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800/90 bg-slate-950/80 backdrop-blur text-xs">
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">Telemetry Visibility:</span>
          <span
            className={`font-bold font-mono ${
              visibility.score >= 0.9 ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {Math.round((visibility.score || 1) * 100)}%
          </span>
          {visibility.missing?.length > 0 && (
            <span className="text-amber-300/90 text-[11px]">
              (Offline: {visibility.missing.join(', ')})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800/90 bg-slate-950/80 backdrop-blur text-xs">
          <Radio
            className={`w-3.5 h-3.5 ${
              sseConnected ? 'text-emerald-400 animate-pulse' : 'text-slate-500'
            }`}
          />
          <span className={sseConnected ? 'text-emerald-300 font-medium' : 'text-slate-400'}>
            {sseConnected ? 'LIVE SSE' : 'SSE IDLE'}
          </span>
        </div>

        {replay?.error && <span className="text-xs text-rose-300">{replay.error}</span>}
        <MovingBorderButton onClick={onReplay} disabled={Boolean(replay && !replay.error)}>
          <Play className="w-3.5 h-3.5 text-cyan-300" />
          <span>{replayLabel(replay)}</span>
        </MovingBorderButton>
      </div>
    </header>
  );
}
