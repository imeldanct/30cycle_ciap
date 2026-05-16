'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/src/lib/apiEndpoints';
import AuthGuard from '@/src/components/AuthGuard';
import DashboardLayout from '@/src/components/layout/Navbar';
import { adminNav } from '@/src/config/data';
import { Users, Activity, Database, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [ingesting, setIngesting] = useState(false);

  async function loadStats() {
    setLoading(true);
    const res = await adminApi.stats();
    if (res.success) {
      setStats(res.data);
      console.log(res.data)
    } else {
      toast.error('Failed to load system stats');
    }
    setLoading(false);
  }

  async function handleTriggerIngest() {
    setIngesting(true);
    const res = await adminApi.triggerIngest();
    if (res.success) {
      toast.success('Ingestion triggered for all active connections');
    } else {
      toast.error(res.message || 'Failed to trigger ingestion');
    }
    setIngesting(false);
  }

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <AuthGuard role="admin">
      <DashboardLayout navConfig={adminNav}>
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">System Overview</h1>
            <p className="text-zinc-500 mt-1">Admin Control Center • Real-time status</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Users"
              value={stats?.totalUsers ?? '...'}
              icon={<Users className="text-orange-500" size={20} />}
              trend={stats?.userGrowth}
            />
            <StatCard
              label="Creators"
              value={stats?.activeCreators ?? '...'}
              icon={<Activity className="text-blue-500" size={20} />}
            />
            <StatCard
              label="API Calls This Month"
              value={stats?.apiCallsThisMonth ?? '...'}
              icon={<Database className="text-green-500" size={20} />}
            />
            <StatCard
              label="SME Total Campaigns"
              value={stats?.totalCampaigns ?? '...'}
              icon={<Users className="text-purple-500" size={20} />}
            />
          </div>

          {/* Actions Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-3xl border border-zinc-800/50 bg-zinc-900/30 p-8 bento-card">
              <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={handleTriggerIngest}
                  disabled={ingesting}
                  className="flex items-center justify-between p-6 rounded-2xl border border-zinc-800 bg-zinc-950 hover:border-orange-500/50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
                      <RefreshCw className={`text-orange-500 ${ingesting ? 'animate-spin' : ''}`} size={24} />
                    </div>
                    <div className="text-left">
                      <p className="text-white font-bold">Sync All Data</p>
                      <p className="text-xs text-zinc-500">Trigger global ingestion</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => window.location.href = '/admin/users'}
                  className="flex items-center justify-between p-6 rounded-2xl border border-zinc-800 bg-zinc-950 hover:border-blue-500/50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <Users className="text-blue-500" size={24} />
                    </div>
                    <div className="text-left">
                      <p className="text-white font-bold">Manage Users</p>
                      <p className="text-xs text-zinc-500">Enable/disable accounts</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* System Status Placeholder */}
            <div className="rounded-3xl bento-card border border-zinc-800/50 bg-zinc-900/30 p-8">
              <h2 className="text-xl font-bold text-white mb-6">System Health</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                    <span className="text-sm text-zinc-300">API Gateway</span>
                  </div>
                  <span className="text-[10px] font-bold text-green-500 uppercase">Operational</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                    <span className="text-sm text-zinc-300">Database</span>
                  </div>
                  <span className="text-[10px] font-bold text-green-500 uppercase">Operational</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
                    <span className="text-sm text-zinc-300">ML Engine</span>
                  </div>
                  <span className="text-[10px] font-bold text-green-500 uppercase">Functional</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}

function StatCard({ label, value, icon, trend }: { label: string; value: string | number; icon: React.ReactNode; trend?: string }) {
  return (
    <div className="p-6 rounded-3xl bento-card border border-zinc-800/50 bg-zinc-900/30">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center">
          {icon}
        </div>
        {trend && (
          <span className="text-[10px] font-black text-green-500 bg-green-500/10 px-2 py-1 rounded-lg">
            {trend}
          </span>
        )}
      </div>
      <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </div>
  );
}
