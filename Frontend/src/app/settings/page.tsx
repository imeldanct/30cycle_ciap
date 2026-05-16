'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Lock, User, Globe, CheckCircle2 } from 'lucide-react';
import AuthGuard from '@/src/components/AuthGuard';
import ConfirmLogoutDialog from '@/src/components/ConfirmLogoutDialog';
import ConfirmDeleteAccountDialog from '@/src/components/ConfirmDeleteAccountDialog';
import { useUserStore } from '@/src/store/useUserStore';
import { authApi, profileApi } from '@/src/lib/apiEndpoints';

export default function SettingsPage() {
  const { user, hydrateFromToken, clearUser, setUser } = useUserStore();
  const [display_name, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    hydrateFromToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.display_name ?? '');
    setBio(user.bio ?? '');
    setCategory(user.category ?? '');
    setLocation(user.location ?? '');
    setIsPublic(user.is_public ?? false);

    if (user.role === 'creator') {
      profileApi.shareLink().then((res) => {
        if (res.success) {
          const payload = res.data as any;
          const link = typeof payload === 'string' ? payload : payload?.shareLink ?? payload?.url;
          if (typeof link === 'string') setShareLink(link);
        }
      });
    }
  }, [user]);

  async function handleSaveProfile() {
    setError(null);
    setStatus(null);
    setSaving(true);

    try {
      const res = await authApi.updateProfile({ display_name, bio, category, location });
      if (!res.success) {
        setError(res.message ?? 'Failed to update profile.');
        return;
      }
      // Update the user state with the new profile data
      if (user) {
        setUser({
          ...user,
          display_name,
          bio,
          category,
          location,
        });
      }
      setStatus('Profile saved successfully.');
    } catch {
      setError('Unable to save profile right now, Try again later.');
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    setError(null);
    setStatus(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please fill in all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      if (!res.success) {
        setError(res.message ?? 'Unable to change password.');
        return;
      }
      setStatus('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setError('Network error while changing password.');
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleVisibilityChange() {
    if (!user || user.role !== 'creator') return;
    setError(null);
    setStatus(null);

    const res = await profileApi.setVisibility(!isPublic);
    if (!res.success) {
      setError(res.message ?? 'Unable to update profile visibility.');
      return;
    }
    setIsPublic(!isPublic);
    setStatus(`Discovery profile is now ${!isPublic ? 'public' : 'private'}.`);
  }

  async function handleLogout() {
    try {
      await authApi.logout();
    } catch {
      // best effort
    }
    clearUser();
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }
  
  async function handleDeleteAccount(password: string) {
    const res = await authApi.deleteAccount(password);
    if (!res.success) {
      throw new Error(res.message || 'Deletion failed');
    }
    clearUser();
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }

  if (!user) {
    return null;
  }

  return (
    <AuthGuard>
      <div className="space-y-8">
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-4xl border border-zinc-800/80 bg-zinc-950 p-8">
            <div className="flex items-center justify-between gap-4 mb-8">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-zinc-500">Settings</p>
                <h1 className="mt-3 text-3xl font-bold text-white">Account preferences</h1>
              </div>
              <div className="rounded-3xl bg-orange-500/10 px-4 py-3 text-sm font-semibold text-orange-300">
                {user.role.toUpperCase()}
              </div>
            </div>

            <div className="grid gap-5">
              <div className="grid gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.35em] text-zinc-500">Display name</label>
                <input
                  value={display_name}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.35em] text-zinc-500">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div className="grid gap-2 lg:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.35em] text-zinc-500">Category</label>
                  <input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.35em] text-zinc-500">Location</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-3xl bg-orange-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:opacity-60"
                >
                  Save profile
                  <ArrowRight size={16} />
                </button>
                {user.role === 'creator' && (
                  <button
                    type="button"
                    onClick={handleVisibilityChange}
                    className="inline-flex items-center justify-center gap-2 rounded-3xl border border-zinc-800 bg-zinc-900/80 px-5 py-3 text-sm font-semibold text-white transition hover:border-orange-500 hover:text-orange-300"
                  >
                    <Globe size={16} />
                    {isPublic ? 'Make discovery profile private' : 'Publish discovery profile'}
                  </button>
                )}
              </div>
            </div>

            {(status || error) && (
              <div className="mt-6 rounded-3xl border px-4 py-4 text-sm">
                <p className={error ? 'text-red-300' : 'text-green-300'}>{error ?? status}</p>
              </div>
            )}
          </section>

          <section className="rounded-4xl border border-zinc-800/80 bg-zinc-950 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="rounded-3xl bg-zinc-900/70 p-3">
                <Lock size={20} className="text-orange-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Security</h2>
                <p className="text-sm text-zinc-500">Keep your account safe with a strong password.</p>
              </div>
            </div>

            <div className="grid gap-4">
              <label className="block text-xs uppercase tracking-[0.35em] text-zinc-500">Current password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
              />
              <label className="block text-xs uppercase tracking-[0.35em] text-zinc-500">New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
              />
              <label className="block text-xs uppercase tracking-[0.35em] text-zinc-500">Confirm new password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={passwordSaving}
                className="inline-flex items-center justify-center gap-2 rounded-3xl bg-orange-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:opacity-60"
              >
                Change password
              </button>
            </div>
          </section>
        </div>

        <section className="rounded-4xl border border-zinc-800/80 bg-zinc-950 p-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-zinc-500">Account</p>
              <h2 className="text-2xl font-bold text-white">Your session & preferences</h2>
            </div>
            <ConfirmLogoutDialog onConfirm={handleLogout}>
              <button className="inline-flex items-center justify-center gap-2 rounded-3xl border border-zinc-800 bg-zinc-900/90 px-5 py-3 text-sm font-semibold text-white hover:border-orange-500 hover:text-orange-300 transition">
                Log out
              </button>
            </ConfirmLogoutDialog>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Email</p>
              <p className="mt-3 text-sm text-white">{user.email}</p>
            </div>
            <div className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Role</p>
              <p className="mt-3 text-sm text-white capitalize">{user.role}</p>
            </div>
          </div>

          {user.role === 'creator' && shareLink && (
            <div className="mt-6 rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Discovery profile</p>
                  <p className="mt-2 text-sm text-white break-all">{shareLink}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(shareLink)}
                  className="rounded-3xl bg-orange-500 px-4 py-3 text-sm font-semibold text-black hover:bg-orange-400 transition"
                >
                  Copy link
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-4xl border border-red-500/20 bg-red-500/5 p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Danger Zone</h2>
              <p className="mt-2 text-sm text-zinc-400">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
            </div>
            <ConfirmDeleteAccountDialog onConfirm={handleDeleteAccount} />
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
