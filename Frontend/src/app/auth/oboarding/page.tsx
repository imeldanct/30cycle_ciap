'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useUserStore } from '@/src/store/useUserStore';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, isAuthenticated, hydrateFromToken, isLoading } = useUserStore();

  useEffect(() => {
    hydrateFromToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isLoading, isAuthenticated, router]);

  const dashboardHref =
    user?.role === 'sme' ? '/sme/dashboard' : '/creator/dashboard';

  const roleLabel = user?.role === 'sme' ? 'Brand / Agency' : 'Creator';

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-orange-600/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md z-10 text-center">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <img src="/logo.png" alt="Influencite Logo" className="w-20 h-20 object-contain" />
            <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 rounded-full flex items-center justify-center border-2 border-black">
              <CheckCircle2 size={14} className="text-black" />
            </div>
          </div>
        </div>

        <h1 className="text-4xl font-bold text-white tracking-tight mb-3">
          You&apos;re in! 🎉
        </h1>
        <p className="text-zinc-400 text-base mb-2">
          Welcome to Influencite,{' '}
          <span className="text-orange-500 font-bold">
            {user?.display_name ?? user?.email ?? 'there'}
          </span>
        </p>
        <p className="text-zinc-600 text-sm mb-10">
          Signed up as a{' '}
          <span className="text-zinc-400 font-semibold">{roleLabel}</span>
        </p>

        {/* Checklist */}
        <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/60 rounded-[24px] p-6 mb-8 text-left space-y-4">
          {[
            'Account created & verified',
            'Dashboard ready',
            user?.role === 'creator' ? 'Connect yosssur social platforms' : 'Discover creators',
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${i < 2 ? 'bg-orange-500/20 border border-orange-500/40' : 'bg-zinc-800 border border-zinc-700'
                }`}>
                {i < 2 ? (
                  <CheckCircle2 size={12} className="text-orange-500" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                )}
              </div>
              <span className={`text-sm font-medium ${i < 2 ? 'text-zinc-200' : 'text-zinc-500'}`}>
                {step}
              </span>
            </div>
          ))}
        </div>

        <Link
          id="go-to-dashboard"
          href={dashboardHref}
          className="inline-flex items-center gap-2 w-full justify-center py-3.5 px-8 rounded-xl bg-orange-500 text-black font-bold text-sm hover:bg-orange-400 transition-all duration-200 shadow-[0_0_30px_rgba(249,115,22,0.3)] hover:shadow-[0_0_40px_rgba(249,115,22,0.5)]"
        >
          Go to Dashboard <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
