'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { authApi } from '@/src/lib/apiEndpoints';
import { cn } from '@/src/lib/utils';

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing reset token. Please request a new link.');
    }
  }, [token]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError('Missing reset token.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.resetPassword({ token, newPassword: password });

      if (!res.success) {
        setError(res.message ?? 'Failed to reset password. The link may have expired.');
        return;
      }

      setSuccess(true);
      // Auto-redirect after 3 seconds
      setTimeout(() => {
        router.push('/auth/login');
      }, 3000);
    } catch {
      setError('Network error. Please try again later.');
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
          <Link href="/auth/login" className="mb-6">
            <img src="/logo.png" alt="Influencite Logo" className="w-16 h-16 object-contain" />
          </Link>
          <h1 className="text-3xl font-bold text-white tracking-tight text-center">
            Set New Password
          </h1>
          <p className="text-zinc-500 mt-1 text-sm text-center">
            Choose a secure password for your account
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/60 rounded-[28px] p-8 shadow-2xl relative overflow-hidden">
          {success ? (
            <div className="space-y-6 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={32} className="text-green-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">Password Updated</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    Your password has been reset successfully. Redirecting you to login...
                  </p>
                </div>
              </div>
              <Link
                href="/auth/login"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm bg-orange-500 text-black hover:bg-orange-400 transition-all duration-200"
              >
                Go to Login Now
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Error banner */}
              {error && (
                <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                  <AlertCircle size={16} className="text-red-400 shrink-0" />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* New Password */}
              <div className="space-y-1.5">
                <label htmlFor="new-password" className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600">
                    <Lock size={16} />
                  </div>
                  <input
                    id="new-password"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className={cn(
                      'w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-11 pr-12 py-3.5 text-white text-sm',
                      'placeholder-zinc-600 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30',
                      'transition-all duration-200'
                    )}
                    required
                    minLength={8}
                    disabled={!token}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label htmlFor="confirm-password" className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600">
                    <Lock size={16} />
                  </div>
                  <input
                    id="confirm-password"
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className={cn(
                      'w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-11 pr-4 py-3.5 text-white text-sm',
                      'placeholder-zinc-600 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30',
                      'transition-all duration-200'
                    )}
                    required
                    disabled={!token}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !token}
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
                  <>Update Password <ArrowRight size={16} /></>
                )}
              </button>

              <div className="text-center">
                <Link href="/auth/forgot-password" className="text-xs text-zinc-500 hover:text-orange-500 transition-colors">
                  Request a new link
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
