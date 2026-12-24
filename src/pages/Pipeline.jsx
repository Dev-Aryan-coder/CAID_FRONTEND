import { useMemo } from 'react';
import { MarkerType } from '@xyflow/react';
import { BrainCircuit, FileStack, Link2, ListChecks, ScanSearch, ShieldCheck, Sigma, UserCheck, Users } from 'lucide-react';
import FlowCanvas from '../components/graph/FlowCanvas';

const STEPS = [
  ['logs', 0, 1, FileStack, 'Collect logs', 'Windows, AWS and other logs arrive', 'rawEvents'],
  ['people', 1, 1, Users, 'Recognise people', 'Different account names are joined into one person'],
  ['rules', 2, 0.35, ListChecks, 'Match rules', '53 readable rules and 7 behaviour checks'],
  ['ml', 2, 1.65, ScanSearch, 'Spot the unusual', 'ML compares each user with their own past'],
  ['link', 3, 1, Link2, 'Link events', 'Same person, address or computer within 60 minutes', 'triggers'],
  ['score', 4, 1, Sigma, 'Score the risk', 'A fixed formula, shown part by part', 'incidents'],
  ['ai', 4, 2.35, BrainCircuit, 'AI explains', 'One model investigates and another argues back'],
  ['check', 3, 2.35, ShieldCheck, 'Falsifiers check', 'Plain code compares every AI sentence with the evidence'],
  ['you', 2, 2.75, UserCheck, 'You decide', 'A person approves or rejects each action'],
];
const LINKS = [['logs', 'people'], ['people', 'rules'], ['people', 'ml'], ['rules', 'link'], ['ml', 'link'], ['link', 'score']];

export default function Pipeline({ metrics }) {
  const graph = useMemo(() => {
    const line = { type: 'smoothstep', style: { stroke: '#8a8a8a', strokeWidth: 1.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#8a8a8a' } };
    return {
      nodes: STEPS.map(([id, x, y, icon, label, text, metric]) => ({
        id, type: 'pipeline', position: { x: x * 285, y: y * 165 }, data: { icon, label, text, value: metric ? metrics[metric] : undefined, bright: id === 'check' || id === 'you' },
      })),
      edges: [
        ...LINKS.map(([a, b]) => ({ ...line, id: `${a}-${b}`, source: a, target: b, sourceHandle: 'right', targetHandle: 'in' })),
        { ...line, id: 'score-ai', source: 'score', target: 'ai', sourceHandle: 'down', targetHandle: 'top' },
        { ...line, id: 'ai-check', source: 'ai', target: 'check', sourceHandle: 'left', targetHandle: 'end' },
        { ...line, id: 'check-you', source: 'check', target: 'you', sourceHandle: 'left', targetHandle: 'end' },
      ],
    };
  }, [metrics]);

  return (
    <div className="flex h-full min-h-[520px] flex-col gap-4">
      <p className="max-w-3xl text-sm text-soft">Rules and a fixed formula decide what counts as an incident. The AI only explains it, and plain code checks what the AI says. White boxes are the safeguards.</p>
      <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-line">
        <FlowCanvas nodes={graph.nodes} edges={graph.edges} label="How CAID works" />
      </div>
    </div>
  );
}
