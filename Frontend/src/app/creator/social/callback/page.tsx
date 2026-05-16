'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import AuthGuard from '@/src/components/AuthGuard';
import DashboardLayout from '@/src/components/layout/Navbar';
import { creatorNav } from '@/src/config/data';

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const status = searchParams.get('status');
    const platform = searchParams.get('platform');
    const message = searchParams.get('message');

    if (status === 'success') {
      toast.success(message || `Successfully connected ${platform}!`);
    } else if (status === 'error') {
      toast.error(message || `Failed to connect ${platform}. Please try again.`);
    }

    // Small delay to let the user see the "Connecting..." state briefly
    const timeout = setTimeout(() => {
      router.push('/creator/social');
    }, 1500);

    return () => clearTimeout(timeout);
  }, [searchParams, router]);

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center space-y-6 text-center">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-16 w-16 animate-ping rounded-full bg-orange-500/20" />
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-white">Finalizing connection...</h2>
        <p className="mt-2 text-zinc-400">Please wait while we sync your social profile.</p>
      </div>
    </div>
  );
}

export default function SocialCallbackPage() {
  return (
    <AuthGuard role="creator">
      <DashboardLayout navConfig={creatorNav}>
        <section className="rounded-4xl border border-zinc-800/80 bg-zinc-950 p-8">
          <Suspense fallback={
            <div className="flex min-h-[400px] items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
            </div>
          }>
            <CallbackHandler />
          </Suspense>
        </section>
      </DashboardLayout>
    </AuthGuard>
  );
}
