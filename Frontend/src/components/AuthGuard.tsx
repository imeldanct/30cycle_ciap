'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/src/store/useUserStore';
import type { UserRole } from '@/src/features/auth/auth.types';

interface Props {
  children: React.ReactNode;
  /** If provided, user must have this role — otherwise redirected */
  role?: UserRole;
}

/**
 * Wraps protected pages. On mount it hydrates the store from the stored token.
 * Redirects to /auth/login if unauthenticated, or back to the landing if wrong role.
 */
export default function AuthGuard({ children, role }: Props) {
  const router = useRouter();
  const { isAuthenticated, isLoading, user, hydrateFromToken } = useUserStore();

  useEffect(() => {
    hydrateFromToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace('/auth/login');
      return;
    }

    if (role && user?.role !== role) {
      // Wrong role — send to their own dashboard
      if (user?.role === 'creator') router.replace('/creator/dashboard');
      else if (user?.role === 'sme') router.replace('/sme/dashboard');
      else if (user?.role === 'admin') router.replace('/admin');
      else router.replace('/');
    }
  }, [isLoading, isAuthenticated, user, role, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
          <p className="text-zinc-500 text-xs uppercase font-bold tracking-widest">
            Verifying session…
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;
  if (role && user?.role !== role) return null;

  return <>{children}</>;
}
