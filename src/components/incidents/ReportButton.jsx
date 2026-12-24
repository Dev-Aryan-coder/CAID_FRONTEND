import { useState } from 'react';
import { FileDown } from 'lucide-react';

/** Downloads the open incident as a PDF. The PDF code loads only when it is first needed. */
export default function ReportButton({ detail }) {
  const [state, setState] = useState('idle');

  const download = async () => {
    setState('working');
    try {
      const { buildIncidentReport } = await import('../../utils/incidentReport');
      buildIncidentReport(detail).save(`CAID_${detail.incident.incident_id}.pdf`);
      setState('idle');
    } catch (err) {
      console.error('PDF report failed', err);
      setState('failed');
    }
  };

  return (
    <button
      onClick={download}
      disabled={state === 'working'}
      className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer disabled:opacity-60"
    >
      <FileDown className="w-3.5 h-3.5" />
      {{ idle: 'PDF report', working: 'Creating...', failed: 'Failed, try again' }[state]}
    </button>
  );
}
