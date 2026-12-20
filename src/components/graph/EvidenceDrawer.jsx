import React from 'react';
import { Database, X } from 'lucide-react';

export default function EvidenceDrawer({ event, onClose }) {
  if (!event) return null;
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">
              Raw &amp; Normalized Evidence — {event.event_id}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <pre className="text-xs bg-slate-950 border border-slate-800 rounded-xl p-3 overflow-x-auto text-emerald-300 max-h-96">
          {JSON.stringify(event, null, 2)}
        </pre>
      </div>
    </div>
  );
}
