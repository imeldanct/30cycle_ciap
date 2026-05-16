'use client';

import { useEffect, useState } from 'react';
import { Briefcase, Users, Sparkles, ArrowRight } from 'lucide-react';
import AuthGuard from '@/src/components/AuthGuard';
import { authApi } from '@/src/lib/apiEndpoints';
import { useUserStore } from '@/src/store/useUserStore';
import DashboardLayout from '@/src/components/layout/Navbar';
import { smeNav } from '@/src/config/data';

export default function SmeProfilePage() {
  const { user, hydrateFromToken } = useUserStore();
  const [profile, setProfile] = useState(user);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hydrateFromToken();
  }, []);

  useEffect(() => {
    if (!user) return;
    setProfile(user);
  }, [user]);

  async function refreshProfile() {
    setError(null);
    setStatus(null);

    const res = await authApi.me();
    if (!res.success) {
      setError(res.message ?? 'Unable to refresh profile.');
      return;
    }
    setProfile(res.data);
    setStatus('Profile refreshed.');
  }

  if (!profile) return null;

  return (
    <AuthGuard role="sme">
      <DashboardLayout navConfig={smeNav}>
        <div className="space-y-8">
          <section className="rounded-4xl border border-zinc-800/80 bg-zinc-950 p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-zinc-500">Brand profile</p>
                <h1 className="mt-3 text-3xl font-bold text-white">Agency / SME profile</h1>
                <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                  View your SME profile and branding information. This is where your agency can manage campaigns, discover creators, and track ROI.
                </p>
              </div>
              <button
                type="button"
                onClick={refreshProfile}
                className="inline-flex items-center gap-2 rounded-3xl bg-orange-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-orange-400"
              >
                Refresh profile <ArrowRight size={16} />
              </button>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-3xl bg-orange-500/10 flex items-center justify-center text-orange-400">
                    <Briefcase size={24} />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Agency</p>
                    <p className="mt-2 text-xl font-semibold text-white">{profile.display_name ?? profile.email}</p>
                  </div>
                </div>
                <p className="mt-5 text-sm text-zinc-400">
                  {profile.bio ?? 'Complete your bio to appear stronger to creators when comparing campaign fits.'}
                </p>
              </div>

              <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-6">
                <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Account details</p>
                <dl className="mt-5 grid gap-4 text-sm text-zinc-400">
                  <div>
                    <dt className="text-zinc-500">Email</dt>
                    <dd className="mt-1 text-white">{profile.email}</dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500">Category</dt>
                    <dd className="mt-1 text-white">{profile.category ?? 'Not set'}</dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500">Location</dt>
                    <dd className="mt-1 text-white">{profile.location ?? 'Not set'}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <a href="/sme/dashboard" className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 px-6 py-6 text-sm text-white transition hover:border-orange-500 hover:text-orange-300">
                <div className="flex items-center gap-3">
                  <Sparkles size={20} />
                  <span>Open discovery engine</span>
                </div>
                <p className="mt-3 text-xs text-zinc-400">Browse creators, compare audiences, and start campaign planning.</p>
              </a>
              <a href="/settings" className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 px-6 py-6 text-sm text-white transition hover:border-orange-500 hover:text-orange-300">
                <div className="flex items-center gap-3">
                  <Users size={20} />
                  <span>Edit account settings</span>
                </div>
                <p className="mt-3 text-xs text-zinc-400">Update your branding, location, and password from one place.</p>
              </a>
            </div>

            {status || error ? (
              <div className={`mt-6 rounded-3xl border p-4 text-sm ${error ? 'border-red-500/40 bg-red-500/10 text-red-200' : 'border-green-500/30 bg-green-500/10 text-green-200'}`}>
                {error ?? status}
              </div>
            ) : null}
          </section>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
