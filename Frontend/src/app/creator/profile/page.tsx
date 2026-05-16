'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck, Users, Sparkles } from 'lucide-react';
import AuthGuard from '@/src/components/AuthGuard';
import { authApi } from '@/src/lib/apiEndpoints';
import { useUserStore } from '@/src/store/useUserStore';
import DashboardLayout from '@/src/components/layout/Navbar';
import { creatorNav } from '@/src/config/data';

export default function CreatorProfilePage() {
  const { user, hydrateFromToken } = useUserStore();
  const [profile, setProfile] = useState(user);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hydrateFromToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setStatus('Profile updated.');
  }

  if (!profile) return null;

  return (
    <AuthGuard role="creator">
      <DashboardLayout navConfig={creatorNav}>
        <div className="space-y-8">
          <section className="rounded-4xl border border-zinc-800/80 bg-zinc-950 p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-zinc-500">Creator profile</p>
                <h1 className="mt-3 text-3xl font-bold text-white">Your creator profile</h1>
                <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                  Manage the information workshops and brands use to discover your content. Keep your display name, bio, category and socials up to date.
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

            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-[1.3fr_0.8fr]">
              <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-3xl bg-orange-500/10 flex items-center justify-center text-orange-400">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Connected platforms</p>
                    <p className="mt-2 text-xl font-semibold text-white">{profile.connected_platforms?.length ?? 0}</p>
                  </div>
                </div>
                <p className="mt-5 text-sm text-zinc-400">
                  Keep your platform connections live so analytics, ingestion, and creator score remain accurate.
                </p>
              </div>

              <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-6">
                <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Discovery visibility</p>
                <p className="mt-3 text-lg font-semibold text-white">
                  {profile.is_public ? 'Public' : 'Private'}
                </p>
                <p className="mt-3 text-sm text-zinc-400">
                  Update visibility in settings to control whether agencies can discover your creator profile.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-6">
                <h2 className="text-lg font-semibold text-white">Profile details</h2>
                <dl className="mt-5 grid gap-4 text-sm text-zinc-400">
                  <div>
                    <dt className="text-zinc-500">Display name</dt>
                    <dd className="mt-1 text-white">{profile.display_name ?? 'Not set'}</dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500">Category</dt>
                    <dd className="mt-1 text-white">{profile.category ?? 'Not set'}</dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500">Location</dt>
                    <dd className="mt-1 text-white">{profile.location ?? 'Not set'}</dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500">Bio</dt>
                    <dd className="mt-1 text-white">{profile.bio ?? 'Not set'}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-6">
                <h2 className="text-lg font-semibold text-white">Quick actions</h2>
                <div className="mt-5 space-y-4">
                  <a href="/settings" className="block rounded-3xl border border-zinc-800/70 bg-zinc-950 px-4 py-4 text-sm text-white transition hover:border-orange-500 hover:text-orange-300">
                    Edit profile details
                  </a>
                  <a href="/creator/social" className="block rounded-3xl border border-zinc-800/70 bg-zinc-950 px-4 py-4 text-sm text-white transition hover:border-orange-500 hover:text-orange-300">
                    Manage social connections
                  </a>
                  <a href="/creator/dashboard" className="block rounded-3xl border border-zinc-800/70 bg-zinc-950 px-4 py-4 text-sm text-white transition hover:border-orange-500 hover:text-orange-300">
                    Return to dashboard
                  </a>
                </div>
              </div>
            </div>

            {status || error ? (
              <div className="mt-6 rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-4 text-sm text-white">
                <p className={error ? 'text-red-300' : 'text-green-300'}>{error ?? status}</p>
              </div>
            ) : null}
          </section>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
