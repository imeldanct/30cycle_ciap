'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Play, Circle, Clock, Eye, FileText, TrendingUp, Users } from 'lucide-react';
import DashboardLayout from '@/src/components/layout/Navbar';
import GrowthChart from '@/src/components/charts/GrowthChart';
import EngagementChart from '@/src/components/charts/EngagementChart';
import ContentDetailModal from '@/src/features/creator/content/ContentDetailModal';
import { fadeIn, fmt, fmtPct, formatDateTime, cn } from '@/src/lib/utils';
import { creatorNav, contentHeatmap } from '@/src/config/data';
import { dashboardApi, scoreApi, contentApi } from '@/src/lib/apiEndpoints';
import { useUserStore } from '@/src/store/useUserStore';
import { motion } from 'framer-motion';
import {
  FaFacebook,
  FaXTwitter,
  FaTiktok,
  FaInstagram,
  FaSpotify,
  FaYoutube
} from "react-icons/fa6";

import type {
  DashboardPeriod,
  GrowthPoint,
  PlatformMetric,
  InfluenceScore,
  TopContentItem,
  ContentItem,
} from '@/src/features/auth/auth.types';

// ─── Types for the raw API response shapes ────────────────────────────────────

interface DashboardApiData {
  totalAudience?: number | string;
  engagementRate?: number | string;
  estimatedDealValue?: number | string;
  conversionRate?: number | string;
  // Some backends nest under different keys — handle both
  totalFollowers?: number | string;
  avgEngagementRate?: number | string;
  totalViews?: number | string;
  growthRate?: number | string;
}

// ─── Types ───────────────────────────────────────────────────────────────────

type HeatmapCellData = {
  value: number;
  postDate?: string;
};

type HeatmapRow = {
  day: string;
  hours: HeatmapCellData[];
};

