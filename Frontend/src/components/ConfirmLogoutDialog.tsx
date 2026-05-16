'use client';

import * as AlertDialog from '@radix-ui/react-alert-dialog';
import type { ReactNode } from 'react';

interface ConfirmLogoutDialogProps {
  children: ReactNode;
  onConfirm: () => Promise<void> | void;
}

export default function ConfirmLogoutDialog({ children, onConfirm }: ConfirmLogoutDialogProps) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>{children}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-zinc-800/80 bg-zinc-950 p-6 shadow-2xl shadow-black/30">
          <AlertDialog.Title className="text-xl font-bold text-white">Confirm log out</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-6 text-zinc-400">
            Are you sure you want to sign out? You will need to log in again to resume your session.
          </AlertDialog.Description>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <button className="inline-flex justify-center rounded-2xl border border-zinc-700/80 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-white">
                Cancel
              </button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex justify-center rounded-2xl bg-orange-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-orange-400"
              >
                Yes, log out
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
