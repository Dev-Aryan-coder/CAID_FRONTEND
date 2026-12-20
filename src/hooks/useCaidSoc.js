import { useCallback, useEffect, useState } from 'react';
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
    } catch {
      // backend may still be starting
    }
  }, [selectedId]);

  const refreshDetail = useCallback(async (id) => {
    if (!id) return;
    try {
      const d = await fetchIncidentDetail(id);
      setDetail(d);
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
    es.addEventListener('incident', () => {
      refreshOverview();
      if (selectedId) refreshDetail(selectedId);
    });
    return () => es.close();
  }, [refreshOverview, refreshDetail, selectedId]);

  const handleReplay = async () => {
    setReplaying(true);
    try {
      await replayHeroScenario();
      await refreshOverview();
    } finally {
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
    await simulateFalsifier(incidentId);
    await refreshDetail(incidentId);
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
  };
}
