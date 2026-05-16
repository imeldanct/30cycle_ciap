'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Zap, ArrowRight, AlertCircle } from 'lucide-react';
import { apiClient } from '@/src/lib/api';
import { saveTokens } from '@/src/lib/auth';
import { useUserStore } from '@/src/store/useUserStore';
import SocialAuthButtons from '@/src/components/SocialAuthButtons';
import type { LoginResponse, RegisterPayload } from '@/src/features/auth/auth.types';
import { cn } from '@/src/lib/utils';

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useUserStore((s) => s.setUser);

  const [role, setRole] = useState<'creator' | 'sme'>('creator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password || !confirm) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const payload: RegisterPayload = { email: email.trim(), password, role };
      const regRes = await apiClient.post('/auth/register', payload, { skipAuth: true });

      if (!regRes.success) {
        setError(regRes.message ?? 'Registration failed.');
        return;
      }

      // Auto-login after successful registration
      const loginRes = await apiClient.post<LoginResponse>(
        '/auth/login',
        { email: email.trim(), password },
        { skipAuth: true }
      );

      if (!loginRes.success) {
        // Registration succeeded but auto-login failed — send to login
        router.push('/auth/login');
        return;
      }

      const { accessToken, refreshToken, user } = loginRes.data;
      saveTokens(accessToken, refreshToken);
      setUser(user);
      router.push('/auth/onboarding');
    } catch {
      setError('Network error. Is the server running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-orange-600/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-orange-900/8 rounded-full blur-[150px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-10">
          <img src="/logo.png" alt="Influencite Logo" className="w-16 h-16 object-contain mb-4" />
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Create your account
          </h1>
          <p className="text-zinc-500 mt-1 text-sm">
            Join Africa&apos;s creator economy platform
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/60 rounded-[28px] p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Error banner */}
            {error && (
              <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                <AlertCircle size={16} className="text-red-400 shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Role toggle */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                I am a…
              </label>
              <div className="flex items-center gap-2 bg-zinc-800/50 p-1.5 rounded-xl border border-zinc-700/50">
                {(['creator', 'sme'] as const).map((r) => (
                  <button
                    key={r}
                    id={`role-${r}`}
                    type="button"
                    onClick={() => setRole(r)}
                    className={cn(
                      'flex-1 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 capitalize',
                      role === r
                        ? 'bg-orange-500 text-black shadow-lg'
                        : 'text-zinc-500 hover:text-zinc-300'
                    )}
                  >
                    {r === 'creator' ? 'Creator' : 'Brand / Agency'}
                  </button>
                ))}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={cn(
                  'w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 text-white text-sm',
                  'placeholder-zinc-600 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30',
                  'transition-all duration-200'
                )}
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className={cn(
                    'w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 pr-12 text-white text-sm',
                    'placeholder-zinc-600 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30',
                    'transition-all duration-200'
                  )}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-confirm" className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password"
                className={cn(
                  'w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 text-white text-sm',
                  'placeholder-zinc-600 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30',
                  'transition-all duration-200',
                  confirm && confirm !== password && 'border-red-500/50'
                )}
                required
              />
            </div>

            {/* Submit */}
            <button
              id="register-submit"
              type="submit"
              disabled={loading}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm',
                'bg-orange-500 text-black hover:bg-orange-400 transition-all duration-200',
                'disabled:opacity-60 disabled:cursor-not-allowed',
                'shadow-[0_0_30px_rgba(249,115,22,0.3)] hover:shadow-[0_0_40px_rgba(249,115,22,0.5)]'
              )}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Create Account <ArrowRight size={16} /></>
              )}
            </button>

            {/* Social Auth */}
            {/* <SocialAuthButtons variant="register" mode="mock" /> */}
          </form>

          {/* Footer */}
          <p className="text-center text-zinc-600 text-sm mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-orange-500 font-bold hover:text-orange-400 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
