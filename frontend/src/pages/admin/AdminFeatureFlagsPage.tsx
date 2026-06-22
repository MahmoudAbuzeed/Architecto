import { useState, useEffect } from 'react';
import { adminService } from '@/services/admin.service';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { Loader2, ToggleLeft, ToggleRight } from 'lucide-react';

interface FeatureFlag {
  id: string;
  key: string;
  label: string;
  description: string | null;
  enabled: boolean;
  category: string;
}

export function AdminFeatureFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const { fetchFlags } = useFeatureFlagStore();

  useEffect(() => {
    adminService.getFeatureFlags().then((data: FeatureFlag[]) => {
      setFlags(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleToggle = async (key: string, currentEnabled: boolean) => {
    setUpdating(key);
    try {
      await adminService.updateFeatureFlag(key, !currentEnabled);
      setFlags((prev) => prev.map((f) => f.key === key ? { ...f, enabled: !currentEnabled } : f));
      // Refresh the global store so nav items update immediately
      fetchFlags();
    } catch {
      // revert on error
    } finally {
      setUpdating(null);
    }
  };

  const grouped = flags.reduce<Record<string, FeatureFlag[]>>((acc, flag) => {
    const cat = flag.category || 'general';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(flag);
    return acc;
  }, {});

  const categoryLabels: Record<string, string> = {
    modules: 'Modules',
    features: 'Features',
    payments: 'Payments',
    general: 'General',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Feature Flags</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Enable or disable features globally for all users.
        </p>
      </div>

      {Object.entries(grouped).map(([category, categoryFlags]) => (
        <div key={category} className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            {categoryLabels[category] || category}
          </h2>
          <div className="rounded-lg border divide-y">
            {categoryFlags.map((flag) => (
              <div
                key={flag.key}
                className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{flag.label}</span>
                    <span className="text-xs text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded">
                      {flag.key}
                    </span>
                  </div>
                  {flag.description && (
                    <p className="text-xs text-muted-foreground mt-0.5">{flag.description}</p>
                  )}
                </div>
                <button
                  onClick={() => handleToggle(flag.key, flag.enabled)}
                  disabled={updating === flag.key}
                  className="shrink-0 ml-4"
                >
                  {updating === flag.key ? (
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  ) : flag.enabled ? (
                    <ToggleRight className="h-8 w-8 text-green-500" />
                  ) : (
                    <ToggleLeft className="h-8 w-8 text-muted-foreground" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
