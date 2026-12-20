import React from 'react';
import { Shield, Eye, Radio, Play } from 'lucide-react';

export default function Topbar({ visibility, sseConnected, replaying, onReplay }) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/85 backdrop-blur px-6 py-3 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-indigo-600/20 border border-indigo-500/40">
          <Shield className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white">
            CAID <span className="text-xs font-normal text-indigo-400 ml-1">Cyber AI Defence · PS-01</span>
          </h1>
          <p className="text-[11px] text-slate-400">
            Entity-Aware Multi-Stage Correlation &amp; Falsifier-Verified SOC
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 text-xs">
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">Telemetry Visibility:</span>
          <span className={`font-bold ${visibility.score >= 0.9 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {Math.round((visibility.score || 1) * 100)}%
          </span>
          {visibility.missing?.length > 0 && (
            <span className="text-amber-300 text-[11px]">
              (Offline: {visibility.missing.join(', ')})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-950 text-xs">
          <Radio className={`w-3.5 h-3.5 ${sseConnected ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
          <span className={sseConnected ? 'text-emerald-300' : 'text-slate-400'}>
            {sseConnected ? 'LIVE SSE' : 'SSE IDLE'}
          </span>
        </div>

        <button
          onClick={onReplay}
          disabled={replaying}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          {replaying ? 'Replaying Stream...' : 'Replay Attack Stream'}
        </button>
      </div>
    </header>
  );
}
