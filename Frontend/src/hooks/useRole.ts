import { useUserStore } from '@/src/store/useUserStore';
import type { UserRole } from '@/src/features/auth/auth.types';

/** Returns the current user's role, or null if not authenticated. */
export function useRole(): UserRole | null {
  const user = useUserStore((s) => s.user);
  return user?.role ?? null;
}