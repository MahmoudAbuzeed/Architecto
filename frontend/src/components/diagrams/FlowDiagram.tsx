import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  BackgroundVariant,
  type Connection,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { DesignComponent } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface FlowDiagramProps {
  components: DesignComponent[];
  title?: string;
}

const typeColors: Record<string, string> = {
  service: '#3b82f6',
  database: '#10b981',
  cache: '#f59e0b',
  queue: '#8b5cf6',
  gateway: '#ef4444',
  cdn: '#06b6d4',
  storage: '#6366f1',
  monitoring: '#ec4899',
};

export function FlowDiagram({ components, title }: FlowDiagramProps) {
  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node[] = components.map((comp, index) => {
      const cols = Math.ceil(Math.sqrt(components.length));
      const row = Math.floor(index / cols);
      const col = index % cols;

      return {
        id: comp.name,
        position: { x: col * 320 + 60, y: row * 220 + 60 },
        data: {
          label: (
            <div className="text-center p-1">
              <div className="font-semibold text-sm">{comp.name}</div>
              <div className="text-xs opacity-75">{comp.technology}</div>
              <div
                className="w-3 h-3 rounded-full mx-auto mt-1"
                style={{
                  backgroundColor:
                    typeColors[comp.type] || '#6b7280',
                }}
              />
            </div>
          ),
        },
        style: {
          border: `2px solid ${typeColors[comp.type] || '#6b7280'}`,
          borderRadius: '12px',
          padding: '8px',
          backgroundColor: 'white',
          minWidth: '180px',
        },
      };
    });

    const edges: Edge[] = [];
    components.forEach((comp) => {
      comp.communicatesWith?.forEach((target) => {
        if (components.find((c) => c.name === target)) {
          edges.push({
            id: `${comp.name}-${target}`,
            source: comp.name,
            target: target,
            type: 'smoothstep',
            animated: true,
            zIndex: 0,
            style: { stroke: '#94a3b8', strokeWidth: 1.5 },
          });
        }
      });
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [components]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  if (!components.length) return null;

  return (
    <Card>
      {title && (
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <div className="h-[500px] border rounded-lg overflow-hidden">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            fitView
            attributionPosition="bottom-left"
          >
            <Controls />
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
          </ReactFlow>
        </div>
        <div className="flex flex-wrap gap-3 mt-3">
          {Object.entries(typeColors).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1.5 text-xs">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="capitalize">{type}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
