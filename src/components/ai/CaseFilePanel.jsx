import React from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle, Cpu, Sparkles } from 'lucide-react';

export default function CaseFilePanel({
  incident,
  caseFile,
  actions = [],
  onApproveAction,
  onRejectAction,
  onMarkFalsePositive,
  onRunFalsifierDemo,
}) {
  if (!incident) return null;

  const audit = caseFile?.falsifier_results_json;
  const report = caseFile?.final_report_json;
  const challenger = caseFile?.challenger_notes_json;
  const hypothesis = caseFile?.hypothesis_json;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              AI Investigation ({(incident.mode || 'boost').toUpperCase()} MODE)
            </h3>
          </div>
          {caseFile?.used_fallback && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Template Fallback
            </span>
          )}
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-3">
          {report?.executive_summary || caseFile?.template_fallback_text || 'Investigation pending...'}
        </p>

        {hypothesis?.hypothesis && (
          <div className="text-xs bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 mb-2">
            <span className="text-indigo-400 font-semibold">Investigator Hypothesis: </span>
            <span className="text-slate-300">{hypothesis.hypothesis}</span>
          </div>
        )}

        {challenger?.benign_alternative && (
          <div className="text-xs bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
            <span className="text-cyan-400 font-semibold">Qwen Challenger (Fresh Ctx): </span>
            <span className="text-slate-300">{challenger.benign_alternative}</span>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {audit?.overall_passed ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            )}
            <h3 className="text-sm font-semibold text-slate-100">4 Plain-Code Falsifiers</h3>
          </div>
          {onRunFalsifierDemo && (
            <button
              onClick={() => onRunFalsifierDemo(incident.incident_id)}
              className="text-[11px] px-2.5 py-1 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition cursor-pointer"
            >
              Simulate Hallucination
            </button>
          )}
        </div>

        <div className="space-y-2">
          {(audit?.checks || []).map((chk, i) => (
            <div
              key={i}
              className={`rounded-lg border p-2.5 text-xs ${
                chk.passed
                  ? 'border-emerald-500/25 bg-emerald-950/20'
                  : 'border-rose-500/35 bg-rose-950/25'
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold mb-0.5">
                {chk.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                )}
                <span className={chk.passed ? 'text-emerald-300' : 'text-rose-300'}>
                  {chk.check_name}
                </span>
              </div>
              <p className="text-slate-300 pl-5">{chk.detail}</p>
              {chk.override_applied && (
                <p className="text-amber-300 pl-5 mt-1 font-medium">Override: {chk.override_applied}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-orange-400" />
            <h3 className="text-sm font-semibold text-slate-100">Human-Approved Containment</h3>
          </div>
          <button
            onClick={() => onMarkFalsePositive?.(incident.incident_id)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
          >
            Mark False Positive (Pitfall)
          </button>
        </div>

        <div className="space-y-2">
          {actions.map((act) => (
            <div
              key={act.action_id}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-xs flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-semibold text-slate-200">
                  {act.action_type} <span className="text-indigo-400">({act.target})</span>
                </div>
                <div className="text-slate-400 mt-0.5">{act.rationale}</div>
              </div>
              {act.approval_status === 'PENDING' ? (
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => onApproveAction?.(incident.incident_id, act.action_id)}
                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => onRejectAction?.(incident.incident_id, act.action_id)}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    act.approval_status === 'APPROVED'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {act.approval_status}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
