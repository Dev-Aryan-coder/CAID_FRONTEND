import { useState } from 'react';
import { FileDown } from 'lucide-react';
import { Button } from './ui/kit';

/** Downloads the open incident as a PDF. The PDF code loads only when it is first needed. */
export default function ReportButton({ detail }) {
  const [state, setState] = useState('idle');
  const download = async () => {
    setState('working');
    try {
      const { buildIncidentReport } = await import('../utils/incidentReport');
      buildIncidentReport(detail).save(`CAID_${detail.incident.incident_id}.pdf`);
      setState('idle');
    } catch (err) {
      console.error('PDF report failed', err);
      setState('failed');
    }
  };
  return (
    <Button look="main" icon={FileDown} onClick={download} disabled={state === 'working'} className="w-full">
      {{ idle: 'Download PDF report', working: 'Creating...', failed: 'Failed, try again' }[state]}
    </Button>
  );
}
