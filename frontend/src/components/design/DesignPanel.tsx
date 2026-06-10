import { useState, lazy, Suspense } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MermaidDiagram = lazy(() =>
  import('@/components/diagrams/MermaidDiagram').then((m) => ({ default: m.MermaidDiagram })),
);
import { FlowDiagram } from '@/components/diagrams/FlowDiagram';
import { ArchitectureDiagram } from '@/components/diagrams/ArchitectureDiagram';
import { DataFlowDiagram } from '@/components/diagrams/DataFlowDiagram';
import { ComponentsTable } from './ComponentsTable';
import { DatabaseDesignPanel } from './DatabaseDesignPanel';
import { ApiContractsPanel } from './ApiContractsPanel';
import { ScalingPanel } from './ScalingPanel';
import { TradeoffsPanel } from './TradeoffsPanel';
import { TechStackPanel } from './TechStackPanel';
import { ScorePanel } from './ScorePanel';
import { ReferenceArchitecturePanel } from './ReferenceArchitecturePanel';
import { VersionHistory } from './VersionHistory';
import { ExportDialog } from './ExportDialog';
import type { Design } from '@/types';
import { useExportDesign } from '@/hooks/useExportDesign';
import { Button } from '@/components/ui/button';
import {
  GitBranch,
  Database,
  Globe,
  Scale,
  ArrowLeftRight,
  Layers,
  FileText,
  Download,
  Award,
  History,
  Code2,
} from 'lucide-react';

interface DesignPanelProps {
  design: Design;
}

export function DesignPanel({ design }: DesignPanelProps) {
  const { downloadMarkdown, downloadJson } = useExportDesign();
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="px-4 py-3 border-b bg-muted/30 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-lg">Architecture Output</h2>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {design.summary?.substring(0, 150)}...
            </p>
          </div>
          <div className="flex gap-1 flex-wrap sm:flex-nowrap sm:shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExportOpen(true)}
              title="Export Infrastructure Code"
            >
              <Code2 className="h-3.5 w-3.5 mr-1" />
              IaC
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadMarkdown(design, 'architecture')}
              title="Export as Markdown"
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              MD
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadJson(design, 'architecture')}
              title="Export as JSON"
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              JSON
            </Button>
          </div>
        </div>
      </div>
      <Tabs defaultValue="diagrams" className="flex-1 flex flex-col min-h-0">
        <TabsList className="mx-4 mt-2 mb-1 justify-start flex-nowrap sm:flex-wrap h-auto gap-1 shrink-0 overflow-x-auto scrollbar-hide max-w-[calc(100%-2rem)]">
          <TabsTrigger value="diagrams" className="gap-1.5 text-xs">
            <GitBranch className="h-3.5 w-3.5" />
            Diagrams
          </TabsTrigger>
          <TabsTrigger value="components" className="gap-1.5 text-xs">
            <Layers className="h-3.5 w-3.5" />
            Components
          </TabsTrigger>
          <TabsTrigger value="database" className="gap-1.5 text-xs">
            <Database className="h-3.5 w-3.5" />
            Database
          </TabsTrigger>
          <TabsTrigger value="api" className="gap-1.5 text-xs">
            <Globe className="h-3.5 w-3.5" />
            APIs
          </TabsTrigger>
          <TabsTrigger value="scaling" className="gap-1.5 text-xs">
            <Scale className="h-3.5 w-3.5" />
            Scaling
          </TabsTrigger>
          <TabsTrigger value="tradeoffs" className="gap-1.5 text-xs">
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Tradeoffs
          </TabsTrigger>
          <TabsTrigger value="techstack" className="gap-1.5 text-xs">
            <FileText className="h-3.5 w-3.5" />
            Tech Stack
          </TabsTrigger>
          <TabsTrigger value="score" className="gap-1.5 text-xs">
            <Award className="h-3.5 w-3.5" />
            Score
          </TabsTrigger>
          <TabsTrigger value="versions" className="gap-1.5 text-xs">
            <History className="h-3.5 w-3.5" />
            Versions
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 pb-8">
          <TabsContent value="diagrams" className="mt-0 space-y-4">
            {design.components && design.components.length > 0 && (
              <ArchitectureDiagram
                components={design.components}
                title="System Architecture"
              />
            )}
            {design.components && design.components.length > 0 && (
              <FlowDiagram
                components={design.components}
                title="Interactive Architecture (drag to rearrange)"
              />
            )}
            {design.diagrams?.sequence && (
              <Suspense fallback={<div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">Loading diagram...</div>}>
                <MermaidDiagram
                  code={design.diagrams.sequence}
                  title="Sequence Diagram"
                />
              </Suspense>
            )}
            {design.components && design.components.length > 0 && (
              <DataFlowDiagram
                components={design.components}
                title="Data Flow"
              />
            )}
          </TabsContent>

          <TabsContent value="components" className="mt-0">
            <ComponentsTable components={design.components} />
          </TabsContent>

          <TabsContent value="database" className="mt-0">
            <DatabaseDesignPanel databaseDesign={design.databaseDesign} />
          </TabsContent>

          <TabsContent value="api" className="mt-0">
            <ApiContractsPanel apiContracts={design.apiContracts} />
          </TabsContent>

          <TabsContent value="scaling" className="mt-0">
            <ScalingPanel scalingNotes={design.scalingNotes} />
          </TabsContent>

          <TabsContent value="tradeoffs" className="mt-0">
            <TradeoffsPanel tradeoffs={design.tradeoffs} />
          </TabsContent>

          <TabsContent value="techstack" className="mt-0">
            <TechStackPanel techStack={design.techStack} />
          </TabsContent>

          <TabsContent value="score" className="mt-0">
            <ScorePanel sessionId={design.sessionId} />
            <ReferenceArchitecturePanel sessionId={design.sessionId} />
          </TabsContent>

          <TabsContent value="versions" className="mt-0">
            <VersionHistory sessionId={design.sessionId} />
          </TabsContent>
        </div>
      </Tabs>

      <ExportDialog
        sessionId={design.sessionId}
        open={exportOpen}
        onOpenChange={setExportOpen}
      />
    </div>
  );
}
