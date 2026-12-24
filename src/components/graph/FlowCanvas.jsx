import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Background, BackgroundVariant, Controls, MiniMap, ReactFlow, getNodesBounds, getViewportForBounds } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { LaneNode, PipelineNode, StepEdge, StepNode, SystemEdge, SystemNode } from './nodes';

const NODE_TYPES = { step: StepNode, lane: LaneNode, system: SystemNode, pipeline: PipelineNode };
const EDGE_TYPES = { step: StepEdge, system: SystemEdge };

const READABLE = 0.62;

/** Shared canvas. Small graphs fit the screen. Long ones stay readable and follow the current step. */
export default memo(function FlowCanvas({ nodes, edges, label, focus }) {
  const box = useRef(null);
  const [long, setLong] = useState(false);
  const [flow, setFlow] = useState(null);
  const [cache] = useState(() => new Map());

  // Unchanged boxes keep their identity, so React Flow does not measure or redraw them.
  const stable = useMemo(() => nodes.map((n) => {
    const key = `${n.type}|${n.id}|${n.position.x}|${n.position.y}|${JSON.stringify(n.data, (k, v) => (k === 'icon' ? undefined : v))}`;
    if (!cache.has(key)) cache.set(key, n);
    return cache.get(key);
  }), [nodes, cache]);

  const shape = `${nodes.length}|${edges.length}|${nodes[nodes.length - 1]?.id}`;
  useEffect(() => {
    if (!flow) return undefined;
    const fit = () => {
      const { clientWidth, clientHeight } = box.current || {};
      if (!clientWidth) return;
      const all = flow.getNodes();
      const view = getViewportForBounds(getNodesBounds(all), clientWidth, clientHeight, 0.1, 1.15, 0.05);
      const target = view.zoom < READABLE && focus ? flow.getNode(focus) : null;
      setLong(view.zoom < READABLE);
      if (target) {
        const middle = getNodesBounds(all);
        flow.setCenter(target.position.x, middle.y + middle.height / 2, { zoom: Math.min(0.95, clientHeight / (middle.height + 40)), duration: 350 });
      } else flow.fitView({ padding: 0.05, duration: 350, maxZoom: 1.15 });
    };
    const timer = setTimeout(fit, 60);
    window.addEventListener('resize', fit);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', fit);
    };
  }, [flow, shape, focus]);

  return (
    <div ref={box} className="size-full">
    <ReactFlow
      nodes={stable}
      edges={edges}
      nodeTypes={NODE_TYPES}
      edgeTypes={EDGE_TYPES}
      onInit={setFlow}
      className="dark"
      minZoom={0.2}
      maxZoom={1.8}
      nodesConnectable={false}
      zoomOnScroll={false}
      preventScrolling={false}
      aria-label={label}
    >
      <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#2a2a2a" />
      <Controls showInteractive={false} position="bottom-right" />
      {long && <MiniMap pannable position="top-right" ariaLabel="Whole attack" bgColor="#121212" maskColor="rgba(0,0,0,0.65)" nodeColor={(n) => (n.type === 'lane' ? 'transparent' : '#d4d4d4')} className="rounded-lg border border-line" style={{ width: 220, height: 90 }} />}
    </ReactFlow>
    </div>
  );
});
