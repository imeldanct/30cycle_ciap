'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { TrendingUp, Eye, Target, ArrowUpRight, Users, Zap, Camera, Music4, Play } from 'lucide-react';
import DashboardLayout from '@/src/components/layout/Navbar';
import GrowthChart from '@/src/components/charts/GrowthChart';
import { creatorNav } from '@/src/config/data';
import { dashboardApi, analyticsApi } from '@/src/lib/apiEndpoints';
import { fmt, fmtPct } from '@/src/lib/utils';
import { motion } from 'framer-motion';
import type {
  DashboardPeriod,
  GrowthPoint,
  PlatformMetric,
  ComparePeriodsResponse,
} from '@/src/features/auth/auth.types';
import { Skeleton } from '@/src/components/layout/skeleton';
import { EmptyStatePanel } from '@/src/components/StateBlock';
import { Button } from '@/src/components/layout/Button';
import { fadeIn } from '@/src/lib/utils';

export default function GrowthAnalyticsPage() {
  const router = useRouter();
  const [period, setPeriod] = useState<DashboardPeriod>('30d');
  const [loading, setLoading] = useState(true);
  const [platforms, setPlatforms] = useState<PlatformMetric[]>([]);
  const [growthData, setGrowthData] = useState<GrowthPoint[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [retention, setRetention] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [comparison, setComparison] = useState<{
    growthDiff: number;
    engagementDiff: number;
    samplesDiff: number;
    period1: ComparePeriodsResponse['period1'];
    period2: ComparePeriodsResponse['period2'];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);


  const loadGrowthData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [growthRes, summaryRes, platformsRes, retentionRes, trendsRes] = await Promise.all([
        dashboardApi.growth(period),
        dashboardApi.summary(period),
        dashboardApi.platforms(),
        analyticsApi.retention(),
        analyticsApi.trends({ period })
      ]);

      if (growthRes.success) setGrowthData(growthRes.data);
      if (summaryRes.success) setSummary(summaryRes.data);
      if (platformsRes.success && Array.isArray(platformsRes.data)) {
        setPlatforms(platformsRes.data);
      }
      if (retentionRes.success) setRetention(retentionRes.data);
      if (trendsRes.success) setTrends(Array.isArray(trendsRes.data) ? trendsRes.data : []);

      // Comparison (optional call based on available periods)
      try {
        const compareRes = await analyticsApi.comparePeriods(period, `prev_${period}`);
        if (compareRes.success && compareRes.data) {
          const normalizeNumber = (value: string | number) => typeof value === 'string' ? Number(value.replace(/,/g, '')) : value || 0;
          const p1 = compareRes.data.period1;
          const p2 = compareRes.data.period2;

          const followers1 = normalizeNumber(p1.followers);
          const followers2 = normalizeNumber(p2.followers);
          const views1 = normalizeNumber(p1.views);
          const views2 = normalizeNumber(p2.views);
          const samples1 = normalizeNumber(p1.samples);
          const samples2 = normalizeNumber(p2.samples);

          setComparison({
            period1: p1,
            period2: p2,
            growthDiff: followers2 === 0 ? (followers1 > 0 ? 1 : 0) : (followers1 - followers2) / Math.abs(followers2),
            engagementDiff: views2 === 0 ? (views1 > 0 ? 1 : 0) : (views1 - views2) / Math.abs(views2),
            samplesDiff: samples2 === 0 ? (samples1 > 0 ? 1 : 0) : (samples1 - samples2) / Math.abs(samples2),
          });
        }
      } catch (e) {
        console.warn('Comparison failed:', e);
      }

    } catch (err) {

      setError("Failed to sync growth metrics.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    loadGrowthData();
  }, [loadGrowthData]);

  return (
    <DashboardLayout navConfig={creatorNav}>
      <div className="max-w-6xl mx-auto space-y-8 pb-20">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              Growth <span className="text-orange-500 font-medium italic">Analytics</span>
            </h2>
            <p className="text-zinc-500 mt-1">Detailed trajectory and audience acquisition metrics</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex bg-zinc-900/50 border border-zinc-800 p-1 rounded-xl">
              {(['7d', '30d', '90d'] as DashboardPeriod[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  disabled={loading}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${period === p ? 'bg-orange-500 text-black' : 'text-zinc-500 hover:text-zinc-300 disabled:opacity-50'
                    }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4 text-red-400 text-sm">
            {error}
          </div>
        )}

        {(!loading && (platforms.length === 0)) ? (
          <div className="space-y-4">
            <div className="bento-card flex flex-col items-center justify-center gap-6 py-12 text-center">
              <div className="flex items-center gap-4 opacity-35">
                {[Camera, Music4, Play].map((Icon, index) => (
                  <div key={index} className="flex h-16 w-16 items-center justify-center rounded-3xl border border-border/60 bg-muted/20">
                    <Icon className="h-7 w-7 text-muted-foreground" />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-foreground font-display">Trajectory insights start with a connection.</h2>
                <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                  Connect your social accounts to sync historical growth data, follower velocity, and milestone projections.
                </p>
              </div>
              <Button
                variant="outline"
                className="border-primary/50 bg-transparent text-primary hover:bg-primary/10 hover:text-primary"
                onClick={() => router.push('/creator/social')}
              >
                Connect Social Accounts
              </Button>
            </div>

            <EmptyStatePanel
              icon={TrendingUp}
              title="No growth metrics available"
              description="Once accounts are connected, your growth trajectory will be visualized here through interactive charts and milestone tracking."
              primaryAction={{ label: "Connect social accounts", onClick: () => router.push('/creator/social') }}
            />
          </div>
        ) : (
          <>
            {/* Primary Growth KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GrowthStatCard
                loading={loading}
                label="Net Audience Growth"
                val={fmt(summary?.totalFollowers)}
                change={summary?.growthRate ? `+${fmtPct(summary.growthRate)}` : "Live"}
                icon={<Users size={18} className="text-orange-500" />}
              />
              <GrowthStatCard
                loading={loading}
                label="Visibility (Views)"
                val={fmt(summary?.totalViews)}
                change="+12.4%"
                icon={<Eye size={18} className="text-orange-500" />}
              />
              <GrowthStatCard
                loading={loading}
                label="Conversion Velocity"
                val={fmtPct(summary?.avgEngagementRate)}
                change="Stable"
                icon={<Zap size={18} className="text-orange-500" />}
              />
            </div>

            {comparison && (
              <motion.div {...fadeIn(0.05)} className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">Comparative Performance</h3>
                    <p className="text-zinc-500 text-sm">Detailed breakdown of {comparison.period1.label} vs {comparison.period2.label} metrics</p>
                  </div>
                  <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/5 border border-orange-500/10">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">Live Comparison</span>
                  </div>
                </div>

                <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-[32px] p-2 md:p-6 overflow-hidden">
                  <ComparisonTable comparison={comparison} />
                </div>
              </motion.div>
            )}

            {/* Main Growth Visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8">
                <GrowthChart data={growthData} loading={loading} />
              </div>

              {/* Milestones / Goals Card */}
              <div className="lg:col-span-4 bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-8 bento-card flex flex-col">
                <div className="flex items-center gap-2 mb-8">
                  <Target size={16} className="text-orange-500" />
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Growth Milestones</span>
                </div>

                <div className="space-y-8 flex-grow">
                  <MilestoneItem
                    loading={loading}
                    label="Reach 500k Followers"
                    current={Number(summary?.totalFollowers || 0)}
                    target={500000}
                  />
                  <MilestoneItem
                    loading={loading}
                    label="1M Monthly Views"
                    current={Number(summary?.totalViews || 0)}
                    target={1000000}
                  />
                  <MilestoneItem
                    loading={loading}
                    label="Consistency Streak"
                    current={22}
                    target={30}
                    unit="days"
                  />
                </div>

                <button className="mt-10 w-full py-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-500 text-xs font-bold uppercase tracking-widest hover:bg-orange-500/20 transition-all">
                  Set New Growth Goal
                </button>
              </div>
            </div>

            {/* Bottom Context: Retention / Forecast */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-8">
                {loading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                ) : (
                  <>
                    <h4 className="text-white font-bold mb-2">Audience Retention</h4>
                    <p className="text-zinc-500 text-sm mb-6">How many viewers return to your content weekly.</p>
                    <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${retention?.returningPercentage || 68}%` }} className="h-full bg-orange-500" />
                    </div>
                    <div className="flex justify-between mt-2 text-[10px] font-black uppercase text-zinc-600">
                      <span>Returning: {retention?.returningPercentage || 68}%</span>
                      <span>New: {retention?.newPercentage || 32}%</span>
                    </div>
                  </>
                )}
              </div>

              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-8 flex items-center justify-between">
                {loading ? (
                  <Skeleton className="h-16 w-full rounded-2xl" />
                ) : (
                  <>
                    <div>
                      <h4 className="text-white font-bold mb-1">Growth Forecast</h4>
                      <p className="text-zinc-500 text-sm">Estimated audience by next quarter</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">~{fmt(summary?.totalFollowers * 1.15)}</div>
                      <div className="text-[10px] text-orange-500 font-bold">+{retention?.projectedGrowth || 15}% Projected</div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ComparisonTable({ comparison }: { comparison: any }) {
  const metrics = [
    { label: 'Audience Reach', key: 'followers', diff: comparison.growthDiff, icon: <Users size={14} /> },
    { label: 'Content Visibility', key: 'views', diff: comparison.engagementDiff, icon: <Eye size={14} /> },
    { label: 'Engagement Samples', key: 'samples', diff: comparison.samplesDiff, icon: <Target size={14} /> },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-separate border-spacing-y-2">
        <thead>
          <tr className="text-[10px] font-black uppercase tracking-widest text-zinc-600">
            <th className="px-6 py-2">Metric Tracked</th>
            <th className="px-6 py-2">Previous ({comparison.period2.label})</th>
            <th className="px-6 py-2">Current ({comparison.period1.label})</th>
            <th className="px-6 py-2 text-right">Growth trajectory</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map((m) => {
            const isPos = m.diff > 0;
            const isNeg = m.diff < 0;
            return (
              <tr key={m.label} className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl group hover:bg-zinc-800/60 transition-all duration-300">
                <td className="px-6 py-4 rounded-l-2xl border-l border-t border-b border-zinc-800/50">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-zinc-800 text-orange-500 group-hover:bg-orange-500/10 group-hover:scale-110 transition-all">
                      {m.icon}
                    </div>
                    <span className="text-sm font-bold text-zinc-200 group-hover:text-white transition-colors">{m.label}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-500 font-medium border-t border-b border-zinc-800/50">
                  {fmt(comparison.period2[m.key])}
                </td>
                <td className="px-6 py-4 text-sm text-white font-bold border-t border-b border-zinc-800/50">
                  {fmt(comparison.period1[m.key])}
                </td>
                <td className="px-6 py-4 text-right rounded-r-2xl border-r border-t border-b border-zinc-800/50">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black transition-all ${isPos ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                    isNeg ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                      'bg-zinc-500/10 text-zinc-500 border border-zinc-500/10'
                    }`}>
                    {isPos ? <ArrowUpRight size={12} className="stroke-[3]" /> : isNeg ? <ArrowUpRight size={12} className="rotate-90 stroke-[3]" /> : null}
                    {isPos ? '+' : ''}{fmtPct(m.diff)}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function GrowthStatCard({ label, val, change, icon, loading }: { label: string; val: string; change: string; icon: React.ReactNode; loading?: boolean }) {
  return (
    <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-6 bento-card group hover:border-orange-500/30 transition-all min-h-[160px]">
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 rounded-2xl bg-zinc-800/50 group-hover:bg-orange-500/10 transition-colors">
          {icon}
        </div>
        {loading ? <Skeleton className="h-6 w-16 rounded-lg" /> : (
          <span className="text-orange-500 text-xs font-bold flex items-center gap-1 bg-orange-500/10 px-2 py-1 rounded-lg">
            <ArrowUpRight size={14} /> {change}
          </span>
        )}
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">{label}</p>
        {loading ? <Skeleton className="h-8 w-24" /> : <div className="text-3xl font-bold text-white tracking-tight">{val}</div>}
      </div>
    </div>
  );
}

function MilestoneItem({ label, current, target, unit = "", loading }: { label: string; current: number; target: number; unit?: string; loading?: boolean }) {
  if (loading) return (
    <div className="space-y-3">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-1.5 w-full" />
      <Skeleton className="h-3 w-1/4" />
    </div>
  );

  const progress = Math.min(Math.round((current / target) * 100), 100);

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end">
        <span className="text-xs font-bold text-zinc-300">{label}</span>
        <span className="text-[10px] font-medium text-zinc-500">{progress}%</span>
      </div>
      <div className="h-1.5 w-full bg-zinc-800/50 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]"
        />
      </div>
      <p className="text-[9px] text-zinc-600 uppercase font-bold tracking-tighter">
        {fmt(current)} / {fmt(target)} {unit}
      </p>
    </div>
  );
}