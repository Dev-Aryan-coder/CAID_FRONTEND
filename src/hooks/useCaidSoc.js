import { useCallback, useEffect, useRef, useState } from 'react';
import {
  decideAction,
  fetchIncidentDetail,
  fetchIncidents,
  fetchMetrics,
  fetchVisibility,
  markIncidentFalsePositive,
  startLiveReplay,
  simulateFalsifier,
} from '../api/caidApi';

export function useCaidSoc() {
  const [incidents, setIncidents] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const latestDetailId = useRef(null);
  const openNextIncident = useRef(false);
  const [visibility, setVisibility] = useState({ score: 1.0, sources: {}, missing: [] });
  const [metrics, setMetrics] = useState({
    rawEvents: 0,
    triggers: 0,
    incidents: 0,
    suppressedChanges: 0,
    pitfalls: 1,
  });
  const [sseConnected, setSseConnected] = useState(false);
  // null when idle, otherwise { step, total, waitingForAi } or { error }
  const [replay, setReplay] = useState(null);
  const [falsifierDemo, setFalsifierDemo] = useState(null);
  const [problem, setProblem] = useState('');
  const [loaded, setLoaded] = useState(false);

  const refreshOverview = useCallback(async () => {
    try {
      const [incList, vis, met] = await Promise.all([
        fetchIncidents(),
        fetchVisibility(),
        fetchMetrics(),
      ]);
      setIncidents(incList);
      setVisibility(vis);
      setMetrics(met);
      setProblem('');
      setLoaded(true);
      if (incList.length && !selectedId) {
        setSelectedId(incList[0].incident_id);
      }
      return incList;
    } catch {
      setProblem('Cannot reach the CAID backend. Check that it is running and that the API key matches.');
      return [];
    }
  }, [selectedId]);

  const refreshDetail = useCallback(async (id) => {
    if (!id) return;
    latestDetailId.current = id;
    try {
      const d = await fetchIncidentDetail(id);
      // Ignore a slow reply for an incident that is no longer selected.
      if (latestDetailId.current === id) setDetail(d);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshOverview();
  }, [refreshOverview]);

  useEffect(() => {
    if (selectedId) refreshDetail(selectedId);
  }, [selectedId, refreshDetail]);

  // One live connection for the whole visit. It reads the selected incident from here,
  // so opening another incident does not reconnect and cannot miss an update.
  const live = useRef({});
  useEffect(() => {
    live.current = { refreshOverview, refreshDetail, selectedId };
  }, [refreshOverview, refreshDetail, selectedId]);

  useEffect(() => {
    let es;
    let retry;
    const reload = () => {
      live.current.refreshOverview();
      live.current.refreshDetail(live.current.selectedId);
    };
    const connect = () => {
      es = new EventSource('/api/stream/incidents');
      es.onopen = () => {
        setSseConnected(true);
        // Catch up on anything that changed while disconnected.
        reload();
      };
      es.onerror = () => {
        setSseConnected(false);
        // The browser gives up when the backend is down, so keep trying ourselves.
        if (es.readyState === EventSource.CLOSED) {
          clearTimeout(retry);
          retry = setTimeout(connect, 3000);
        }
      };
      es.addEventListener('incident', (event) => {
        // During a replay, open the first new incident without waiting for the AI report.
        if (openNextIncident.current) {
          openNextIncident.current = false;
          setSelectedId(JSON.parse(event.data).incidentId);
        }
        reload();
      });
      es.addEventListener('replay', (event) => {
        const progress = JSON.parse(event.data);
        live.current.refreshOverview();
        if (!progress.done) {
          setReplay(progress);
          return;
        }
        openNextIncident.current = false;
        setReplay(progress.error ? { error: progress.error } : null);
      });
    };
    connect();
    return () => {
      clearTimeout(retry);
      es.close();
    };
  }, []);

  const handleReplay = useCallback(async () => {
    setReplay({ step: 0, total: 0 });
    openNextIncident.current = true;
    try {
      await startLiveReplay();
    } catch {
      openNextIncident.current = false;
      setReplay({ error: 'The replay could not start. Is the backend running?' });
    }
  }, []);

  // Runs a change, then reloads. A failure is shown to the person instead of being ignored.
  const change = async (incidentId, work, failure) => {
    try {
      await work();
    } catch {
      setProblem(failure);
      return;
    }
    await Promise.all([refreshOverview(), refreshDetail(incidentId)]);
  };

  const handleActionDecision = (incidentId, actionId, decision) =>
    change(incidentId, () => decideAction(incidentId, actionId, decision), 'Your decision was not saved. Try again.');

  const handleFalsePositive = (incidentId) =>
    change(
      incidentId,
      () => markIncidentFalsePositive(incidentId, 'Analyst verified benign activity; recorded in Pitfall Registry.'),
      'The incident was not updated. Try again.'
    );

  const handleSimulateFalsifier = async (incidentId) => {
    try {
      const result = await simulateFalsifier(incidentId);
      setFalsifierDemo({ incidentId, audit: result.falsifier_audit });
    } catch {
      setProblem('The test could not run. Check that the ML service is running.');
    }
  };

  return {
    incidents,
    selectedId,
    setSelectedId,
    detail,
    visibility,
    metrics,
    sseConnected,
    replay,
    problem,
    loaded,
    handleReplay,
    handleActionDecision,
    handleFalsePositive,
    handleSimulateFalsifier,
    falsifierDemo,
    closeFalsifierDemo: () => setFalsifierDemo(null),
  };
}
