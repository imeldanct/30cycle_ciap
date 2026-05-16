"use client";

import {
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import { Clock, Play } from 'lucide-react';
import type { GrowthPoint } from "@/src/features/auth/auth.types";
import { ChartSkeleton } from "@/src/components/StateBlock";

interface GrowthChartProps {
  /** Real data from GET /dashboard/growth */
  data?: GrowthPoint[];
  loading?: boolean;
}

function formatWeekLabel(value: string | number | Date | undefined): string {
  if (value === undefined || value === null) return '—';
  const date = typeof value === 'string' || typeof value === 'number' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function normalise(raw: GrowthPoint[]): Array<{ week: string; followers: number; engagement: number }> {
  return raw.map((pt: GrowthPoint) => {
    const followers = Number(pt.followers ?? 0);
    const engagement = Number(pt.engagement ?? pt.views ?? 0);

    return {
      week: pt.week ?? pt.label ?? formatWeekLabel(pt.date),
      followers: Number.isNaN(followers) ? 0 : followers,
      engagement: Number.isNaN(engagement) ? 0 : engagement,
    };
  });
}

export default function GrowthChart({ data, loading }: GrowthChartProps) {
  const chartData = data && data.length > 0 ? normalise(data) : [];
  const hasData = chartData.length > 0;

  if (loading) {
    return <ChartSkeleton title="Growth Trajectory" />;
  }

  if (!hasData) {
    return (
      <ChartSkeleton
        title="Growth Trajectory"
        description="No growth data available yet. Connect your platforms and refresh when snapshots are ready."
        variant="empty"
      />
    );
  }

  return (
    <div className="bento-card bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-8 min-h-[400px]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-zinc-400 uppercase tracking-[0.18em] text-[10px]">Growth Trajectory</p>
          <h2 className="text-zinc-400 uppercase tracking-[0.18em] ">Live follower growth</h2>
        </div>
        {hasData && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-orange-500 bg-orange-500/10 border border-orange-500/20 px-2 py-1 rounded-full">
            Live
          </span>
        )}
      </div>

      <div className="h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="followersGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#eab308" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#eab308" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="week" stroke="#71717a" tick={{ fontSize: 12, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-zinc-950 bento-card border border-zinc-800 rounded-2xl p-3 text-sm text-white">
                      <div className="text-zinc-400 text-xs mb-2">{label}</div>
                      {payload.map((entry, index) => (
                        <div key={index} className="flex items-center justify-between gap-4 text-[13px]">
                          <span className="capitalize text-yellow-500">{entry.name}</span>
                          <span className="font-semibold text-orange-500">{Number(entry.value).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
            />

            <Area
              type="monotone"
              dataKey="followers"
              name="Followers"
              stroke="#f97316"
              fill="url(#followersGradient)"
              strokeWidth={2.5}
              dot={true}
            />
            <Area
              type="monotone"
              dataKey="engagement"
              name="Views"
              stroke="#eab308"
              fill="url(#viewsGradient)"
              strokeWidth={2.5}
              dot={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}


// ─── HeatMap ──────────────────────────────────────────────────────────────────

const MOCK_TOP_CONTENT = [
  { id: 1, title: 'Lagos Tech Week VLOG', platform: 'YouTube • Video', views: '120K', revenue: '₦2.4M' },
  { id: 2, title: 'How to pitch to investors', platform: 'Instagram • Reel', views: '45K', revenue: '₦800K' },
  { id: 3, title: 'Day in the life of a dev', platform: 'TikTok • Video', views: '80K', revenue: '₦1.6M' },
];

export const HeatMap = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getIntensity = (day: string, hour: number) => {
    if (day === 'Fri' && hour >= 18 && hour <= 20) return 1;
    if (hour < 8) return 0.1;
    return Math.random() * 0.6 + 0.3;
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 text-white font-sans">
      {/* Left: Heatmap */}
      <div className="flex-1 bg-[#141414] rounded-3xl p-8 border border-white/5">
        <div className="flex items-center gap-3 mb-8">
          <Clock className="text-orange-500 w-6 h-6" />
          <h2 className="text-xl font-semibold text-gray-200">Content Heatmap (WAT)</h2>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[500px]">
            <div className="flex ml-12 mb-2 text-xs text-gray-500">
              <span className="w-1/6 text-left">0h</span>
              <span className="w-1/6 text-center">4h</span>
              <span className="w-1/6 text-center">8h</span>
              <span className="w-1/6 text-center">12h</span>
              <span className="w-1/6 text-right">16h</span>
            </div>
            {days.map((day) => (
              <div key={day} className="flex items-center gap-4 mb-2">
                <span className="w-8 text-xs text-gray-400">{day}</span>
                <div className="flex gap-2 flex-1">
                  {hours.slice(0, 18).map((hour) => (
                    <div
                      key={hour}
                      className="w-4 h-4 rounded-full bg-orange-500"
                      style={{ opacity: getIntensity(day, hour) }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <p className="text-orange-500 text-sm flex items-center gap-2">📍 Best posting: Fri 6–8PM WAT</p>
          <p className="text-gray-300 text-sm flex items-center gap-2">🔥 Peak: Friday evenings</p>
        </div>
      </div>

      {/* Right: Top Content */}
      <div className="flex-1 bg-[#141414] rounded-3xl p-8 border border-white/5">
        <div className="flex items-center gap-3 mb-8">
          <Play className="text-orange-500 w-6 h-6" />
          <h2 className="text-xl font-semibold text-gray-200">Top Content</h2>
        </div>

        <div className="space-y-4">
          {MOCK_TOP_CONTENT.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
              <div className="flex items-center gap-5">
                <div className="w-10 h-10 rounded-full bg-[#1e1e1e] flex items-center justify-center text-orange-500 font-bold border border-white/10">
                  {item.id}
                </div>
                <div>
                  <h3 className="font-medium text-gray-100">{item.title}</h3>
                  <p className="text-sm text-gray-500">{item.platform}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-100">{item.views} views</p>
                <p className="text-xs text-orange-500 font-medium">{item.revenue}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
