import { useState, useEffect } from 'react';
import { adminService } from '@/services/admin.service';
import { Loader2, ToggleLeft, ToggleRight } from 'lucide-react';

interface PlanRef {
  slug: string;
  name: string;
}

interface Capability {
  key: string;
  label: string;
  description: string;
  category: string;
  featureFlagKey: string | null;
  globallyEnabled: boolean;
}

interface MatrixData {
  plans: PlanRef[];
  capabilities: Capability[];
  matrix: Record<string, Record<string, boolean>>;
}

const categoryLabels: Record<string, string> = {
  learn: 'Learn',
  design: 'Design',
  team: 'Team',
  enterprise: 'Enterprise',
  features: 'Features',
  general: 'General',
};

export function AdminPlanFeaturesPage() {
  const [data, setData] = useState<MatrixData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const load = () => {
    adminService
      .getPlanCapabilities()
      .then((d: MatrixData) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(load, []);

  const handleToggle = async (
    planSlug: string,
    capabilityKey: string,
    current: boolean,
  ) => {
    const cellId = `${planSlug}:${capabilityKey}`;
    setUpdating(cellId);
    try {
      await adminService.updatePlanCapability(
        planSlug,
        capabilityKey,
        !current,
      );
      setData((prev) =>
        prev
          ? {
              ...prev,
              matrix: {
                ...prev.matrix,
                [planSlug]: {
                  ...prev.matrix[planSlug],
                  [capabilityKey]: !current,
                },
              },
            }
          : prev,
      );
    } catch {
      // leave state unchanged on error
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) {
    return (
      <p className="text-sm text-muted-foreground py-20 text-center">
        Failed to load plan capabilities.
      </p>
    );
  }

  const grouped = data.capabilities.reduce<Record<string, Capability[]>>(
    (acc, cap) => {
      const cat = cap.category || 'general';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(cap);
      return acc;
    },
    {},
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Plan Features</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Assign which capabilities each plan includes. A capability is granted
          to a user only when it's assigned to their plan{' '}
          <span className="font-medium">and</span> its global feature flag (when
          it has one) is enabled.
        </p>
      </div>

      {Object.entries(grouped).map(([category, caps]) => (
        <div key={category} className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            {categoryLabels[category] || category}
          </h2>
          <div className="rounded-lg border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-3 font-normal min-w-[260px]">
                    Capability
                  </th>
                  {data.plans.map((p) => (
                    <th
                      key={p.slug}
                      className="text-center p-3 font-medium whitespace-nowrap"
                    >
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {caps.map((cap) => {
                  const globallyOff =
                    !!cap.featureFlagKey && !cap.globallyEnabled;
                  return (
                    <tr
                      key={cap.key}
                      className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="p-3 align-top">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{cap.label}</span>
                          <span className="text-xs text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded">
                            {cap.key}
                          </span>
                          {globallyOff && (
                            <span className="text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                              globally disabled
                            </span>
                          )}
                        </div>
                        {cap.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {cap.description}
                            {cap.featureFlagKey && (
                              <>
                                {' '}
                                <span className="font-mono">
                                  (flag: {cap.featureFlagKey})
                                </span>
                              </>
                            )}
                          </p>
                        )}
                      </td>
                      {data.plans.map((p) => {
                        const enabled = data.matrix[p.slug]?.[cap.key] ?? false;
                        const cellId = `${p.slug}:${cap.key}`;
                        return (
                          <td key={p.slug} className="p-3 text-center">
                            <button
                              onClick={() =>
                                handleToggle(p.slug, cap.key, enabled)
                              }
                              disabled={updating === cellId}
                              className="inline-flex"
                              title={
                                globallyOff && enabled
                                  ? 'Assigned, but blocked by the global feature flag'
                                  : undefined
                              }
                            >
                              {updating === cellId ? (
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                              ) : enabled ? (
                                <ToggleRight
                                  className={
                                    globallyOff
                                      ? 'h-8 w-8 text-amber-500'
                                      : 'h-8 w-8 text-green-500'
                                  }
                                />
                              ) : (
                                <ToggleLeft className="h-8 w-8 text-muted-foreground" />
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
