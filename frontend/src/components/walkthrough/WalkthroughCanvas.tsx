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
    // Distinguish "haven't started yet" from "lesson is playing but this
    // topic is purely conceptual and Claude hasn't drawn anything yet".
    // The second case is common with abstract topics (meaningful naming,
    // SOLID, code review) — we show the current narration as the focal
    // point so the canvas doesn't look broken.
    const lessonStarted = steps.length > 0;
    const currentStep = steps[currentStepIndex];
    return (
      <div className="flex h-full w-full items-center justify-center p-8">
        {lessonStarted && currentStep ? (
          <div className="flex max-w-xl flex-col items-center gap-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/5">
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-primary">
                Concept
              </span>
            </div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Listen-only · Step {currentStepIndex + 1} of {steps.length}
            </p>
            <p className="font-serif text-[15px] leading-[1.65] text-foreground/90 md:text-[16px]">
              {currentStep.narration}
            </p>
          </div>
        ) : (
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
        )}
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
