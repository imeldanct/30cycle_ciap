'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Zap, ArrowRight, AlertCircle } from 'lucide-react';
import { authApi } from '@/src/lib/apiEndpoints';
import { saveTokens } from '@/src/lib/auth';
import { useUserStore } from '@/src/store/useUserStore';
import { cn } from '@/src/lib/utils';

export default function LoginForm() {
  const router = useRouter();
  const setUser = useUserStore((s) => s.setUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.login({ email: email.trim(), password });

      if (!res.success) {
        setError(res.message ?? 'Login failed. Please try again.');
        return;
      }

      const { accessToken, refreshToken, user } = res.data;
      saveTokens(accessToken, refreshToken);
      setUser(user);

      // Role-based redirect
      if (user.role === 'sme') {
        router.push('/sme/dashboard');
      } else {
        router.push('/creator/dashboard');
      }
    } catch {
      setError('Network error, Please try again later');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-orange-600/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-orange-900/8 rounded-full blur-[150px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-10">
          <img src="/logo.png" alt="Influencite Logo" className="w-16 h-16 object-contain mb-4" />
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Welcome back
          </h1>
          <p className="text-zinc-500 mt-1 text-sm">
            Sign in to your Influencite account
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

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                Email
              </label>
              <input
                id="login-email"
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
              <label htmlFor="login-password" className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={cn(
                    'w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 pr-12 text-white text-sm',
                    'placeholder-zinc-600 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30',
                    'transition-all duration-200'
                  )}
                  required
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
              <div className="text-right">
                <Link href="/auth/forgot-password" className="text-xs text-zinc-500 hover:text-orange-500 transition-colors">
                  Forgot password?
                </Link>
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit"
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
                <>Sign In <ArrowRight size={16} /></>
              )}
            </button>

            {/* Social Auth */}
            {/* <SocialAuthButtons variant="login" mode="mock" /> */}
          </form>

          {/* Footer */}
          <p className="text-center text-zinc-600 text-sm mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/auth/register" className="text-orange-500 font-bold hover:text-orange-400 transition-colors">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
