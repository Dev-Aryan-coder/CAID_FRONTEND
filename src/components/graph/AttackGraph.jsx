import React, { useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  BaseEdge,
  EdgeLabelRenderer,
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

// Several events can join the same two systems. Each gets its own curve and label.
function StepEdge({ id, sourceX, sourceY, targetX, targetY, markerEnd, style, data }) {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const length = Math.hypot(dx, dy) || 1;
  const bendX = (sourceX + targetX) / 2 - (dy / length) * data.bend;
  const bendY = (sourceY + targetY) / 2 + (dx / length) * data.bend;
  // The label sits on the curve: in the middle, or nearer the target on long arrows that pass others.
  const t = length > 330 ? 0.72 : 0.5;
  const along = (a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c;
  const labelX = along(sourceX, bendX, targetX);
  // A short level arrow has no room for its label between the boxes, so the label goes above.
  const level = Math.abs(dy) < 20 && data.bend === 0;
  const labelY = along(sourceY, bendY, targetY) - (level ? 38 : 0);
  return (
    <>
      <BaseEdge id={id} path={`M${sourceX},${sourceY} Q${bendX},${bendY} ${targetX},${targetY}`} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <button
          onClick={data.onSelect}
          title={data.event.action}
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`, pointerEvents: 'all' }}
          className={`nodrag nopan absolute max-w-[170px] truncate rounded px-1.5 py-0.5 text-[11px] font-medium cursor-pointer border ${
            data.newest ? 'bg-orange-500 text-slate-950 border-orange-300' : 'bg-slate-900 text-slate-200 border-slate-700'
          }`}
        >
          {data.step}. {data.event.action}
        </button>
      </EdgeLabelRenderer>
    </>
  );
}

const EDGE_TYPES = { step: StepEdge };

export default function AttackGraph({ events = [], onSelectEvent }) {
  // Reusing unchanged boxes stops React Flow measuring them again, which made the arrows blink.
  const [nodeCache] = useState(() => new Map());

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

      const pair = `${sourceNodeId}>${assetKey}`;
      const earlier = edgeList.filter((edge) => `${edge.source}>${edge.target}` === pair).length;
      const newest = idx === sorted.length - 1;

      edgeList.push({
        type: 'step',
        id: `edge-${ev.event_id}-${idx}`,
        source: sourceNodeId,
        target: assetKey,
        animated: true,
        data: {
          event: ev,
          step: idx + 1,
          newest,
          bend: earlier === 0 ? 0 : 90 * Math.ceil(earlier / 2) * (earlier % 2 ? -1 : 1),
          onSelect: () => onSelectEvent?.(ev),
        },
        style: { stroke: newest ? '#fb923c' : '#c2560c', strokeWidth: newest ? 3 : 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#f97316' },
      });
    });

    const stable = Array.from(nodeMap.values()).map((node) => {
      const key = `${node.id}|${node.position.x}|${node.position.y}|${node.data.event?.event_id}`;
      if (!nodeCache.has(key)) nodeCache.set(key, node);
      return nodeCache.get(key);
    });
    return { nodes: stable, edges: edgeList };
  }, [events, onSelectEvent, nodeCache]);

  // Glide to fit the graph whenever it grows, instead of redrawing it.
  const [flow, setFlow] = useState(null);
  const graphSize = `${nodes.length}|${edges.length}|${events[0]?.event_id}`;
  useEffect(() => {
    if (!flow) return undefined;
    const timer = setTimeout(() => flow.fitView({ padding: 0.08, duration: 500 }), 60);
    return () => clearTimeout(timer);
  }, [flow, graphSize]);

  return (
    <div className="h-[340px] w-full rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        edgeTypes={EDGE_TYPES}
        onInit={setFlow}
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
