'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart as RPieChart, Pie, Cell } from 'recharts';
import DashboardLayout from '@/src/components/layout/Navbar';
import { creatorNav } from '@/src/config/data';
import { MapPin, BarChart3, PieChart, Users2, Users, Music4, Camera, Play } from 'lucide-react';
import { analyticsApi, dashboardApi } from '@/src/lib/apiEndpoints';
import { PlatformMetric } from '@/src/features/auth/auth.types';
import { EmptyStatePanel } from '@/src/components/StateBlock';
import { Button } from '@/src/components/layout/Button';


// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-zinc-800/60 rounded-lg ${className}`} />;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function fmt(n: number | string | undefined | null): string {
  if (n === null || n === undefined) return '—';
  const num = typeof n === 'string' ? parseFloat(n) : n;
  if (isNaN(num)) return String(n);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(Math.round(num));
}

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: 'easeOut', delay },
});

// Transform merged audience data into location format
function transformLocations(mergedData: any): Array<{ city: string; percentage: number }> {
  if (!mergedData?.location_distribution) return [];
  return Object.entries(mergedData.location_distribution)
    .map(([city, percentage]) => ({
      city,
      percentage: Math.round(Number(percentage) * 100)
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 6);
}

// Transform merged audience data into age-gender format
function transformAgeGender(mergedData: any): Array<{ age: string; male: number; female: number }> {
  if (!mergedData?.age_distribution || !mergedData?.gender_distribution) return [];

  const ageDist = mergedData.age_distribution;
  const genderDist = mergedData.gender_distribution;

  const totalMale = Number(genderDist.male ?? 0) * 100;
  const totalFemale = Number(genderDist.female ?? 0) * 100;

  return Object.entries(ageDist)
    .map(([age, percentage]) => {
      const pct = Number(percentage);
      return {
        age,
        male: Math.round(totalMale * pct),
        female: Math.round(totalFemale * pct),
      };
    })
    .sort((a, b) => a.age.localeCompare(b.age));
}

// Transform merged audience data into interests format
function transformInterests(mergedData: any): string[] {
  return mergedData?.interest_tags || [];
}

// Platform follower split for donut chart
function buildFollowerBreakdown(platforms: PlatformMetric[]): Array<{ platform: string; followers: number; color: string }> {
  const COLORS: Record<string, string> = {
    instagram: '#f97316',
    youtube: '#fb923c',
    tiktok: '#71717a',
    twitter: '#38bdf8',
    spotify: '#4ade80',
  };

  return platforms
    .map((p) => {
      const followers = typeof p.metrics?.followers === 'string' ? parseFloat(p.metrics.followers) : (p.metrics?.followers ?? 0);
      return {
        platform: p.platform,
        followers,
        color: COLORS[p.platform.toLowerCase()] || '#71717a',
      };
    })
    .filter((p) => p.followers > 0)
    .sort((a, b) => b.followers - a.followers);
}

export default function AudienceIntelPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [platforms, setPlatforms] = useState<PlatformMetric[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlatformId, setSelectedPlatformId] = useState<string | null>(null);
  const [platformAudience, setPlatformAudience] = useState<any>(null);
  const [loadingPlatform, setLoadingPlatform] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [audienceRes, platformsRes] = await Promise.all([
      analyticsApi.audience(),
      dashboardApi.platforms(),
    ]);
    if (audienceRes.success) {
      setData(audienceRes.data);
      console.log('Audience data:', audienceRes.data);
    } else {
      setError(audienceRes.message ?? 'Could not load audience data.');
    }
    if (platformsRes.success && Array.isArray(platformsRes.data)) {
      setPlatforms(platformsRes.data);
    }
    setLoading(false);
  }, []);

  const loadPlatformAudience = async (platformId: string) => {
    setSelectedPlatformId(platformId);
    setLoadingPlatform(true);
    try {
      const res = await analyticsApi.audiencePlatform(platformId);
      if (res.success) {
        setPlatformAudience(res.data);
      }
    } catch (err) {
      console.error('Failed to load platform audience:', err);
    } finally {
      setLoadingPlatform(false);
    }
  };

  useEffect(() => { load(); }, [load]);

  // Transform the data into the expected formats
  const displayData = selectedPlatformId && platformAudience ? platformAudience : data;
  const locations = displayData ? transformLocations(displayData) : [];
  const ageGenderData = displayData ? transformAgeGender(displayData) : [];
  const interests = displayData ? transformInterests(displayData) : [];
  const followerBreakdown = platforms.length > 0 ? buildFollowerBreakdown(platforms) : [];

  const totalFollowers = followerBreakdown.reduce((sum, p) => sum + p.followers, 0);
  const totalLabel = fmt(totalFollowers) ?? '—';
  const isLive = !loading && data && (locations.length > 0 || ageGenderData.length > 0 || interests.length > 0);
  const showConnectState = !loading && (platforms.length === 0 || !data);

  return (
    <DashboardLayout navConfig={creatorNav}>
      <div className="max-w-6xl mx-auto space-y-6 pb-10 --color-background">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              Audience <span className="text-orange-500 font-medium italic">Insights</span>
            </h2>
            <p className="text-zinc-500 mt-1 flex items-center gap-2">
              {selectedPlatformId ? (
                <>
                  <button onClick={() => { setSelectedPlatformId(null); setPlatformAudience(null); }} className="text-orange-500 hover:underline">Global Audience</button>
                  <span className="text-zinc-700">/</span>
                  <span className="text-zinc-300 capitalize">{selectedPlatformId} Specific</span>
                </>
              ) : (
                <>Understand who&apos;s watching •{' '}</>
              )}
              <span className="text-zinc-300 font-semibold">
                {isLive ? `${totalLabel} total` : 'Not connected'}
              </span>
            </p>
          </div>
          {isLive && (
            <span className="self-start text-[10px] font-bold uppercase tracking-widest text-orange-500 bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full">
              Live Data
            </span>
          )}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4 text-red-400 text-sm">
            {error}
          </div>
        )}



        {showConnectState ? (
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
                <h2 className="text-2xl font-semibold text-foreground font-display">Your audience is waiting to be discovered.</h2>
                <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                  Connect Instagram, TikTok, and YouTube to unlock live location, age, gender, and follower mix data for this screen.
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
              icon={Users}
              title="No audience data available"
              description="Once accounts are connected, audience intelligence cards will fill with locations, platform breakdowns, and interests without changing this layout."
              primaryAction={{ label: "Connect social accounts", onClick: () => router.push('/creator/social') }}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Top Locations */}
            <div className="lg:col-span-7 bento-card bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-8">
              <div className="flex items-center gap-2 mb-8 text-orange-500">
                <MapPin size={18} />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">Top Locations</span>
              </div>
              {loading ? (
                <div className="space-y-6">
                  {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8" />)}
                </div>
              ) : (
                <div className="space-y-6">
                  {locations.map((l) => (
                    <LocationRow key={l.city} city={l.city} percentage={l.percentage} />
                  ))}
                </div>
              )}
            </div>

            <motion.div {...fadeIn(0.1)} className="md:col-span-6 lg:col-span-5 bento-card">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2 font-display">
                <BarChart3 className="h-4 w-4 text-primary" /> Age & Gender
              </h3>
              <div className="flex items-center gap-4 mb-3">
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-sm" style={{ background: 'hsl(var(--primary))' }} />
                  <span className="text-[10px] text-muted-foreground">Male</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-sm" style={{ background: 'hsl(var(--secondary))' }} />
                  <span className="text-[10px] text-muted-foreground">Female</span>
                </div>
              </div>
              {loading ? (
                <Skeleton className="h-52 w-full" />
              ) : (
                <div className="h-52 touch-manipulation">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ageGenderData} barGap={2}>
                      <XAxis dataKey="age" tick={{ fill: 'hsl(0, 0%, 63%)', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{ background: 'hsl(0, 0%, 8%)', border: '1px solid hsl(0, 0%, 20%)', borderRadius: '16px', fontSize: '11px' }}
                        formatter={(value, name) => [`${value ?? 0}%`, name === 'male' ? 'Male' : 'Female']}
                      />
                      <Bar dataKey="male" radius={[6, 6, 0, 0]} fill="hsl(30, 100%, 50%)" />
                      <Bar dataKey="female" radius={[6, 6, 0, 0]} fill="hsl(42, 100%, 54%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </motion.div>

            {/* Follower Breakdown */}
            <motion.div {...fadeIn(0.15)} className="md:col-span-5 bento-card">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2 font-display">
                <PieChart className="h-4 w-4 text-primary" /> Follower Breakdown
              </h3>
              {loading ? (
                <Skeleton className="h-56 w-full" />
              ) : (
                <>
                  <div className="h-56 touch-manipulation flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <RPieChart>
                        <Pie 
                          data={followerBreakdown} 
                          cx="50%" 
                          cy="50%" 
                          innerRadius={55} 
                          outerRadius={85} 
                          paddingAngle={3} 
                          dataKey="followers" 
                          stroke="none"
                          onClick={(data) => loadPlatformAudience((data as unknown as { platform: string }).platform.toLowerCase())}
                          className="cursor-pointer"
                        >
                          {followerBreakdown.map((entry, idx) => (
                            <Cell 
                              key={idx} 
                              fill={entry.color} 
                              stroke={selectedPlatformId === entry.platform.toLowerCase() ? '#fff' : 'none'}
                              strokeWidth={2}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'hsl(0, 0%, 8%)', border: '1px solid hsl(0, 0%, 20%)', borderRadius: '16px', fontSize: '11px' }}
                          formatter={(value) => [`${fmt(Number(value ?? 0))}`, "Followers"]}
                        />
                      </RPieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-2 flex-wrap">
                    {followerBreakdown.map((p) => (
                      <button 
                        key={p.platform} 
                        onClick={() => loadPlatformAudience(p.platform.toLowerCase())}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all ${selectedPlatformId === p.platform.toLowerCase() ? 'bg-zinc-800' : 'hover:bg-zinc-900'}`}
                      >
                        <div className="h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} />
                        <span className="text-[10px] text-muted-foreground">{p.platform}</span>
                        <span className="text-[10px] font-semibold text-foreground">{Math.round((p.followers / totalFollowers) * 100)}%</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </motion.div>

            {/* Audience Interests */}
            <div className="lg:col-span-7 bg-zinc-900/30 border bento-card border-zinc-800/50 rounded-[32px] p-8">
              <div className="flex items-center gap-2 mb-8 text-orange-500">
                <Users2 size={18} />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">Audience Interests</span>
              </div>
              {loading ? (
                <div className="flex flex-wrap gap-3">
                  {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-9 w-24 rounded-full" />)}
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-3 mb-10">
                    {interests.map((tag) => (
                      <div key={tag} className="px-5 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm font-medium hover:border-orange-500/50 hover:text-white transition-all cursor-default">
                        {tag}
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                    Based on content interaction patterns across all platforms
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function LocationRow({ city, percentage }: { city: string; percentage: number }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm font-bold">
        <span className="text-zinc-200">{city}</span>
        <span className="text-orange-500">{percentage}%</span>
      </div>
      <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
        <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
