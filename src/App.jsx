import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { LoaderCircle, Waypoints, WifiOff } from 'lucide-react';
import { useCaidSoc } from './hooks/useCaidSoc';
import { useRoute } from './hooks/useRoute';
import { finishSplash } from './splash';
import { PAGES } from './navigation';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import CommandPalette from './components/layout/CommandPalette';
import IncidentBar from './components/layout/IncidentBar';
import EvidenceDrawer from './components/EvidenceDrawer';
import { Button, Empty } from './components/ui/kit';

// Each page loads when it is first opened, which keeps the start fast.
const VIEWS = {
  overview: lazy(() => import('./pages/Overview')),
  incidents: lazy(() => import('./pages/Incidents')),
  graph: lazy(() => import('./pages/AttackFlow')),
  timeline: lazy(() => import('./pages/Timeline')),
  score: lazy(() => import('./pages/Score')),
  report: lazy(() => import('./pages/AiReport')),
  response: lazy(() => import('./pages/Response')),
  sources: lazy(() => import('./pages/Sources')),
  pipeline: lazy(() => import('./pages/Pipeline')),
};

const Loading = () => (
  <div className="grid h-64 place-items-center text-dim"><LoaderCircle className="size-5 animate-spin" aria-label="Loading" /></div>
);

export default function App() {
  const soc = useCaidSoc();
  const [route, go] = useRoute();
  const pageId = VIEWS[route] ? route : 'overview';
  const page = PAGES[pageId];
  const View = VIEWS[pageId];

  const [wide, setWide] = useState(() => localStorage.getItem('caid-menu') !== 'narrow');
  const [menuOpen, setMenuOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [inspected, setInspected] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (soc.loaded) finishSplash('Ready');
    else if (soc.problem) finishSplash('Opening without live data');
  }, [soc.loaded, soc.problem]);

  const visit = useCallback((id) => {
    setMenuOpen(false);
    go(id);
  }, [go]);
  const { setSelectedId, handleReplay } = soc;
  const openIncident = useCallback((id) => {
    setSelectedId(id);
    visit('graph');
  }, [setSelectedId, visit]);
  const replay = useCallback(() => {
    handleReplay();
    visit('graph');
  }, [handleReplay, visit]);
  const toggleMenu = () => {
    localStorage.setItem('caid-menu', wide ? 'narrow' : 'wide');
    setWide(!wide);
  };

  // While switching incidents, the old one must not be shown under the new name.
  const detail = soc.detail?.incident.incident_id === soc.selectedId ? soc.detail : null;
  const badges = useMemo(() => ({
    incidents: soc.incidents.filter((i) => i.status === 'OPEN').length,
    response: detail?.actions.filter((a) => a.approval_status === 'PENDING').length || 0,
  }), [soc.incidents, detail]);

  let body;
  if (page.incident && !detail) {
    body = soc.selectedId ? <Loading /> : (
      <Empty icon={Waypoints} title="No incident is open" action={<Button look="main" onClick={replay}>Replay attack</Button>}>
        Open one from Incidents, or replay the sample attack to watch one grow.
      </Empty>
    );
  } else {
    const id = detail?.incident.incident_id;
    const props = {
      overview: { incidents: soc.incidents, metrics: soc.metrics, visibility: soc.visibility, onOpenIncident: openIncident, onGo: visit, onReplay: replay },
      incidents: { incidents: soc.incidents, selectedId: soc.selectedId, onOpenIncident: openIncident },
      graph: { detail, onInspect: setInspected },
      timeline: { detail, onInspect: setInspected },
      score: { detail },
      report: { detail, demo: soc.falsifierDemo, onTest: () => soc.handleSimulateFalsifier(id), onCloseTest: soc.closeFalsifierDemo },
      response: { detail, onDecide: (action, decision) => soc.handleActionDecision(id, action, decision), onDismiss: () => soc.handleFalsePositive(id) },
      sources: { visibility: soc.visibility },
      pipeline: { metrics: soc.metrics },
    }[pageId];
    // A new incident starts its page fresh, for example at the newest attack step.
    body = <View key={page.incident ? id : pageId} {...props} />;
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar
        page={pageId} onGo={visit} wide={wide} onToggle={toggleMenu} open={menuOpen} onClose={() => setMenuOpen(false)}
        incidentId={soc.selectedId} badges={badges} connected={soc.sseConnected}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header page={page} replay={soc.replay} onReplay={replay} onSearch={() => setSearching(true)} onMenu={() => setMenuOpen(true)} />
        {(soc.problem || soc.replay?.error) && (
          <p role="alert" className="flex items-center gap-2 bg-white px-4 py-2 text-sm text-black lg:px-6">
            <WifiOff className="size-4 shrink-0" />{soc.problem || soc.replay.error}
          </p>
        )}
        {page.incident && detail && <IncidentBar incident={detail.incident} incidents={soc.incidents} onSelect={setSelectedId} />}
        <main key={pageId} className="scroll-area relative min-h-0 flex-1 overflow-y-auto p-4 lg:p-6">
          <div aria-hidden="true" className="scroll-line sticky -top-4 z-20 -mx-4 -mt-4 mb-[14px] h-0.5 bg-white lg:-top-6 lg:-mx-6 lg:-mt-6 lg:mb-[22px]" />
          <Suspense fallback={<Loading />}>
            <div className="h-[calc(100%-2px)] animate-rise">{body}</div>
          </Suspense>
        </main>
      </div>
      {searching && <CommandPalette incidents={soc.incidents} onClose={() => setSearching(false)} onGo={visit} onOpenIncident={openIncident} />}
      {inspected && <EvidenceDrawer event={inspected} onClose={() => setInspected(null)} />}
    </div>
  );
}
