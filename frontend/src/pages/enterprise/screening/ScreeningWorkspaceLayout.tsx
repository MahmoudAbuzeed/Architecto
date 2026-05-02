import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Loader2, Plus, Package, UserPlus, Sheet as SheetIcon } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useScreeningWorkspace } from './useScreeningWorkspace';
import { ScreeningProvider } from './ScreeningContext';
import { ScreeningSecondaryNav } from './components/ScreeningSecondaryNav';
import { StageFunnelRail } from '@/components/screening/StageFunnelRail';
import { TriageRail } from '@/components/screening/TriageRail';
import { BlueprintSwitcher } from '@/components/screening/BlueprintSwitcher';
import { NewBlueprintDialog } from '@/components/screening/dialogs/NewBlueprintDialog';
import { NewCandidateDialog } from '@/components/screening/dialogs/NewCandidateDialog';
import { NewBatchDialog } from '@/components/screening/dialogs/NewBatchDialog';
import { useTriageStore } from '@/store/screening-triage.store';
import '@/styles/screening-atelier.css';

export default function ScreeningWorkspaceLayout() {
  const ctx = useScreeningWorkspace();
  const location = useLocation();
  const isTriageRoute = location.pathname === '/enterprise/screening' || location.pathname === '/enterprise/screening/';
  const triageRailCollapsed = useTriageStore((s) => s.triageRailCollapsed);

  const [showBlueprintDlg, setShowBlueprintDlg] = useState(false);
  const [showCandidateDlg, setShowCandidateDlg] = useState(false);
  const [showBatchDlg, setShowBatchDlg] = useState(false);
  const [funnelSheetOpen, setFunnelSheetOpen] = useState(false);

  if (ctx.loading) {
    return (
      <div className="screening-revamp min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!ctx.teamId) {
    return (
      <div className="screening-revamp container mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-2">No team yet</h1>
        <p className="text-sm text-muted-foreground">
          Create a team to begin screening candidates.
        </p>
      </div>
    );
  }

  // Stage counts based on currently loaded candidates page
  const stageCounts = ctx.candidates.reduce<Record<string, number>>((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <ScreeningProvider value={ctx}>
      <div className="screening-revamp relative min-h-[calc(100vh-4rem)]">
        <div className="container mx-auto px-4 lg:px-8 py-8">
          {/* Header */}
          <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                AI Candidate Screening
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Automated pipeline: CV filtering, AI interviews, and scoring.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowBlueprintDlg(true)}
                className="atelier-btn-ghost px-3 py-1.5 rounded-md text-sm inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" /> Blueprint
              </button>
              <button
                onClick={() => setShowBatchDlg(true)}
                disabled={ctx.blueprints.length === 0}
                className="atelier-btn-ghost px-3 py-1.5 rounded-md text-sm inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Package className="h-3.5 w-3.5" /> Batch
              </button>
              <button
                onClick={() => setShowCandidateDlg(true)}
                disabled={ctx.blueprints.length === 0}
                className="atelier-btn-ochre px-3 py-1.5 rounded-md text-sm inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <UserPlus className="h-3.5 w-3.5" /> Candidate
              </button>
            </div>
          </header>

          {/* Secondary nav */}
          <div className="mb-6 pb-3 border-b border-border">
            <ScreeningSecondaryNav />
          </div>

          {/* Three-rail layout */}
          <div
            className="grid gap-6 lg:gap-10"
            style={{
              gridTemplateColumns: isTriageRoute
                ? `minmax(220px, 240px) 1fr ${triageRailCollapsed ? 'auto' : '280px'}`
                : '1fr',
            }}
          >
            {/* LEFT: funnel rail (only on triage) — mobile: in a Sheet */}
            {isTriageRoute && (
              <>
                <aside className="hidden lg:block sticky top-20 h-fit space-y-5">
                  <BlueprintSwitcher
                    blueprints={ctx.blueprints}
                    onCreateNew={() => setShowBlueprintDlg(true)}
                  />
                  <StageFunnelRail counts={stageCounts} total={ctx.totalCandidates} />
                </aside>

                {/* mobile sheet trigger */}
                <div className="lg:hidden mb-4">
                  <Sheet open={funnelSheetOpen} onOpenChange={setFunnelSheetOpen}>
                    <SheetTrigger asChild>
                      <button className="atelier-btn-ghost px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5">
                        <SheetIcon className="h-3.5 w-3.5" />
                        Funnel & filters
                      </button>
                    </SheetTrigger>
                    <SheetContent side="left" className="screening-revamp w-80">
                      <div className="space-y-5 pt-6">
                        <BlueprintSwitcher
                          blueprints={ctx.blueprints}
                          onCreateNew={() => { setShowBlueprintDlg(true); setFunnelSheetOpen(false); }}
                        />
                        <StageFunnelRail counts={stageCounts} total={ctx.totalCandidates} />
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </>
            )}

            {/* MAIN canvas */}
            <main className="min-w-0">
              <Outlet />
            </main>

            {/* RIGHT: triage rail */}
            {isTriageRoute && (
              <div className="hidden lg:block">
                <TriageRail candidates={ctx.candidates} />
              </div>
            )}
          </div>
        </div>

        {/* Dialogs */}
        <NewBlueprintDialog
          open={showBlueprintDlg}
          onOpenChange={setShowBlueprintDlg}
          teamId={ctx.teamId}
          tracks={ctx.tracks}
          onCreated={(bp) => ctx.setBlueprints((prev) => [bp, ...prev])}
        />
        <NewCandidateDialog
          open={showCandidateDlg}
          onOpenChange={setShowCandidateDlg}
          teamId={ctx.teamId}
          blueprints={ctx.blueprints}
          onCreated={(cand) => ctx.setCandidates((prev) => [cand, ...prev])}
        />
        <NewBatchDialog
          open={showBatchDlg}
          onOpenChange={setShowBatchDlg}
          teamId={ctx.teamId}
          blueprints={ctx.blueprints}
          onCreated={(batch) => ctx.setBatches((prev) => [batch, ...prev])}
        />
      </div>
    </ScreeningProvider>
  );
}
