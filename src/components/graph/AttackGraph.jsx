import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { isCrownJewelAsset } from '../../utils/formatters';

const NODE_COLORS = {
  entity: { bg: '#1e1b4b', border: '#6366f1', text: '#e0e7ff' },
  crown: { bg: '#450a0a', border: '#ef4444', text: '#fee2e2' },
  asset: { bg: '#0f172a', border: '#38bdf8', text: '#e0f2fe' },
};

export default function AttackGraph({ events = [], onSelectEvent }) {
  const { nodes, edges } = useMemo(() => {
    if (!events.length) return { nodes: [], edges: [] };

    const sorted = [...events].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    const nodeMap = new Map();
    const edgeList = [];

    const entityId = sorted[0].resolved_entity_id;
    nodeMap.set(`entity:${entityId}`, {
      id: `entity:${entityId}`,
      position: { x: 0, y: 110 },
      sourcePosition: Position.Right,
      data: { label: `👤 ${entityId}` },
      style: {
        background: NODE_COLORS.entity.bg,
        border: `2px solid ${NODE_COLORS.entity.border}`,
        color: NODE_COLORS.entity.text,
        borderRadius: 10,
        padding: 10,
        fontSize: 12,
        fontWeight: 600,
      },
    });

    const seenAssets = [];
    sorted.forEach((ev, idx) => {
      const assetKey = `asset:${ev.target_asset_id}`;
      if (!nodeMap.has(assetKey)) {
        // Two rows keep the whole attack readable at the panel's width.
        const index = seenAssets.length;
        seenAssets.push(ev.target_asset_id);
        const isCrown = isCrownJewelAsset(ev.target_asset_id);
        const pal = isCrown ? NODE_COLORS.crown : NODE_COLORS.asset;
        nodeMap.set(assetKey, {
          id: assetKey,
          position: { x: 270 + Math.floor(index / 2) * 250, y: index % 2 === 0 ? 0 : 220 },
          sourcePosition: Position.Right,
          targetPosition: Position.Left,
          data: {
            label: `${isCrown ? '👑 ' : '🖥️ '}${ev.target_asset_id}`,
            event: ev,
          },
          style: {
            background: pal.bg,
            border: `2px solid ${pal.border}`,
            color: pal.text,
            borderRadius: 10,
            padding: 10,
            fontSize: 12,
            fontWeight: 600,
          },
        });
      }

      const sourceNodeId =
        ev.source_host && nodeMap.has(`asset:${ev.source_host}`)
          ? `asset:${ev.source_host}`
          : `entity:${entityId}`;

      edgeList.push({
        id: `edge-${ev.event_id}-${idx}`,
        source: sourceNodeId,
        target: assetKey,
        label: `${ev.mitre_technique || ev.kill_chain_stage}: ${ev.action}`,
        animated: true,
        data: { event: ev },
        style: { stroke: '#f97316', strokeWidth: 2 },
        labelStyle: { fill: '#cbd5e1', fontSize: 10, fontWeight: 500 },
        labelBgStyle: { fill: '#0f172a', fillOpacity: 0.85 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#f97316' },
      });
    });

    return { nodes: Array.from(nodeMap.values()), edges: edgeList };
  }, [events]);

  // Remounting when the events change makes React Flow fit the new graph to the panel.
  const graphKey = events.map((ev) => ev.event_id).join('|');

  return (
    <div className="h-[340px] w-full rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        key={graphKey}
        fitView
        fitViewOptions={{ padding: 0.08 }}
        minZoom={0.2}
        onNodeClick={(_, node) => node?.data?.event && onSelectEvent?.(node.data.event)}
        onEdgeClick={(_, edge) => edge?.data?.event && onSelectEvent?.(edge.data.event)}
      >
        <Background color="#1e293b" gap={18} />
        <Controls className="bg-slate-900 border-slate-700 text-slate-200" />
      </ReactFlow>
    </div>
  );
}
