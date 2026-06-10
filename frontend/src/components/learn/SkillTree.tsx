import { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  Handle,
  Position,
  MiniMap,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { cn } from '@/lib/utils';
import { CheckCircle2, Lock, Zap, Star } from 'lucide-react';
import type { LearningTopic } from '@/types';

// ─── Node Types ───────────────────────────────────────────────────────────────

type TopicStatus = 'locked' | 'available' | 'in-progress' | 'completed' | 'mastered';

interface TopicNodeData extends Record<string, unknown> {
  label: string;
  status: TopicStatus;
  xp?: number;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  isCurrent?: boolean;
}

type TopicFlowNode = Node<TopicNodeData, 'topicNode'>;

function TopicNode({ data }: { data: TopicNodeData }) {
  const statusColors: Record<TopicStatus, string> = {
    locked: 'bg-muted/50 border-border/30 text-muted-foreground/50',
    available: 'bg-blue-500/10 border-blue-500/40 text-blue-700 dark:text-blue-400 hover:border-blue-500/70',
    'in-progress': 'bg-amber-500/10 border-amber-500/50 text-amber-700 dark:text-amber-400',
    completed: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400',
    mastered: 'bg-yellow-500/10 border-yellow-500/50 text-yellow-700 dark:text-yellow-400',
  };

  const getStatusIcon = () => {
    if (data.status === 'locked') return <Lock className="h-3 w-3 opacity-40" />;
    if (data.status === 'mastered') return <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />;
    if (data.status === 'completed') return <CheckCircle2 className="h-3 w-3 text-emerald-500" />;
    if (data.status === 'in-progress') return <Zap className="h-3 w-3 text-amber-500 animate-pulse" />;
    return null;
  };

  return (
    <div className="relative">
      <Handle type="target" position={Position.Top} className="!border-border/30 !bg-muted-foreground/30 !w-2 !h-2" />
      <div
        className={cn(
          'px-3 py-2 rounded-xl border text-xs font-medium min-w-[100px] max-w-[140px] text-center transition-all duration-200',
          statusColors[data.status],
          data.isCurrent && 'ring-2 ring-primary ring-offset-1 ring-offset-background',
          data.status !== 'locked' && 'cursor-pointer',
        )}
      >
        <div className="flex items-center justify-center gap-1.5 mb-0.5">
          {getStatusIcon()}
          <span className="leading-tight line-clamp-2">{data.label}</span>
        </div>
        {data.xp !== undefined && data.xp > 0 && (
          <div className="text-[9px] opacity-60 mt-0.5 flex items-center justify-center gap-0.5">
            <Zap className="h-2 w-2" />
            {data.xp} XP
          </div>
        )}
        {data.isCurrent && (
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!border-border/30 !bg-muted-foreground/30 !w-2 !h-2" />
    </div>
  );
}

const nodeTypes: NodeTypes = { topicNode: TopicNode as NodeTypes[string] };

// ─── Layout Builder ───────────────────────────────────────────────────────────

function buildGraphLayout(topics: LearningTopic[], currentSlug?: string, completedSlugs: string[] = [], masteredSlugs: string[] = []) {
  const levels = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
  const byLevel: Record<string, LearningTopic[]> = {
    BEGINNER: topics.filter((t) => t.level === 'BEGINNER').sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    INTERMEDIATE: topics.filter((t) => t.level === 'INTERMEDIATE').sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    ADVANCED: topics.filter((t) => t.level === 'ADVANCED').sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  };

  const xSpacing = 170;
  const ySpacing = 120;

  const nodes: TopicFlowNode[] = [];
  const edges: Edge[] = [];

  const completedSet = new Set(completedSlugs);
  const masteredSet = new Set(masteredSlugs);
  const beginnerComplete = byLevel.BEGINNER.length > 0 && byLevel.BEGINNER.every((t) => completedSet.has(t.slug));
  const intermediateComplete = byLevel.INTERMEDIATE.length > 0 && byLevel.INTERMEDIATE.every((t) => completedSet.has(t.slug));

  // Use the real prerequisite graph for edges when the category provides one
  // (e.g. System Design). Otherwise fall back to a sequential level chain.
  const present = new Set(topics.map((t) => t.slug));
  const hasPrereqs = topics.some((t) => (t.prerequisites?.length ?? 0) > 0);

  levels.forEach((level, levelIdx) => {
    const levelTopics = byLevel[level];
    const totalWidth = (levelTopics.length - 1) * xSpacing;
    const startX = -totalWidth / 2;

    levelTopics.forEach((topic, topicIdx) => {
      const isCompleted = completedSet.has(topic.slug);
      const isMastered = masteredSet.has(topic.slug);
      const isCurrent = topic.slug === currentSlug;

      let status: TopicStatus = 'locked';
      if (isMastered) status = 'mastered';
      else if (isCompleted || topic.status === 'completed') status = 'completed';
      else if (isCurrent || topic.inProgress) status = 'in-progress';
      else if (topic.status === 'available') status = 'available';
      else if (topic.status === 'locked') status = 'locked';
      // Fallback for callers that don't supply a backend status: derive from level.
      else if (
        level === 'BEGINNER' ||
        (level === 'INTERMEDIATE' && beginnerComplete) ||
        (level === 'ADVANCED' && intermediateComplete)
      ) status = 'available';

      nodes.push({
        id: topic.slug,
        type: 'topicNode',
        position: { x: startX + topicIdx * xSpacing, y: levelIdx * ySpacing },
        data: {
          label: topic.title,
          status,
          level,
          isCurrent,
          xp: 0,
        },
        draggable: false,
      });

      if (hasPrereqs) return; // edges built from the prerequisite graph below

      // Fallback layout (no prerequisite data): connect to next topic in level
      if (topicIdx < levelTopics.length - 1) {
        edges.push({
          id: `${topic.slug}->${levelTopics[topicIdx + 1].slug}`,
          source: topic.slug,
          target: levelTopics[topicIdx + 1].slug,
          type: 'smoothstep',
          style: { stroke: 'hsl(var(--border))', strokeWidth: 1, strokeDasharray: isCompleted ? '0' : '4 3' },
          animated: isCurrent,
        });
      }

      // Connect last of each level to first of next level
      if (topicIdx === levelTopics.length - 1 && levelIdx < levels.length - 1) {
        const nextLevel = levels[levelIdx + 1];
        const nextFirst = byLevel[nextLevel][0];
        if (nextFirst) {
          edges.push({
            id: `${topic.slug}->${nextFirst.slug}-bridge`,
            source: topic.slug,
            target: nextFirst.slug,
            type: 'smoothstep',
            style: { stroke: 'hsl(var(--primary) / 0.3)', strokeWidth: 1.5, strokeDasharray: beginnerComplete && level === 'BEGINNER' ? '0' : '4 3' },
          });
        }
      }
    });
  });

  // Real prerequisite edges: prereq → topic, solid once the prerequisite is done.
  if (hasPrereqs) {
    topics.forEach((topic) => {
      (topic.prerequisites ?? []).forEach((pr) => {
        if (!present.has(pr)) return;
        const prereqDone = completedSet.has(pr) || masteredSet.has(pr);
        edges.push({
          id: `${pr}->${topic.slug}`,
          source: pr,
          target: topic.slug,
          type: 'smoothstep',
          style: {
            stroke: prereqDone ? 'hsl(var(--primary) / 0.5)' : 'hsl(var(--border))',
            strokeWidth: prereqDone ? 1.5 : 1,
            strokeDasharray: prereqDone ? '0' : '4 3',
          },
          animated: topic.slug === currentSlug,
        });
      });
    });
  }

  return { nodes, edges };
}

// ─── SkillTree Component ──────────────────────────────────────────────────────

interface SkillTreeProps {
  topics: LearningTopic[];
  currentSlug?: string;
  completedSlugs?: string[];
  masteredSlugs?: string[];
  onTopicClick?: (slug: string) => void;
  categoryName?: string;
}

export function SkillTree({
  topics,
  currentSlug,
  completedSlugs = [],
  masteredSlugs = [],
  onTopicClick,
  categoryName,
}: SkillTreeProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildGraphLayout(topics, currentSlug, completedSlugs, masteredSlugs),
    [topics, currentSlug, completedSlugs, masteredSlugs],
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onTopicClick?.(node.id);
    },
    [onTopicClick],
  );

  const completedCount = completedSlugs.length;
  const totalCount = topics.length;
  const masteredCount = masteredSlugs.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <motion.div
      className="flex flex-col flex-1 min-h-0 h-full"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="px-3 py-2 border-b bg-background shrink-0">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-semibold">{categoryName ?? 'Skill Tree'}</p>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-0.5">
              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              {completedCount}/{totalCount}
            </span>
            {masteredCount > 0 && (
              <span className="flex items-center gap-0.5">
                <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                {masteredCount}
              </span>
            )}
          </div>
        </div>
        <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
        <div className="flex items-center justify-between mt-0.5">
          {['Beginner', 'Intermediate', 'Advanced'].map((l) => (
            <span key={l} className="text-[9px] text-muted-foreground">{l}</span>
          ))}
        </div>
      </div>

      {/* Flow graph */}
      <div className="flex-1 min-h-0" style={{ minHeight: 320 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3, minZoom: 0.5, maxZoom: 1.0 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnScroll={false}
          panOnDrag
          zoomOnScroll
          zoomOnPinch
          minZoom={0.2}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="hsl(var(--muted-foreground) / 0.1)" gap={20} />
          <Controls
            showInteractive={false}
            style={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
          />
          <MiniMap
            nodeStrokeWidth={0}
            nodeColor={(node) => {
              const status = (node.data as TopicNodeData).status;
              if (status === 'mastered') return '#eab308';
              if (status === 'completed') return '#10b981';
              if (status === 'in-progress') return '#f59e0b';
              if (status === 'available') return '#3b82f6';
              return '#9ca3af';
            }}
            style={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
          />
        </ReactFlow>
      </div>

      {/* Legend */}
      <div className="px-3 py-1.5 border-t bg-background shrink-0 flex items-center gap-3 flex-wrap">
        {[
          { status: 'available', color: 'bg-blue-500', label: 'Available' },
          { status: 'in-progress', color: 'bg-amber-500', label: 'Current' },
          { status: 'completed', color: 'bg-emerald-500', label: 'Done' },
          { status: 'mastered', color: 'bg-yellow-400', label: 'Mastered' },
          { status: 'locked', color: 'bg-muted-foreground/30', label: 'Locked' },
        ].map((item) => (
          <div key={item.status} className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className={cn('w-2 h-2 rounded-full', item.color)} />
            {item.label}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
