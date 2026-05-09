import { useSearchParams } from 'react-router-dom';
import { periodToDates } from '@/lib/admin-theme';
import type { AdminPeriod } from '@/lib/admin-theme';

const VALID_PERIODS: AdminPeriod[] = ['7d', '30d', '90d', 'all'];

export function useAdminPeriod(defaultPeriod: AdminPeriod = '30d') {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get('period') as AdminPeriod | null;
  const period: AdminPeriod = raw && VALID_PERIODS.includes(raw) ? raw : defaultPeriod;

  const setPeriod = (next: AdminPeriod) => {
    const params = new URLSearchParams(searchParams);
    if (next === defaultPeriod) params.delete('period');
    else params.set('period', next);
    setSearchParams(params, { replace: true });
  };

  return {
    period,
    setPeriod,
    ...periodToDates(period),
  };
}
