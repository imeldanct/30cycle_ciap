'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Link as LinkIcon, RefreshCcw, XCircle, CheckCircle2 } from 'lucide-react';
import AuthGuard from '@/src/components/AuthGuard';
import { oauthApi, ingestionApi } from '@/src/lib/apiEndpoints';
import type { ConnectedPlatform } from '@/src/features/auth/auth.types';
import DashboardLayout from '@/src/components/layout/Navbar';
import { creatorNav } from '@/src/config/data';
import { toast } from 'sonner';
import { cn } from '@/src/lib/utils';

const AVAILABLE_PLATFORMS = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'spotify', label: 'Spotify' },
  { id: 'twitter', label: 'Twitter' },
  { id: 'facebook', label: 'Facebook' },
];

export default function CreatorSocialPage() {
  const [platforms, setPlatforms] = useState<ConnectedPlatform[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<any>(null);
  const [syncLogs, setSyncLogs] = useState<any[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);

  const platformMap = useMemo(() => {
    return new Map(platforms.map((item) => [item.platform, item]));
  }, [platforms]);

  async function loadPlatforms() {
    setLoading(true);
    setStatus(null);
    setError(null);

    const res = await oauthApi.platforms();
    if (!res.success) {
      setError(res.message ?? 'Unable to load social connections.');
      setLoading(false);
      return;
    }
    setPlatforms(res.data as ConnectedPlatform[]);
    setLoading(false);
    loadSyncData();
  }

  async function loadSyncData() {
    try {
      const [statusRes, logsRes] = await Promise.all([
        ingestionApi.status(),
        ingestionApi.logs({ limit: 5 })
      ]);
      if (statusRes.success) setSyncStatus(statusRes.data);
      if (logsRes.success) setSyncLogs((logsRes.data as any)?.logs || []);
    } catch (err) {
      console.error('Failed to load sync data:', err);
    }
  }

  useEffect(() => {
    loadPlatforms();
  }, []);

  async function handleConnect(platform: string) {
    if (typeof window === 'undefined') return;
    setLoading(true);
    setError(null);
    setStatus(null);

    try {
      const res = await oauthApi.start(platform);
      if (!res.success) {
        setError(res.message ?? `Unable to start ${platform} connection.`);
        toast.error(res.message ?? `Unable to start ${platform} connection.`);
        setLoading(false);
        return;
      }

      const url = (res.data as { url?: string }).url;
      if (!url) {
        // If the backend returned a direct 302, fetch might have followed it
        // but we need the browser to navigate.
        setError('Unable to initialize social connection.');
        setLoading(false);
        return;
      }

      // Redirect browser to external provider
      window.location.href = url;
    } catch (err) {
      console.error('OAuth start error:', err);
      setError('A connection error occurred. Please try again.');
      setLoading(false);
    }
  }

  async function handleMockConnect(platform: string) {
    const username = prompt(`Enter mock username for ${platform}:`) || 'mock_user';
    setLoading(true);
    setError(null);

    try {
      const res = await oauthApi.mockConnect(platform, username);
      if (!res.success) {
        setError(res.message ?? 'Mock connection failed.');
        toast.error(res.message ?? 'Mock connection failed.');
      } else {
        setStatus(`Mock ${platform} connected successfully!`);
        toast.success(`Mock ${platform} connected!`);
        await loadPlatforms();
      }
    } catch (err) {
      setError('Mock connection failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDisconnect(platform: string) {
    setError(null);
    setStatus(null);
    setLoading(true);
    const res = await oauthApi.disconnect(platform);
    if (!res.success) {
      setError(res.message ?? 'Unable to disconnect account.');
      toast.error(res.message ?? 'Unable to disconnect account.');
      setLoading(false);
      return;
    }
    setStatus(`${platform} disconnected successfully.`);
    toast.success(`${platform} disconnected.`);
    await loadPlatforms();
  }

  async function handleSyncAll() {
    setSyncingAll(true);
    setError(null);
    try {
      const res = await ingestionApi.ingestAll();
      if (res.success) {
        toast.success("Sync started for all platforms");
        setStatus("Global sync initiated.");
        loadSyncData();
      } else {
        setError(res.message || "Failed to start global sync");
      }
    } catch {
      setError("Network error during sync.");
    } finally {
      setSyncingAll(false);
    }
  }

  return (
    <AuthGuard role="creator">
      <DashboardLayout navConfig={creatorNav}>
        <div className="space-y-8">
          <section className="rounded-4xl border border-zinc-800/80 bg-zinc-950 p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-zinc-500">Connect social accounts</p>
                <h1 className="mt-3 text-3xl font-bold text-white">Link your creator platforms</h1>
                <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                  Connect your social networks so Influencite can sync analytics, measure growth, and keep your creator dashboard up to date.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleSyncAll}
                  disabled={syncingAll || loading}
                  className="inline-flex items-center gap-2 rounded-3xl bg-orange-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:opacity-60"
                >
                  {syncingAll ? <RefreshCcw size={16} className="animate-spin" /> : <RefreshCcw size={16} />}
                  Sync all data
                </button>
                <a href="/creator/profile" className="inline-flex items-center gap-2 rounded-3xl border border-zinc-800/70 bg-zinc-900/80 px-5 py-3 text-sm font-semibold text-white transition hover:border-orange-500 hover:text-orange-300">
                  View creator profile <ArrowRight size={16} />
                </a>
              </div>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {AVAILABLE_PLATFORMS.map((platform) => {
                const connected = platformMap.get(platform.id);

                let statusLabel = 'Not connected';
                let isExpired = false;

                if (connected) {
                  if (!connected.isActive) {
                    statusLabel = 'Inactive';
                  } else if (connected.token_expires_at) {
                    isExpired = new Date(connected.token_expires_at) < new Date();
                    statusLabel = isExpired ? 'Token expired' : 'Connected';
                  } else {
                    statusLabel = 'Connected';
                  }
                }

                return (
                  <div key={platform.id} className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-white">{platform.label}</p>
                        <p className={`mt-2 text-xs uppercase tracking-[0.35em] ${isExpired ? 'text-red-400' : 'text-zinc-500'}`}>
                          {statusLabel}
                        </p>
                        {syncStatus?.[platform.id] && (
                          <p className="mt-1 text-[10px] text-zinc-500">
                            Last sync: {new Date(syncStatus[platform.id]).toLocaleString()}
                          </p>
                        )}
                      </div>
                      <div className="rounded-2xl bg-zinc-900 px-3 py-2 text-xs font-semibold text-white">
                        {connected ? (
                          <CheckCircle2 size={16} className={`inline-block ${isExpired ? 'text-red-400' : 'text-green-400'}`} />
                        ) : (
                          <LinkIcon size={16} className="inline-block text-orange-400" />
                        )}
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-zinc-400">
                      {connected ? `Connected handle: ${connected.handle ?? connected.platform_username ?? 'unknown'}` : 'Authorize the platform so we can fetch your latest audience metrics.'}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleConnect(platform.id)}
                        className="rounded-3xl bg-orange-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:opacity-50"
                      >
                        {connected ? 'Reconnect' : 'Connect'}
                      </button>

                      {!connected && process.env.NODE_ENV === 'development' && (
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleMockConnect(platform.id)}
                          className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/50 px-4 py-2 text-sm font-semibold text-zinc-400 transition hover:border-zinc-500"
                        >
                          Mock
                        </button>
                      )}

                      {connected && (
                        <>
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleDisconnect(platform.id)}
                            className="rounded-3xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-5 text-sm text-zinc-300">
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold text-white">Sync History & Logs</p>
                <button onClick={() => setShowLogs(!showLogs)} className="text-orange-500 hover:underline">
                  {showLogs ? 'Hide' : 'View Logs'}
                </button>
              </div>

              {showLogs ? (
                <div className="space-y-3 mt-4 max-h-60 overflow-auto pr-2">
                  {syncLogs.length > 0 ? syncLogs.map((log, i) => (
                    <div key={i} className="p-3 rounded-xl bg-zinc-950/50 border border-zinc-800/50 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] text-zinc-500 font-mono">{new Date(log.created_at).toLocaleString()}</p>
                        <p className="mt-1 text-xs text-zinc-300">{log.message}</p>
                      </div>
                      <span className={cn(
                        "text-[9px] px-2 py-0.5 rounded-full uppercase font-bold",
                        log.status === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                      )}>
                        {log.status}
                      </span>
                    </div>
                  )) : (
                    <p className="text-zinc-500 text-center py-4">No recent logs found.</p>
                  )}
                </div>
              ) : (
                <p className="leading-6">
                  When you connect a platform, Influencite automatically synchronizes your latest analytics data and manages token health in the background. You can disconnect an account at any time to remove its data from your dashboard.
                </p>
              )}
            </div>

            {(status || error) && (
              <div className={`mt-6 rounded-3xl border p-4 text-sm ${error ? 'border-red-500/40 bg-red-500/10 text-red-200' : 'border-green-500/30 bg-green-500/10 text-green-200'}`}>
                {error ?? status}
              </div>
            )}
          </section>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
