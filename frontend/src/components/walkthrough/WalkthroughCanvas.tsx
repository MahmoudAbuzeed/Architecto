import { useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useWalkthroughStore } from '@/store/walkthrough.store';
import { computeDiagramState } from '@/lib/walkthrough-diagram';
import { WalkthroughNode } from '@/components/walkthrough/WalkthroughNode';

const NODE_TYPES = {
  walkthrough: WalkthroughNode,
};

function CanvasInner() {
  const steps = useWalkthroughStore((s) => s.steps);
  const currentStepIndex = useWalkthroughStore((s) => s.currentStepIndex);

  const { nodes: targetNodes, edges: targetEdges } = useMemo(
    () => computeDiagramState(steps, currentStepIndex),
    [steps, currentStepIndex],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(targetNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(targetEdges);
  const { fitView } = useReactFlow();

  // Replace nodes/edges whenever the derived state changes. We don't preserve
  // drag positions across step changes on purpose — adding a new node can
  // shift the entire layered layout, and keeping stale positions is how you
  // get nodes stacked on top of each other. The fitView call uses a bottom-
  // heavy padding so the narration card floating at the bottom of the canvas
  // can't hide any diagram nodes.
  useEffect(() => {
    setNodes(targetNodes);
    setEdges(targetEdges);
    const timer = setTimeout(() => {
      fitView({ padding: 0.28, duration: 500, maxZoom: 1.1 });
    }, 80);
    return () => clearTimeout(timer);
  }, [targetNodes, targetEdges, setNodes, setEdges, fitView]);

  if (nodes.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="relative flex h-12 w-12 items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-primary/30" />
            <span className="absolute inset-0 animate-ping rounded-full border border-primary/20" />
            <span className="relative h-2 w-2 rounded-full bg-primary" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Waiting for the first step
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Smooth position transitions when the layered layout reshuffles */}
      <style>{`
        .walkthrough-canvas .react-flow__node {
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .walkthrough-canvas .react-flow__edge-path {
          transition: stroke 0.4s ease, stroke-width 0.4s ease, opacity 0.4s ease;
        }
        .walkthrough-canvas .react-flow__attribution {
          display: none !important;
        }
      `}</style>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.3, maxZoom: 1.15 }}
        minZoom={0.4}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag
        zoomOnScroll
        className="walkthrough-canvas bg-transparent"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.2}
          className="opacity-50"
        />
      </ReactFlow>
    </>
  );
}

export function WalkthroughCanvas() {
  return (
    <div className="absolute inset-0">
      <ReactFlowProvider>
        <CanvasInner />
      </ReactFlowProvider>
    </div>
  );
}
