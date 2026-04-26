import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function useIsNewUser(): boolean {
  const createdAt = useAuthStore((s) => s.user?.createdAt);
  const [now] = useState(() => Date.now());
  if (!createdAt) return false;
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return now - created <= SEVEN_DAYS_MS;
}
