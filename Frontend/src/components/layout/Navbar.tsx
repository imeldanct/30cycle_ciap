"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Settings, LogOut, TrendingUp } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useUserStore } from '@/src/store/useUserStore';
import { authApi } from '@/src/lib/apiEndpoints';
import ConfirmLogoutDialog from '@/src/components/ConfirmLogoutDialog';

export interface NavConfig {
  role: string;
  desktop: Array<{ href: string; icon: React.ComponentType<{ size: number }>; label: string }>;
  mobile: Array<{ href: string; icon: React.ComponentType<{ size: number }>; label: string }>;
}

export default function DashboardLayout({ children, navConfig }: { children: React.ReactNode; navConfig: NavConfig }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearUser } = useUserStore();

  async function handleLogout() {
    try {
      // Best-effort: server blacklists the token
      await authApi.logout();
    } catch {
      // Ignore network errors — we clear locally regardless
    }
    clearUser();
    router.push('/');
  }

  // Initials for the avatar
  const initials = user?.display_name
    ? user.display_name.slice(0, 2).toUpperCase()
    : user?.email
      ? user.email.slice(0, 2).toUpperCase()
      : '??';

  return (
    <div className="flex min-h-screen bg-[#0a0a0a] text-zinc-400 font-sans">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 flex-col border-r border-zinc-800/50 p-6 sticky top-0 h-screen">
        <Link href="/" className="flex items-center gap-3 mb-12">
          <img src="/logo.png" alt="Influencite Logo" className="w-10 h-10 object-contain" />
          <span className="text-orange-500 font-bold text-xl tracking-tight">Influencite</span>
        </Link>

        <nav className="flex-1 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-4">{navConfig.role}</p>
          {navConfig.desktop.map((item: any) => {
            const Icon = item.icon;
            return (
              <NavItem
                key={item.href}
                href={item.href}
                icon={<Icon size={20} />}
                label={item.label}
                active={pathname === item.href}
              />
            );
          })}
        </nav>

        {/* Bottom: user avatar + logout */}
        <div className="pt-6 border-t border-zinc-800/50 space-y-2">
          {/* User info */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-[11px] font-black text-orange-500 shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <Link href={user?.role === 'sme' ? '/sme/profile' : user?.role === 'creator' ? '/creator/profile' : "#"} className="text-xs font-bold text-zinc-200 truncate flex hover:text-white transition-colors">
                {user?.display_name ?? user?.email ?? 'User'}
              </Link>
              <p className="text-[10px] text-zinc-600 capitalize">{user?.role}</p>
            </div>
          </div>

          <NavItem href="/settings" icon={<Settings size={20} />} label="Settings" />
          <ConfirmLogoutDialog onConfirm={handleLogout}>
            <button
              id="logout-btn"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer hover:bg-zinc-900 hover:text-red-400 text-zinc-500 transition-all text-sm font-medium"
            >
              <LogOut size={20} />
              Log Out
            </button>
          </ConfirmLogoutDialog>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-10 pb-24 md:pb-10">
          {children}
        </div>
      </main>

      {/* MOBILE BOTTOM NAV */}
      <nav className="md:hidden fixed bottom-4 left-4 right-4 bg-zinc-900/90 backdrop-blur-xl border border-zinc-800/50 rounded-2xl flex justify-around p-3 z-50">
        {navConfig.mobile.map((item: any) => {
          const Icon = item.icon;
          return (
            <MobileNavItem
              key={item.href}
              href={item.href}
              icon={<Icon size={20} />}
              label={item.label}
              active={pathname === item.href}
            />
          );
        })}
        {/* Mobile logout */}
        <ConfirmLogoutDialog onConfirm={handleLogout}>
          <button
            className="flex flex-col items-center gap-1 text-zinc-600"
            aria-label="Log out"
          >
            <LogOut size={20} />
            <span className="text-[10px] font-bold uppercase">Out</span>
          </button>
        </ConfirmLogoutDialog>
      </nav>
    </div>
  );
}

export function NavItem({ href, icon, label, active = false, color = "text-inherit" }: any) {
  const content = (
    <div className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
      active ? "bg-orange-500/10 text-orange-500 border border-orange-500/20" : "cursor-pointer hover:bg-zinc-900 hover:text-zinc-200",
      color
    )}>
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

export function MobileNavItem({ href, icon, label, active = false }: { href?: string; icon: React.ReactNode; label: string; active?: boolean }) {
  const content = (
    <div className={cn("flex flex-col items-center gap-1", active ? "text-orange-500" : "text-zinc-500")}>
      {icon}
      <span className="text-[10px] font-bold uppercase">{label}</span>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}
