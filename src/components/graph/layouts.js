import dagre from '@dagrejs/dagre';
import { MarkerType } from '@xyflow/react';
import { OTHER_STAGE, STAGES } from '../../utils/formatters';

const LANE = 108;
const LEFT = 145;
const BOX = 190;
const arrow = { type: MarkerType.ArrowClosed, color: '#8a8a8a', width: 16, height: 16 };

/** Rows are attack stages and steps run left to right, so the attack reads like a staircase. */
export function stageLayout(groups) {
  const lanes = groups.some((g) => !STAGES.some((s) => s.id === g.event.kill_chain_stage)) ? [...STAGES, OTHER_STAGE] : STAGES;
  const laneOf = (g) => {
    const i = lanes.findIndex((l) => l.id === g.event.kill_chain_stage);
    return i < 0 ? lanes.length - 1 : i;
  };
  let x = LEFT;
  const steps = groups.map((g, i) => {
    if (i > 0) x += laneOf(g) === laneOf(groups[i - 1]) ? BOX + 34 : 136;
    return {
      id: g.id, type: 'step', position: { x, y: laneOf(g) * LANE + 15 }, width: BOX, height: 78, draggable: false,
      data: { number: i + 1, event: g.event, count: g.events.length },
    };
  });
  const width = Math.max(x + BOX + 20, 900);
  const rows = lanes.map((l, i) => ({
    id: `lane-${l.id}`, type: 'lane', position: { x: 0, y: i * LANE }, draggable: false, selectable: false, focusable: false, zIndex: -1,
    data: { number: i + 1, label: l.label, width, height: LANE, used: groups.some((g) => laneOf(g) === i) },
  }));
  const edges = groups.slice(1).map((g, i) => {
    const change = laneOf(g) - laneOf(groups[i]);
    return {
      id: `to-${g.id}`, type: 'step', source: groups[i].id, target: g.id, targetHandle: 'in',
      sourceHandle: change === 0 ? 'right' : change > 0 ? 'down' : 'up', markerEnd: arrow, data: { number: i + 2 },
    };
  });
  return { nodes: [...rows, ...steps], edges };
}

const CRITICAL = ['DB-CUST', 'AWS-PROD-IAM', 'S3-FINANCE'];

/** Accounts and systems, placed automatically so lines cross as little as possible. */
export function systemLayout(groups) {
  const nodes = new Map();
  const links = new Map();
  const add = (kind, label) => {
    const id = `${kind}:${label}`;
    if (!nodes.has(id)) nodes.set(id, { kind, label, critical: CRITICAL.some((c) => label.includes(c)) });
    return id;
  };
  groups.forEach(({ event }, i) => {
    const target = add('system', event.target_asset_id);
    const host = event.source_host && event.source_host !== event.target_asset_id ? `system:${event.source_host}` : null;
    const source = host && nodes.has(host) ? host : add('account', event.raw_actor);
    const key = `${source}>${target}`;
    if (!links.has(key)) links.set(key, { source, target, steps: [] });
    links.get(key).steps.push(i + 1);
  });
  const graph = new dagre.graphlib.Graph().setGraph({ rankdir: 'LR', nodesep: 34, ranksep: 130 }).setDefaultEdgeLabel(() => ({}));
  nodes.forEach((_, id) => graph.setNode(id, { width: 200, height: 56 }));
  links.forEach((l) => graph.setEdge(l.source, l.target));
  dagre.layout(graph);
  return {
    nodes: [...nodes].map(([id, data]) => {
      const at = graph.node(id);
      return { id, type: 'system', position: { x: at.x - 100, y: at.y - 28 }, width: 200, height: 56, data };
    }),
    edges: [...links].map(([id, l]) => ({ id, type: 'system', source: l.source, target: l.target, sourceHandle: 'right', targetHandle: 'in', markerEnd: arrow, data: { steps: l.steps } })),
  };
}
