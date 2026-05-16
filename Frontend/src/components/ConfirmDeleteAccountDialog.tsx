'use client';

import { useState } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { AlertCircle, Trash2, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface ConfirmDeleteAccountDialogProps {
  onConfirm: (password: string) => Promise<void>;
}

export default function ConfirmDeleteAccountDialog({ onConfirm }: ConfirmDeleteAccountDialogProps) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (!password) {
      setError('Password is required to confirm deletion.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await onConfirm(password);
      setOpen(false);
    } catch (err: any) {
      setError(err?.message || 'Invalid password or deletion failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger asChild>
        <button className="inline-flex items-center justify-center gap-2 rounded-3xl border border-red-500/20 bg-red-500/5 px-5 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:border-red-500/40 transition">
          <Trash2 size={16} />
          Delete Account
        </button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[32px] border border-zinc-800/80 bg-zinc-950 p-8 shadow-2xl z-[101] animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-6">
            <div className="rounded-2xl bg-red-500/10 p-3">
              <AlertCircle size={24} className="text-red-400" />
            </div>
            <AlertDialog.Cancel asChild>
              <button className="text-zinc-500 hover:text-white transition">
                <X size={20} />
              </button>
            </AlertDialog.Cancel>
          </div>

          <AlertDialog.Title className="text-2xl font-bold text-white">Delete Account</AlertDialog.Title>
          <AlertDialog.Description className="mt-3 text-zinc-400 text-sm leading-relaxed">
            This action is <span className="text-white font-bold underline">permanent</span>. 
            All your data, connections, and metrics will be immediately wiped from Influencite.
          </AlertDialog.Description>

          <div className="mt-8 space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-zinc-500">
                Enter password to confirm
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your current password"
                className={cn(
                  'w-full rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-3.5 text-white text-sm focus:border-red-500/60 focus:outline-none transition-all',
                  error && 'border-red-500/50'
                )}
                autoFocus
              />
              {error && (
                <p className="text-xs text-red-400 flex items-center gap-1.5 mt-2 animate-in slide-in-from-top-1">
                  <AlertCircle size={12} />
                  {error}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirm}
                disabled={loading || !password}
                className="w-full inline-flex justify-center rounded-2xl bg-red-500 py-4 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-red-500/20"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Permanently Delete Account'
                )}
              </button>
              <AlertDialog.Cancel asChild>
                <button className="w-full inline-flex justify-center rounded-2xl border border-zinc-800 bg-zinc-900 py-4 text-sm font-semibold text-zinc-400 transition hover:bg-zinc-800 hover:text-white">
                  Cancel
                </button>
              </AlertDialog.Cancel>
            </div>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
