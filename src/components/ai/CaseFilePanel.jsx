import React from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle, Cpu, Sparkles } from 'lucide-react';
import { CardSpotlight } from '../ui/card-spotlight';
import { HoverBorderGradient } from '../ui/hover-border-gradient';
import { TextGenerateEffect } from '../ui/text-generate-effect';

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
      <CardSpotlight className="p-4" radius={240} color="rgba(99, 102, 241, 0.16)">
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

        <div className="mb-3">
          <TextGenerateEffect
            words={report?.executive_summary || caseFile?.template_fallback_text || 'Investigation pending...'}
          />
        </div>

        {hypothesis?.hypothesis && (
          <div className="text-xs bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5 mb-2">
            <span className="text-indigo-400 font-semibold">Investigator Hypothesis: </span>
            <span className="text-slate-300">{hypothesis.hypothesis}</span>
          </div>
        )}

        {challenger?.benign_alternative && (
          <div className="text-xs bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5">
            <span className="text-cyan-400 font-semibold">Qwen Challenger (Fresh Ctx): </span>
            <span className="text-slate-300">{challenger.benign_alternative}</span>
          </div>
        )}
      </CardSpotlight>

      <CardSpotlight className="p-4" radius={240} color="rgba(244, 63, 94, 0.12)">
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
            <HoverBorderGradient onClick={() => onRunFalsifierDemo(incident.incident_id)}>
              Simulate Hallucination
            </HoverBorderGradient>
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
      </CardSpotlight>

      <CardSpotlight className="p-4" radius={240} color="rgba(251, 146, 60, 0.12)">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-orange-400" />
            <h3 className="text-sm font-semibold text-slate-100">Human-Approved Containment</h3>
          </div>
          <button
            onClick={() => onMarkFalsePositive?.(incident.incident_id)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
          >
            Mark False Positive (Pitfall)
          </button>
        </div>

        <div className="space-y-2">
          {actions.map((act) => (
            <div
              key={act.action_id}
              className="rounded-lg border border-slate-800/90 bg-slate-950/75 p-2.5 text-xs flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-semibold text-slate-200">
                  {act.action_type} <span className="text-indigo-400 font-mono">({act.target})</span>
                </div>
                <div className="text-slate-400 mt-0.5">{act.rationale}</div>
              </div>
              {act.approval_status === 'PENDING' ? (
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => onApproveAction?.(incident.incident_id, act.action_id)}
                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium cursor-pointer transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => onRejectAction?.(incident.incident_id, act.action_id)}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer transition"
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    act.approval_status === 'APPROVED'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {act.approval_status}
                </span>
              )}
            </div>
          ))}
        </div>
      </CardSpotlight>
    </div>
  );
}
