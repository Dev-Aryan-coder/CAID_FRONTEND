import React from 'react';
import { ShieldCheck, ShieldAlert, ShieldQuestion, CheckCircle2, XCircle, Cpu, Sparkles } from 'lucide-react';
import { CardSpotlight } from '../ui/card-spotlight';
import { HoverBorderGradient } from '../ui/hover-border-gradient';
import { TextGenerateEffect } from '../ui/text-generate-effect';

const ANSWER_SOURCES = {
  live: { label: 'Live AI', style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  cached: { label: 'Saved AI answer', style: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  template: { label: 'Rule-based summary, no AI', style: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  offline: { label: 'AI service offline', style: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
};

function FalsifierChecks({ checks }) {
  return checks.map((chk) => (
    <div
      key={chk.check_name}
      className={`rounded-lg border p-2.5 text-xs ${
        chk.passed ? 'border-emerald-500/25 bg-emerald-950/20' : 'border-rose-500/35 bg-rose-950/25'
      }`}
    >
      <div className="flex items-center gap-1.5 font-semibold mb-0.5">
        {chk.passed ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        ) : (
          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
        )}
        <span className={chk.passed ? 'text-emerald-300' : 'text-rose-300'}>{chk.check_name}</span>
      </div>
      <p className="text-slate-300 pl-5 break-words">{chk.detail}</p>
      {chk.override_applied && (
        <p className="text-amber-300 pl-5 mt-1 font-medium">Override: {chk.override_applied}</p>
      )}
    </div>
  ));
}

// Shows each AI sentence with its evidence. Sentences the evidence does not support are crossed out.
function CheckedText({ claims }) {
  return claims.map((claim, i) => (
    <span key={i} className="block mb-1.5">
      <span className={claim.supported ? 'text-slate-200' : 'line-through decoration-rose-400 text-slate-500'}>
        {claim.text}
      </span>{' '}
      {claim.supported ? (
        claim.event_ids.length > 0 && (
          <span className="text-[10px] text-emerald-300/90 break-words">Evidence: {claim.event_ids.join(', ')}</span>
        )
      ) : (
        <span className="text-[11px] text-rose-300">Not supported: {claim.problems.join('; ')}</span>
      )}
    </span>
  ));
}

export default function CaseFilePanel({
  incident,
  caseFile,
  actions = [],
  onApproveAction,
  onRejectAction,
  onMarkFalsePositive,
  onRunFalsifierDemo,
  falsifierDemo,
  onCloseFalsifierDemo,
}) {
  if (!incident) return null;

  const audit = caseFile?.falsifier_results_json;
  const report = caseFile?.final_report_json;
  const challenger = caseFile?.challenger_notes_json;
  const hypothesis = caseFile?.hypothesis_json;
  const checks = audit?.checks || [];
  const summaryClaims = (audit?.claims || []).filter((c) => c.source === 'summary');
  const hypothesisClaims = (audit?.claims || []).filter((c) => c.source === 'hypothesis');
  const demoAudit = falsifierDemo?.incidentId === incident.incident_id ? falsifierDemo.audit : null;
  const source =
    ANSWER_SOURCES[caseFile?.answer_source] || (caseFile?.used_fallback ? ANSWER_SOURCES.template : null);
  const aiAnswered = !['template', 'offline'].includes(caseFile?.answer_source);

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
          {source && (
            <span className={`text-[11px] px-2 py-0.5 rounded-full border ${source.style}`}>{source.label}</span>
          )}
        </div>

        <div className="mb-3">
          {aiAnswered && summaryClaims.length > 0 ? (
            <div className="text-xs leading-relaxed">
              <CheckedText claims={summaryClaims} />
            </div>
          ) : (
            <TextGenerateEffect
              words={report?.executive_summary || caseFile?.template_fallback_text || 'Investigation pending...'}
            />
          )}
        </div>

        {hypothesis?.hypothesis && (
          <div className="text-xs bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5 mb-2">
            <span className="text-indigo-400 font-semibold">{aiAnswered ? 'Investigator Hypothesis' : 'Rule-based finding'}: </span>
            <span className="text-slate-300">
              {hypothesisClaims.length ? <CheckedText claims={hypothesisClaims} /> : hypothesis.hypothesis}
            </span>
          </div>
        )}

        {challenger?.benign_alternative && (
          <div className="text-xs bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5">
            <span className="text-cyan-400 font-semibold">{aiAnswered ? 'Qwen Challenger (Fresh Ctx)' : 'AI Challenger'}: </span>
            <span className="text-slate-300">{challenger.benign_alternative}</span>
          </div>
        )}
      </CardSpotlight>

      <CardSpotlight className="p-4" radius={240} color="rgba(244, 63, 94, 0.12)">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {!checks.length ? (
              <ShieldQuestion className="w-4 h-4 text-slate-400" />
            ) : audit.overall_passed ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            )}
            <h3 className="text-sm font-semibold text-slate-100">Plain-Code Falsifiers</h3>
          </div>
          {onRunFalsifierDemo && (
            <HoverBorderGradient onClick={() => onRunFalsifierDemo(incident.incident_id)}>
              Simulate Hallucination
            </HoverBorderGradient>
          )}
        </div>

        {demoAudit && (
          <div className="mb-3 rounded-lg border border-dashed border-amber-500/50 bg-amber-950/15 p-2.5 space-y-2">
            <div className="flex items-start justify-between gap-2 text-xs text-amber-200">
              <p>
                <strong>Test with a fake AI claim.</strong> The real report has not been changed.
              </p>
              <button
                onClick={onCloseFalsifierDemo}
                className="shrink-0 underline hover:text-amber-100 cursor-pointer"
              >
                Close test
              </button>
            </div>
            {demoAudit.claims?.length > 0 && (
              <div className="text-xs">
                <CheckedText claims={demoAudit.claims.filter((c) => c.source === 'summary')} />
              </div>
            )}
            <FalsifierChecks checks={demoAudit.checks || []} />
          </div>
        )}

        <div className="space-y-2">
          {checks.length ? (
            <FalsifierChecks checks={checks} />
          ) : (
            <p className="rounded-lg border border-slate-700 bg-slate-950/75 p-2.5 text-xs text-slate-300">
              {caseFile
                ? 'Not run for this incident. Treat the summary above as unchecked.'
                : 'Waiting for the AI investigation to finish.'}
            </p>
          )}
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