const HeatmapCell = ({ value, onClick }: { value: number; onClick?: () => void }) => {
  const opacity = Math.max(0.08, value / 100);
  return (
    <button
      onClick={onClick}
      className="w-full aspect-square rounded-sm transition-transform active:scale-150"
      style={{ backgroundColor: `hsl(30, 100%, 50%, ${opacity})` }}
      title={`${value}% engagement`}
    />
  );
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-zinc-800/60 rounded-lg ${className}`} />
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CreatorDashboard() {
  const router = useRouter();
  const { user } = useUserStore();
  const [period, setPeriod] = useState<DashboardPeriod>('30d');

  const [dashData, setDashData] = useState<DashboardApiData | null>(null);
  const [score, setScore] = useState<InfluenceScore | null>(null);
  const [platforms, setPlatforms] = useState<PlatformMetric[]>([]);
  const [growth, setGrowth] = useState<GrowthPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [computeStatus, setComputeStatus] = useState<string | null>(null);
  const [selectedHeatmap, setSelectedHeatmap] = useState<{ day: string; hour: number; value: number; postDate?: string } | null>(null);
  const [selectedTopContent, setSelectedTopContent] = useState<any | null>(null);
  const [topContentItems, setTopContentItems] = useState<TopContentItem[]>([]);
  const [engagementHistory, setEngagementHistory] = useState<any[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<any>(null);
  const [platformDetail, setPlatformDetail] = useState<any>(null);
  const [loadingPlatform, setLoadingPlatform] = useState(false);
  const [heatmapData, setHeatmapData] = useState<HeatmapRow[]>(
    contentHeatmap.map((row) => ({
      day: row.day,
      hours: row.hours.map((value) => ({ value })),
    }))
  );

  function buildHeatmap(items: ContentItem[]): HeatmapRow[] {
    const buckets: Record<string, { score: number; postDate?: string }> = {};
    let maxValue = 0;

    for (const item of items) {
      if (!item.published_at) continue;
      const published = new Date(item.published_at);
      if (Number.isNaN(published.getTime())) continue;

      const dayIndex = published.getUTCDay();
      const hour = published.getUTCHours();
      const key = `${dayIndex}-${hour}`;
      const score = Number(item.engagement_rate ?? item.views ?? 0) || 0;
      if (!buckets[key]) {
        buckets[key] = { score: 0, postDate: item.published_at };
      }
      buckets[key].score += score;
      maxValue = Math.max(maxValue, buckets[key].score);
    }

    const rows: HeatmapRow[] = [
      { day: 'Mon', hours: Array.from({ length: 24 }, () => ({ value: 0 })) },
      { day: 'Tue', hours: Array.from({ length: 24 }, () => ({ value: 0 })) },
      { day: 'Wed', hours: Array.from({ length: 24 }, () => ({ value: 0 })) },
      { day: 'Thu', hours: Array.from({ length: 24 }, () => ({ value: 0 })) },
      { day: 'Fri', hours: Array.from({ length: 24 }, () => ({ value: 0 })) },
      { day: 'Sat', hours: Array.from({ length: 24 }, () => ({ value: 0 })) },
      { day: 'Sun', hours: Array.from({ length: 24 }, () => ({ value: 0 })) },
    ];

    for (const [key, bucket] of Object.entries(buckets)) {
      const [dayIndexStr, hourStr] = key.split('-');
      const dayIndex = Number(dayIndexStr);
      const hour = Number(hourStr);
      const row = rows[(dayIndex + 6) % 7];
      if (row && !Number.isNaN(hour)) {
        row.hours[hour] = {
          value: Math.round(maxValue > 0 ? (bucket.score / maxValue) * 100 : 0),
          postDate: bucket.postDate,
        };
      }
    }

    return rows;
  }

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setComputeStatus(null);

    try {
      const [dashRes, scoreRes, platformsRes, growthRes, topContentRes, contentListRes] = await Promise.all([
        dashboardApi.summary(period),
        scoreApi.me(),
        dashboardApi.platforms(),
        dashboardApi.growth(period),
        dashboardApi.topContent({ limit: 10 }),
        contentApi.list({ limit: 100 }),
      ]);

      if (dashRes.success) { setDashData(dashRes.data); console.log('Dashboard data:', dashRes.data); }
      if (scoreRes.success) setScore(scoreRes.data);
      if (platformsRes.success) { setPlatforms(Array.isArray(platformsRes.data) ? platformsRes.data : []); console.log('Platforms data:', platformsRes.data); }
      if (growthRes.success) setGrowth(Array.isArray(growthRes.data) ? growthRes.data : []);
      if (topContentRes.success) setTopContentItems(Array.isArray(topContentRes.data) ? topContentRes.data : []);
      if (contentListRes.success && Array.isArray(contentListRes.data.items)) {
        setHeatmapData(buildHeatmap(contentListRes.data.items));
      }

      // Engagement history
      const engagementRes = await dashboardApi.engagement(period);
      if (engagementRes.success) {
        setEngagementHistory(Array.isArray(engagementRes.data) ? engagementRes.data : []);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError('Could not load dashboard data. Check your network or try again.');
    } finally {
      setLoading(false);
    }
  }, [period]);

  async function handleRecomputeScore() {
    setComputeStatus('Recomputing score...');
    try {
      const res = await scoreApi.compute();
      if (res.success) {
        setComputeStatus('Score recomputed. Refreshing data...');
        await loadData();
      } else {
        setComputeStatus(res.message ?? 'Could not recompute score.');
      }
    } catch (err) {
      setComputeStatus('Score recompute failed.');
      console.error(err);
    }
  }

  const normalizePlatformDetail = (data: any, fallback: any) => {
    const metrics = data.metrics ?? data.latest ?? data;
    return {
      platform: data.platform ?? fallback?.platform,
      platformId: data.platformId ?? data.connected?.id ?? fallback?.platformId,
      username: data.username ?? data.connected?.platform_username ?? fallback?.username,
      metrics,
      connected: data.connected,
      latest: data.latest,
      topTopics: data.topTopics ?? metrics?.top_topics ?? metrics?.topTopics,
    };
  };

  const handlePlatformClick = async (platform: any) => {
    setSelectedPlatform(platform);
    // Pre-populate with existing data from the list
    setPlatformDetail(platform);
    
    setLoadingPlatform(true);
    try {
      const res = await dashboardApi.platformSummary(platform.platformId);
      if (res.success && res.data) {
        // Normalize summary response shape for modal rendering.
        setPlatformDetail(normalizePlatformDetail(res.data, platform));
      }
    } catch (err) {
      console.error('Failed to load platform detail:', err);
    } finally {
      setLoadingPlatform(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  const displayName = user?.display_name ?? user?.email?.split('@')[0] ?? 'Creator';
  const pulseScore = score ? Math.round(Number(score.total_score)) : 0;
  const scoreCircumference = 552;
  const scoreDash = scoreCircumference - (scoreCircumference * (pulseScore / 100));

  // Audience sum from platforms
  const totalAudience =
    dashData?.totalAudience ?? dashData?.totalFollowers ??
    platforms.reduce((sum, p) => {
      const f = typeof p.metrics?.followers === 'string' ? parseFloat(p.metrics.followers) : (p.metrics?.followers ?? 0);
      return sum + (isNaN(f) ? 0 : f);
    }, 0);

  const engagementRate = dashData?.engagementRate ?? dashData?.avgEngagementRate;
  const hasHeatmapContent = heatmapData.some((row) => row.hours.some((cell) => cell.value > 0));

  return (
    <>
      <DashboardLayout navConfig={creatorNav}>
        <div className="max-w-6xl mx-auto space-y-8 bg-background bg-mesh">

          {/* Error banner */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Welcome Header + Period Selector */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-4xl font-bold text-white tracking-tight">
                Welcome back,{' '}
                <span className="text-orange-500">{displayName}</span>
              </h2>
              <span className="text-zinc-500 mt-1">Your command center • All metrics live</span>
            </div>

            {/* Period selector */}
            <div className="m-auto flex bento-card items-center gap-1 bg-zinc-900/50 border border-zinc-800 p-1 rounded-xl">
              {(['7d', '30d', '90d'] as DashboardPeriod[]).map((p) => (
                <button
                  key={p}
                  id={`period-${p}`}
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${period === p
                    ? 'bg-orange-500 text-black'
                    : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                  Last {p}
                </button>
              ))}
            </div>
          </div>

          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Pulse Score Card */}
            <div className="lg:col-span-4 bento-card bg-zinc-900/30 border border-orange-500/20 rounded-[32px] p-8 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-orange-500/5 blur-3xl rounded-full -z-10" />
              <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-8 self-start">⚡ Influence Score</p>

              {loading ? (
                <div className="w-48 h-48 flex items-center justify-center">
                  <Skeleton className="w-full h-full rounded-full" />
                </div>
              ) : (
                <div className="relative w-48 h-48 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90">
                    <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-zinc-800" />
                    <circle
                      cx="96" cy="96" r="88"
                      stroke="currentColor" strokeWidth="12" fill="transparent"
                      strokeDasharray={scoreCircumference}
                      strokeDashoffset={scoreDash}
                      className="text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]"
                      style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                    />
                  </svg>
                  <span className="absolute text-6xl font-black text-white">{pulseScore}</span>
                </div>
              )}

              <div className="mt-8 bg-orange-500/10 text-orange-500 px-4 py-1.5 rounded-full text-xs font-bold"> Top {pulseScore > 80 ? 'Tier 1' : pulseScore > 60 ? 'Tier 2' : 'Tier 3'} Creator</div>

              <div className="grid grid-cols-3  w-full mt-10 pt-8 border-t border-zinc-800/50">
                {loading ? (
                  <>
                    <Skeleton className="h-8 mx-2" />
                    <Skeleton className="h-8 mx-2" />
                    <Skeleton className="h-8 mx-2" />
                  </>
                ) : (
                  <>
                    <StatMini val={score?.engagement_component ?? '—'} label="Engagement" />
                    <StatMini val={score?.growth_component ?? '—'} label="Growth" />
                    <StatMini val={score?.consistency_component ?? '—'} label="Consistency" />
                  </>
                )}
              </div>
            </div>

            {/* Secondary Metrics Grid */}
            <div className="lg:col-span-8 grid grid-cols-2 gap-4">
              {loading ? (
                <>
                  <Skeleton className="rounded-3xl h-32" />
                  <Skeleton className="rounded-3xl h-32" />
                  <Skeleton className="rounded-3xl h-32" />
                  <Skeleton className="rounded-3xl h-32" />
                  <Skeleton className="rounded-3xl h-20 col-span-2" />
                </>
              ) : (
                <>
                  <MetricCard label="Total Audience" val={fmt(totalAudience)} change="+Live" />
                  <MetricCard label="Engagement" val={fmtPct(engagementRate)} change="+Live" />
                  <MetricCard label="Total Views" val={fmt(dashData?.totalViews)} change="+Live" />
                  <MetricCard label="Growth Rate" val={fmtPct(dashData?.growthRate)} change="+Live" />

                  <div className="col-span-2 bg-zinc-900/30 border border-zinc-800/50 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col gap-3">
                      <div className="text-orange-500 font-bold text-2xl">
                        {platforms.length} Platform{platforms.length !== 1 ? 's' : ''} connected
                      </div>
                      <span className="text-[10px] text-zinc-600 uppercase font-black tracking-widest">live data</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => router.push('/creator/social')}
                      className="inline-flex items-center justify-center rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-300 transition hover:bg-orange-500/20"
                    >
                      Connect more social account
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Main Growth Trajectory */}
          <motion.div {...fadeIn(0.05)} className="w-full">
            <GrowthChart data={growth} loading={loading} />
          </motion.div>

          {/* Interaction & Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Engagement History */}
            <div className="lg:col-span-8">
              <EngagementChart data={engagementHistory} loading={loading} />
            </div>

            {/* Sidebar: Influence Velocity */}
            <div className="lg:col-span-4 bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-8 bento-card flex flex-col justify-center">
              <h3 className="font-bold text-white mb-8 uppercase text-[10px] tracking-widest text-zinc-500">Influence Velocity</h3>
              <div className="space-y-8 flex-grow">
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase font-black mb-1">Weekly Momentum</p>
                  <p className="text-3xl font-bold text-white">+{fmtPct(dashData?.growthRate || 0)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase font-black mb-1">Community Health</p>
                  <div className="flex gap-1.5 mt-3">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= 4 ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]' : 'bg-zinc-800'}`} />
                    ))}
                  </div>
                  <p className="text-[9px] text-zinc-500 mt-2 font-bold uppercase">Optimal Performance</p>
                </div>
              </div>
              {/* <button className="mt-10 w-full py-4 rounded-2xl bg-orange-500 text-black text-xs font-bold uppercase tracking-widest hover:bg-orange-400 transition-all">
                Generate Growth Audit
              </button> */}
            </div>
          </div>

          {/* Platform Performance - Full Width Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h3 className="font-bold text-white uppercase text-[10px] tracking-[0.3em] text-zinc-500">Platform Performance</h3>
              <span className="text-[10px] text-zinc-600 font-bold uppercase">{platforms.length} Channels Connected</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-40 rounded-[32px]" />
                ))
              ) : platforms.length > 0 ? (
                platforms.map((p) => (
                  <div 
                    key={p.platformId} 
                    onClick={() => handlePlatformClick(p)} 
                    className="bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-6 bento-card group hover:border-orange-500/30 transition-all cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className="p-3 rounded-2xl bg-zinc-800/50 group-hover:bg-orange-500/10 transition-colors">
                        {PLATFORM_ICONS[p.platform.toLowerCase()]}
                      </div>
                      <ArrowUpRight size={16} className="text-zinc-600 group-hover:text-orange-500 transition-colors" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">{p.platform}</p>
                      <div className="text-2xl font-bold text-white tracking-tight">
                        {fmt(p.metrics?.followers || 0)}
                      </div>
                      <div className="flex items-center gap-2 mt-3">
                        <div className="h-1 flex-1 bg-zinc-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-orange-500" 
                            style={{ width: `${Math.min(p.metrics?.avg_engagement_rate || p.metrics?.engagementRate || 5, 100)}%` }} 
                          />
                        </div>
                        <span className="text-[10px] font-bold text-zinc-500">
                          {fmtPct(p.metrics?.avg_engagement_rate || p.metrics?.engagementRate)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-zinc-600 text-sm px-2 italic">No platforms connected yet.</p>
              )}
            </div>
          </div>

          {/* Heatmap + Top Content */}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6">
            <motion.div
              {...fadeIn(0.24)}
              className="md:col-span-5 bento-card overflow-hidden flex flex-col h-full"
            >
              <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2 font-display">
                <Clock className="h-4 w-4 text-primary" /> Content Heatmap (WAT)
              </h3>
              <div className="overflow-x-auto -mx-2 px-2 touch-manipulation scrollbar-hide flex-grow">
                <div className="min-w-[500px]">
                  {loading ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-[36px_repeat(24,1fr)] gap-0.5 mb-4">
                        <div />
                        {Array.from({ length: 24 }, (_, i) => (
                          <Skeleton key={i} className="h-3 rounded-full" />
                        ))}
                      </div>
                      {Array.from({ length: 6 }, (_, rowIndex) => (
                        <div key={rowIndex} className="grid grid-cols-[36px_repeat(24,1fr)] gap-0.5">
                          <Skeleton className="h-4 w-10 rounded-full" />
                          {Array.from({ length: 24 }, (_, i) => (
                            <Skeleton key={i} className="h-6 rounded-full" />
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : !hasHeatmapContent ? (
                    <div className="rounded-3xl border border-zinc-800/50 bg-zinc-950/80 p-8 text-center text-zinc-500">
                      No published content found for this period. Publish or connect content to populate the heatmap.
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-[36px_repeat(24,1fr)] gap-0.5 mb-1">
                        <div />
                        {Array.from({ length: 24 }, (_, i) => (
                          <div key={i} className="text-[7px] text-muted-foreground text-center">
                            {i % 4 === 0 ? `${i}h` : ""}
                          </div>
                        ))}
                      </div>
                      {heatmapData.map((row) => (
                        <div key={row.day} className="grid grid-cols-[36px_repeat(24,1fr)] gap-0.5">
                          <div className="text-[10px] text-muted-foreground flex items-center">{row.day}</div>
                          {row.hours.map((cell, i) => (
                            <HeatmapCell
                              key={i}
                              value={cell.value}
                              onClick={() => setSelectedHeatmap({ day: row.day, hour: i, value: cell.value, postDate: cell.postDate })}
                            />
                          ))}
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
              {selectedHeatmap && (
                <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[10px] text-primary mt-2 font-medium">
                  📍 {selectedHeatmap.day} {selectedHeatmap.hour}:00 — {selectedHeatmap.value}% engagement
                  {selectedHeatmap.postDate ? ` • ${formatDateTime(selectedHeatmap.postDate)}` : ''}
                </motion.p>
              )}
              <p className="text-[10px] text-muted-foreground mt-2">🔥</p>
            </motion.div>

            {/* Top Content - Occupies 7 columns on desktop */}
            <motion.div
              {...fadeIn(0.26)}
              className="md:col-span-7 bento-card flex flex-col h-full"
            >
              <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2 font-display">
                <Play className="h-4 w-4 text-primary" /> Top Content
              </h3>
              <div className="flex gap-3 overflow-x-auto -mx-2 px-2 scrollbar-hide snap-x snap-mandatory flex-grow">
                {loading ? (
                  Array.from({ length: 3 }, (_, i) => (
                    <div key={i} className="min-w-[200px] md:min-w-[220px] snap-center shrink-0">
                      <Skeleton className="h-40 rounded-3xl mb-3" />
                      <Skeleton className="h-5 w-32 rounded-full mb-2" />
                      <Skeleton className="h-4 w-24 rounded-full" />
                    </div>
                  ))
                ) : topContentItems.length === 0 ? (
                  <div className="min-w-full rounded-3xl border border-zinc-800/50 bg-zinc-950/80 p-8 text-center text-zinc-500">
                    No top content found yet. Publish or connect content to surface your best performing posts.
                  </div>
                ) : (
                  topContentItems.map((c: TopContentItem, i: number) => {
                    const item = {
                      title: c.title,
                      type: `${c.platform} • ${c.content_type}`,
                      views: typeof c.views === 'number' ? c.views.toLocaleString() : c.views,
                      roi: c.likes != null ? `${Number(c.likes).toLocaleString()} likes` : '— likes',
                      thumbnail: c.thumbnail_url || `https://via.placeholder.com/300x169?text=${encodeURIComponent(c.title)}`,
                    };
                    return (
                      <div
                        key={i}
                        className="min-w-[200px] md:min-w-[220px] snap-center shrink-0 group cursor-pointer"
                        onClick={() => setSelectedTopContent(c)}
                      >
                        <div className="relative aspect-video rounded-2xl overflow-hidden mb-2">
                          <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                          <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[10px] text-foreground font-semibold bg-background/60 backdrop-blur-sm rounded-lg px-2 py-0.5">
                            <Eye className="h-3 w-3" /> {item.views}
                          </div>
                          <div className="absolute top-2 right-2 text-[10px] font-bold text-primary bg-background/60 backdrop-blur-sm rounded-lg px-2 py-0.5">
                            {item.roi}
                          </div>
                        </div>
                        <div className="text-xs font-medium text-foreground truncate">{item.title}</div>
                        <div className="text-[10px] text-muted-foreground">{item.type}</div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>
          {/* Content Detail Modal */}
          {selectedTopContent && (
            <ContentDetailModal 
              contentId={selectedTopContent.id} 
              onClose={() => setSelectedTopContent(null)} 
            />
          )}

          {/* Platform Detail Modal */}
          {selectedPlatform && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
              <div className="w-full max-w-2xl rounded-3xl border border-zinc-800/80 bg-zinc-950 shadow-2xl overflow-hidden">
                <div className="flex items-start justify-between gap-4 border-b border-zinc-800/60 px-6 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-900 flex items-center justify-center">
                      {PLATFORM_ICONS[selectedPlatform.platform.toLowerCase()]}
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Platform Breakdown</p>
                      <h3 className="text-xl font-bold text-white capitalize">{selectedPlatform.platform}</h3>
                    </div>
                  </div>
                  <button onClick={() => setSelectedPlatform(null)} className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white">Close</button>
                </div>
                <div className="p-6">
                  {loadingPlatform ? (
                    <div className="space-y-4">
                      <Skeleton className="h-20 w-full rounded-2xl" />
                      <Skeleton className="h-40 w-full rounded-2xl" />
                    </div>
                  ) : platformDetail ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                          <p className="text-[10px] text-zinc-500 uppercase font-black">Followers</p>
                          <p className="text-lg font-bold">{fmt(platformDetail.metrics?.followers || platformDetail.followers || (Array.isArray(platformDetail) ? platformDetail[0]?.metrics?.followers : null))}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                          <p className="text-[10px] text-zinc-500 uppercase font-black">Engagement</p>
                          <p className="text-lg font-bold">{fmtPct(platformDetail.metrics?.avg_engagement_rate || platformDetail.metrics?.engagementRate || platformDetail.avg_engagement_rate || (Array.isArray(platformDetail) ? platformDetail[0]?.metrics?.avg_engagement_rate : null))}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                          <p className="text-[10px] text-zinc-500 uppercase font-black">Growth Rate</p>
                          <p className="text-lg font-bold">+{fmtPct(platformDetail.metrics?.growth_rate || platformDetail.growthRate || (Array.isArray(platformDetail) ? platformDetail[0]?.metrics?.growth_rate : null))}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                          <p className="text-[10px] text-zinc-500 uppercase font-black">Total Views</p>
                          <p className="text-lg font-bold">{fmt(platformDetail.metrics?.total_views || platformDetail.metrics?.avg_views || platformDetail.total_views || (Array.isArray(platformDetail) ? platformDetail[0]?.metrics?.total_views : null))}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                          <p className="text-[10px] text-zinc-500 uppercase font-black">Total Posts</p>
                          <p className="text-lg font-bold">{fmt(platformDetail.metrics?.total_posts || platformDetail.totalPosts || (Array.isArray(platformDetail) ? platformDetail[0]?.metrics?.total_posts : null))}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                          <p className="text-[10px] text-zinc-500 uppercase font-black">Following</p>
                          <p className="text-lg font-bold">{fmt(platformDetail.metrics?.following || platformDetail.following || (Array.isArray(platformDetail) ? platformDetail[0]?.metrics?.following : null))}</p>
                        </div>
                      </div>
                      <div className="rounded-2xl bg-orange-500/5 border border-orange-500/20 p-4">
                        <h4 className="text-xs font-bold text-orange-500 uppercase mb-3">Top Topics & Sentiment</h4>
                        <div className="flex flex-wrap gap-2">
                          {(platformDetail.topTopics || platformDetail.metrics?.top_topics || (Array.isArray(platformDetail) ? platformDetail[0]?.metrics?.top_topics : null))?.map((t: string) => (
                            <span key={t} className="px-3 py-1 rounded-full bg-zinc-900 text-[10px] text-zinc-400 border border-zinc-800">{t}</span>
                          )) || <p className="text-xs text-zinc-600 italic">No topic data available.</p>}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-zinc-600">Failed to load platform insights.</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </DashboardLayout>
    </>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetricCard({ label, val, change, isMoney = false }: { label: string; val: string; change: string; isMoney?: boolean }) {
  void isMoney;
  return (
    <div className="bg-zinc-900/30 border bento-card border-zinc-800/50 rounded-3xl p-6 hover:border-zinc-700 transition-all">
      <div className="flex justify-between items-start mb-4">
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">{label}</p>
        <span className="text-orange-500 text-xs font-bold flex items-center gap-0.5">
          <ArrowUpRight size={12} /> {change}
        </span>
      </div>
      <div className="text-2xl md:text-3xl font-bold text-white tracking-tight">{val}</div>
    </div>
  );
}

function StatMini({ val, label }: { val: number | string | null; label: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-lg font-bold text-white">{val ?? '—'}</span>
      <span className="text-[9px] uppercase font-bold text-zinc-600">{label}</span>
    </div>
  );
}

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  youtube: <FaYoutube className="fill-red-500 text-red-500" size={16} />,
  instagram: <FaInstagram className="text-red-500" size={16} />,
  tiktok: <FaTiktok className="text-cyan-600" size={16} />,
  twitter: <FaXTwitter className="text-blue-800" size={16} />,
  spotify: <FaSpotify className="text-green-500" size={16} />,
  facebook: <FaFacebook className="text-blue-600" size={16} />,
};

function PlatformItem({
  platform,
  followers,
  engagementRate,
  totalPosts,
  totalViews,
  growthRate,
  isClickable = false,
}: {
  platform: string;
  followers: number | string | null;
  engagementRate: number | string | null;
  totalPosts: number | string | null;
  totalViews: number | string | null;
  growthRate: number | string | null;
  isClickable?: boolean;
}) {
  const key = platform.toLowerCase();
  const icon = PLATFORM_ICONS[key] ?? <Circle className="text-zinc-500" size={16} />;
  const followerText = followers == null ? '—' : fmt(followers);
  const engagementText = engagementRate == null ? '—' : fmtPct(engagementRate);
  const postsText = totalPosts == null ? '—' : fmt(totalPosts);
  const viewsText = totalViews == null ? '—' : fmt(totalViews);
  const growthText = growthRate == null ? '—' : fmtPct(growthRate);

  return (
    <div className={cn(
      "rounded-3xl border border-zinc-800/70 bg-zinc-900/80 p-4 flex flex-col gap-3 transition-all",
      isClickable && "hover:border-orange-500/50 hover:bg-zinc-900"
    )}>
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-zinc-800/50 flex items-center justify-center">
          {icon}
        </div>
        <div>
          <p className="text-sm font-bold text-white capitalize">{platform}</p>
          <p className="text-xs text-zinc-500">{followerText} • {engagementText}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
        <div className="flex items-center gap-2 rounded-2xl bg-zinc-950/80 px-3 py-2">
          <Users size={14} className="text-zinc-400" />
          <span>{followerText}</span>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-zinc-950/80 px-3 py-2">
          <FileText size={14} className="text-zinc-400" />
          <span>{postsText}</span>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-zinc-950/80 px-3 py-2">
          <Eye size={14} className="text-zinc-400" />
          <span>{viewsText}</span>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-zinc-950/80 px-3 py-2">
          <TrendingUp size={14} className="text-zinc-400" />
          <span>{growthText}</span>
        </div>
      </div>
    </div>
  );
}