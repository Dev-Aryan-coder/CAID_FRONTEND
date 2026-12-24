import { useCallback, useEffect, useRef, useState } from 'react';
import {
  decideAction,
  fetchIncidentDetail,
  fetchIncidents,
  fetchMetrics,
  fetchVisibility,
  markIncidentFalsePositive,
  replayHeroScenario,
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
  const [replaying, setReplaying] = useState(false);
  const [falsifierDemo, setFalsifierDemo] = useState(null);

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
      if (incList.length && !selectedId) {
        setSelectedId(incList[0].incident_id);
      }
      return incList;
    } catch {
      // backend may still be starting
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

  useEffect(() => {
    const es = new EventSource('/api/stream/incidents');
    es.onopen = () => setSseConnected(true);
    es.onerror = () => setSseConnected(false);
    es.addEventListener('incident', (event) => {
      // During a replay, open the first new incident without waiting for the AI report.
      if (openNextIncident.current) {
        openNextIncident.current = false;
        setSelectedId(JSON.parse(event.data).incidentId);
      }
      refreshOverview();
      if (selectedId) refreshDetail(selectedId);
    });
    return () => es.close();
  }, [refreshOverview, refreshDetail, selectedId]);

  const handleReplay = async () => {
    setReplaying(true);
    openNextIncident.current = true;
    try {
      const { incidentIds = [] } = await replayHeroScenario();
      const incList = await refreshOverview();
      // The list is sorted by risk, so this opens the most serious new incident.
      const newest = incList.find((inc) => incidentIds.includes(inc.incident_id));
      if (newest) setSelectedId(newest.incident_id);
    } finally {
      openNextIncident.current = false;
      setReplaying(false);
    }
  };

  const handleActionDecision = async (incidentId, actionId, decision) => {
    await decideAction(incidentId, actionId, decision);
    await refreshOverview();
    await refreshDetail(incidentId);
  };

  const handleFalsePositive = async (incidentId) => {
    await markIncidentFalsePositive(
      incidentId,
      'Analyst verified benign activity; recorded in Pitfall Registry.'
    );
    await refreshOverview();
    await refreshDetail(incidentId);
  };

  const handleSimulateFalsifier = async (incidentId) => {
    const result = await simulateFalsifier(incidentId);
    setFalsifierDemo({ incidentId, audit: result.falsifier_audit });
  };

  return {
    incidents,
    selectedId,
    setSelectedId,
    detail,
    visibility,
    metrics,
    sseConnected,
    replaying,
    handleReplay,
    handleActionDecision,
    handleFalsePositive,
    handleSimulateFalsifier,
    falsifierDemo,
    closeFalsifierDemo: () => setFalsifierDemo(null),
  };
}
