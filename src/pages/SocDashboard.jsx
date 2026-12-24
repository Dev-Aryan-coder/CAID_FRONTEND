import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { useCaidSoc } from '../hooks/useCaidSoc';
import Topbar from '../components/layout/Topbar';
import KPIStrip from '../components/dashboard/KPIStrip';
import IncidentQueue from '../components/incidents/IncidentQueue';
import AttackGraph from '../components/graph/AttackGraph';
import AttackTimeline from '../components/timeline/AttackTimeline';
import CaseFilePanel from '../components/ai/CaseFilePanel';
import ScorePanel from '../components/incidents/ScorePanel';
import ReportButton from '../components/incidents/ReportButton';
import EvidenceDrawer from '../components/graph/EvidenceDrawer';
import { BackgroundBeams } from '../components/ui/background-beams';
import { CardSpotlight } from '../components/ui/card-spotlight';

export default function SocDashboard() {
  const {
    incidents,
    selectedId,
    setSelectedId,
    detail,
    visibility,
    metrics,
    sseConnected,
    replay,
    handleReplay,
    handleActionDecision,
    handleFalsePositive,
    handleSimulateFalsifier,
    falsifierDemo,
    closeFalsifierDemo,
  } = useCaidSoc();

  const [inspectedEvent, setInspectedEvent] = useState(null);

  return (
    <div className="relative min-h-screen bg-[#030712] text-slate-100 flex flex-col">
      <BackgroundBeams />

      <Topbar
        visibility={visibility}
        sseConnected={sseConnected}
        replay={replay}
        onReplay={handleReplay}
      />

      <KPIStrip metrics={metrics} />

      <main className="relative z-10 flex-1 px-6 py-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
        <IncidentQueue
          incidents={incidents}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <section className="xl:col-span-5 space-y-4">
          <CardSpotlight className="p-4" radius={260} color="rgba(34, 211, 238, 0.10)">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-orange-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Kill-Chain Attack Graph (Click node/edge for raw proof)
                </h2>
              </div>
              {detail?.incident && (
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-cyan-300/90 bg-cyan-500/10 border border-cyan-500/25 px-2 py-0.5 rounded-full">
                    {detail.events?.length || 0} correlated events
                  </span>
                  <ReportButton detail={detail} />
                </div>
              )}
            </div>
            <AttackGraph events={detail?.events || []} onSelectEvent={setInspectedEvent} />
          </CardSpotlight>

          <ScorePanel incident={detail?.incident} breakdown={detail?.score_breakdown} />

          <AttackTimeline
            events={detail?.events || []}
            contextTrailEvents={detail?.contextTrailEvents || []}
            onSelectEvent={setInspectedEvent}
          />
        </section>

        <section className="xl:col-span-4">
          <CaseFilePanel
            incident={detail?.incident}
            caseFile={detail?.caseFile}
            actions={detail?.actions || []}
            onApproveAction={(incId, actId) => handleActionDecision(incId, actId, 'APPROVED')}
            onRejectAction={(incId, actId) => handleActionDecision(incId, actId, 'REJECTED')}
            onMarkFalsePositive={handleFalsePositive}
            onRunFalsifierDemo={handleSimulateFalsifier}
            falsifierDemo={falsifierDemo}
            onCloseFalsifierDemo={closeFalsifierDemo}
          />
        </section>
      </main>

      <EvidenceDrawer event={inspectedEvent} onClose={() => setInspectedEvent(null)} />
    </div>
  );
}
