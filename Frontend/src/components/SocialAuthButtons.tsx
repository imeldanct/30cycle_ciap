'use client';

import { useState } from 'react';
import { oauthApi } from '@/src/lib/apiEndpoints';

const SOCIAL_PLATFORMS = [
  { id: 'youtube', label: 'YouTube', icon: '▶' },
  { id: 'instagram', label: 'Instagram', icon: '◎' },
  { id: 'tiktok', label: 'TikTok', icon: '♪' },
  { id: 'spotify', label: 'Spotify', icon: '◉' },
  { id: 'twitter', label: 'Twitter', icon: '𝕏' },
  { id: 'facebook', label: 'Facebook', icon: 'f' },
];

interface SocialAuthButtonsProps {
  variant?: 'login' | 'register';
  mode?: 'real' | 'mock'; // real uses actual OAuth, mock uses development endpoint
}

export default function SocialAuthButtons({ variant = 'login', mode = 'mock' }: SocialAuthButtonsProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const oauthBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

  function handleRealOAuth(platform: string) {
    if (typeof window === 'undefined') return;
    // Real OAuth requires authentication, so we redirect to the backend which will return 302
    window.location.href = `${oauthBase}/oauth/${platform}`;
  }

  async function handleMockOAuth(platform: string) {
    setLoading(platform);
    setError(null);

    try {
      const res = await oauthApi.mockConnect(platform, `test_${platform}_user`);
      if (!res.success) {
        setError(res.message ?? `Failed to connect ${platform}.`);
        setLoading(null);
        return;
      }
      // On success, redirect to dashboard
      if (typeof window !== 'undefined') {
        window.location.href = '/creator/dashboard';
      }
    } catch {
      setError('Network error. Is the server running?');
      setLoading(null);
    }
  }

  if (variant === 'login') {
    return (
      <div className="space-y-4">
        <div className="relative flex items-center gap-3">
          <div className="flex-1 h-px bg-zinc-700" />
          <span className="text-xs text-zinc-500 font-semibold uppercase tracking-widest">Or continue with</span>
          <div className="flex-1 h-px bg-zinc-700" />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {SOCIAL_PLATFORMS.map((platform) => (
            <button
              key={platform.id}
              type="button"
              onClick={() => mode === 'real' ? handleRealOAuth(platform.id) : handleMockOAuth(platform.id)}
              disabled={loading !== null}
              className="w-full py-2.5 rounded-lg border border-zinc-700/50 bg-zinc-800/40 text-zinc-300 text-sm font-medium hover:border-orange-500/50 hover:bg-zinc-800/80 hover:text-orange-400 transition-all disabled:opacity-50"
              title={mode === 'real' ? 'Requires pre-existing account' : 'Mock OAuth for testing'}
            >
              {loading === platform.id ? (
                <div className="w-3 h-3 border border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
              ) : (
                <span>{platform.icon}</span>
              )}
            </button>
          ))}
        </div>

        {error && (
          <p className="text-xs text-red-400 text-center">{error}</p>
        )}

        {mode === 'mock' && (
          <p className="text-xs text-zinc-500 text-center italic">
            Development only: Mock OAuth for quick testing
          </p>
        )}
      </div>
    );
  }

  // Register variant
  return (
    <div className="space-y-4">
      <div className="relative flex items-center gap-3">
        <div className="flex-1 h-px bg-zinc-700" />
        <span className="text-xs text-zinc-500 font-semibold uppercase tracking-widest">Or connect via</span>
        <div className="flex-1 h-px bg-zinc-700" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {SOCIAL_PLATFORMS.map((platform) => (
          <button
            key={platform.id}
            type="button"
            onClick={() => mode === 'real' ? handleRealOAuth(platform.id) : handleMockOAuth(platform.id)}
            disabled={loading !== null}
            className="w-full py-2.5 rounded-lg border border-zinc-700/50 bg-zinc-800/40 text-zinc-300 text-sm font-medium hover:border-orange-500/50 hover:bg-zinc-800/80 hover:text-orange-400 transition-all disabled:opacity-50"
            title={mode === 'real' ? 'Auto-register and connect' : 'Mock register and connect'}
          >
            {loading === platform.id ? (
              <div className="w-3 h-3 border border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
            ) : (
              <span>{platform.icon}</span>
            )}
          </button>
        ))}
      </div>

      {error && (
        <p className="text-xs text-red-400 text-center">{error}</p>
      )}

      <p className="text-xs text-zinc-500 text-center">
        {mode === 'real'
          ? 'Connect your platform to auto-populate your account'
          : 'Development mode: Quick social connection'}
      </p>
    </div>
  );
}
