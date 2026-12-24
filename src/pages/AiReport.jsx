import { Check, FlaskConical, HelpCircle, LoaderCircle, X } from 'lucide-react';
import { Button, Card, Tag } from '../components/ui/kit';

const SOURCES = {
  live: ['solid', 'Live AI'],
  cached: ['outline', 'Saved AI answer'],
  template: ['grey', 'Rule-based, no AI'],
  offline: ['faint', 'AI service offline'],
};

/** Each sentence with its proof. Sentences the evidence does not support are crossed out. */
function CheckedText({ claims }) {
  return (
    <ul className="space-y-4">
      {claims.map((c, i) => (
        <li key={i} className="flex gap-3">
          <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${c.supported ? 'bg-white text-black' : 'border border-white'}`}>
            {c.supported ? <Check className="size-3" /> : <X className="size-3" />}
          </span>
          <div className="min-w-0">
            <p className={`text-[15px] leading-relaxed ${c.supported ? '' : 'text-dim line-through'}`}>{c.text}</p>
            {c.supported
              ? c.event_ids.length > 0 && <p className="mt-1 break-words font-mono text-[11px] text-dim">Proof: {c.event_ids.join(', ')}</p>
              : <p className="mt-1 text-sm">Not supported: {c.problems.join('; ')}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Checks({ checks }) {
  return (
    <ul className="divide-y divide-line">
      {checks.map((c) => (
        <li key={c.check_name} className="flex gap-3 py-3 first:pt-0 last:pb-0">
          <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${c.passed ? 'bg-raised text-white' : 'bg-white text-black'}`}>
            {c.passed ? <Check className="size-3" /> : <X className="size-3" />}
          </span>
          <div className="min-w-0 text-sm">
            <p className="font-medium">{c.check_name.replace(/^\d+\.\s*/, '')} <span className="font-normal text-dim">{c.passed ? 'passed' : 'failed'}</span></p>
            <p className="mt-0.5 break-words text-xs text-dim">{c.detail.replace(/^PASS \((.*)\)$/, '$1').replaceAll('->', '\u2192')}</p>
            {c.override_applied && <p className="mt-1 text-xs text-white">Fixed: {c.override_applied}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AiReport({ detail, demo, onTest, onCloseTest }) {
  const { incident, caseFile } = detail;
  if (!caseFile) {
    return (
      <Card className="mx-auto max-w-xl py-16 text-center">
        <LoaderCircle className="mx-auto mb-3 size-6 animate-spin" />
        <h2 className="font-semibold">The AI is still investigating</h2>
        <p className="mt-1 text-sm text-dim">The report appears here by itself when it is ready.</p>
      </Card>
    );
  }
  const audit = caseFile.falsifier_results_json;
  const checks = audit?.checks || [];
  const by = (source) => (audit?.claims || []).filter((c) => c.source === source);
  const usedAi = !['template', 'offline'].includes(caseFile.answer_source);
  const [tone, label] = SOURCES[caseFile.answer_source] || ['grey', 'Source not recorded'];
  const summary = by('summary');
  const hypothesis = by('hypothesis');
  const test = demo?.incidentId === incident.incident_id ? demo.audit : null;

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="space-y-4">
        {test && (
          <Card title="Test with invented facts" note="These sentences are fake on purpose. The real report below has not changed." className="border-white" action={<Button look="ghost" icon={X} onClick={onCloseTest}>Close</Button>}>
            <CheckedText claims={(test.claims || []).filter((c) => c.source === 'summary')} />
            <div className="mt-5 border-t border-line pt-4"><Checks checks={test.checks || []} /></div>
          </Card>
        )}
        <Card title="What happened" action={<Tag tone={tone}>{label}</Tag>}>
          {usedAi && summary.length ? <CheckedText claims={summary} /> : (
            <p className="break-words text-[15px] leading-relaxed">{caseFile.final_report_json?.executive_summary || caseFile.template_fallback_text}</p>
          )}
        </Card>
        {usedAi && hypothesis.length > 0 && (
          <Card title="Investigator's theory" note="Written by the first AI model"><CheckedText claims={hypothesis} /></Card>
        )}
        {usedAi && caseFile.challenger_notes_json?.benign_alternative && (
          <Card title="The other side" note="A second AI model argues it may be harmless. This text is an opinion and is not checked.">
            <p className="text-sm leading-relaxed text-soft">{caseFile.challenger_notes_json.benign_alternative}</p>
          </Card>
        )}
      </div>

      <Card
        title="Falsifiers"
        note="Plain code that checks the AI"
        action={<Tag tone={checks.length && audit.overall_passed ? 'solid' : 'outline'}>{checks.length ? `${checks.filter((c) => c.passed).length} of ${checks.length} passed` : 'Not run'}</Tag>}
      >
        {checks.length ? <Checks checks={checks} /> : (
          <p className="flex gap-2 text-sm text-soft"><HelpCircle className="size-4 shrink-0" />Not run for this incident. Treat the summary as unchecked.</p>
        )}
        <Button icon={FlaskConical} onClick={onTest} className="mt-5 w-full">Try to fool the checks</Button>
      </Card>
    </div>
  );
}
