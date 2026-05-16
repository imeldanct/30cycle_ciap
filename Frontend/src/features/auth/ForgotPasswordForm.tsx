'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { Mail, ArrowRight, AlertCircle, CheckCircle2, ChevronLeft } from 'lucide-react';
import { authApi } from '@/src/lib/apiEndpoints';
import { cn } from '@/src/lib/utils';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [debugToken, setDebugToken] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email.trim());

      if (!res.success) {
        setError(res.message ?? 'Something went wrong. Please try again.');
        return;
      }

      setSuccess(true);
      if (res.data?.token) {
        setDebugToken(res.data.token);
      }
    } catch {
      setError('Network error. Please try again later.');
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
          <Link href="/auth/login" className="mb-6 group">
            <img src="/logo.png" alt="Influencite Logo" className="w-16 h-16 object-contain" />
          </Link>
          <h1 className="text-3xl font-bold text-white tracking-tight text-center">
            Reset Password
          </h1>
          <p className="text-zinc-500 mt-1 text-sm text-center">
            Enter your email to receive reset instructions
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/60 rounded-[28px] p-8 shadow-2xl relative overflow-hidden">
          {success ? (
            <div className="space-y-6 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-orange-500/10 border border-orange-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={32} className="text-orange-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">Check your email</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    If an account exists for <span className="text-orange-400 font-medium">{email}</span>, 
                    we&apos;ve sent password reset instructions.
                  </p>
                </div>
              </div>

              {debugToken && (
                <div className="p-4 bg-zinc-800/30 border border-zinc-700/50 rounded-xl space-y-2">
                  {/* <p className="text-[10px] uppercase font-black tracking-widest text-zinc-500">Developer Note (Token Found)</p> */}
                  <Link 
                    href={`/auth/reset-password?token=${debugToken}`}
                    className="text-xs text-orange-400 hover:underline break-all"
                  >
                    Direct link to reset page &rarr;
                  </Link>
                </div>
              )}

              <Link
                href="/auth/login"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm bg-zinc-800 text-white hover:bg-zinc-700 transition-all duration-200"
              >
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Error banner */}
              {error && (
                <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 animate-in fade-in duration-300">
                  <AlertCircle size={16} className="text-red-400 shrink-0" />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label htmlFor="reset-email" className="text-[11px] font-black uppercase tracking-widest text-zinc-500">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600">
                    <Mail size={16} />
                  </div>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={cn(
                      'w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-11 pr-4 py-3.5 text-white text-sm',
                      'placeholder-zinc-600 focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30',
                      'transition-all duration-200'
                    )}
                    required
                  />
                </div>
              </div>

              {/* Submit */}
              <button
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
                  <>Send Instructions <ArrowRight size={16} /></>
                )}
              </button>

              <div className="pt-2">
                <Link 
                  href="/auth/login" 
                  className="flex items-center justify-center gap-2 text-xs text-zinc-500 hover:text-orange-500 transition-colors group"
                >
                  <ChevronLeft size={14} className="transition-transform group-hover:-translate-x-1" />
                  Back to login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
