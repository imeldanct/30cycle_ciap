'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'framer-motion';
import { fadeIn } from '@/src/lib/utils';
import { ChartSkeleton } from '@/src/components/StateBlock';

interface EngagementPoint {
  date: string;
  platform: string;
  avgEngagementRate: number | null;
}

interface EngagementChartProps {
  data: EngagementPoint[];
  loading?: boolean;
}

const PLATFORM_COLORS: Record<string, string> = {
  instagram: '#e4408f',
  tiktok: '#000000',
  twitter: '#1da1f2',
  youtube: '#ff0000',
  spotify: '#1ed760',
  facebook: '#1877f2',
};

function buildChartData(data: EngagementPoint[]) {
  const dates = Array.from(new Set(data.map((item) => item.date.substring(0, 10))))
    .filter(Boolean)
    .sort();

  const platformSet = new Set(data.map((item) => item.platform));
  const platforms = Array.from(platformSet).sort();

  return dates.map((date) => {
    const row: Record<string, string | number | null> = { date };
    platforms.forEach((platform) => {
      row[platform] = null;
    });

    data.forEach((item) => {
      const key = item.date.substring(0, 10);
      if (key === date) {
        row[item.platform] = item.avgEngagementRate;
      }
    });

    return row;
  });
}

export default function EngagementChart({ data, loading }: EngagementChartProps) {
  if (loading) {
    return <ChartSkeleton title="Engagement History" />;
  }

  const chartData = buildChartData(data);
  const platforms = Array.from(new Set(data.map((item) => item.platform))).sort();

  if (chartData.length === 0 || platforms.length === 0) {
    return (
      <ChartSkeleton
        title="Engagement History"
        description="No engagement data available for this period."
        variant="empty"
      />
    );
  }

  return (
    <motion.div
      {...fadeIn(0.1)}
      className="bg-zinc-900/30 border border-zinc-800/50 rounded-[32px] p-8 bento-card"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="font-bold text-white uppercase text-[10px] tracking-widest text-zinc-500">Engagement History</h3>
          <p className="text-2xl font-bold text-white mt-1">Avg Engagement Rate by Platform</p>
        </div>
      </div>

      <div className="h-60 w-full">
        {chartData.length > 0 && platforms.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#71717a', fontSize: 10 }}
                tickFormatter={(value) => String(value).substring(5)}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#71717a', fontSize: 10 }}
                domain={[0, 'dataMax + 1']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#09090b',
                  border: '1px solid #27272a',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                itemStyle={{ color: '#f97316' }}
              />
              <Legend wrapperStyle={{ paddingBottom: 8 }} />
              {platforms.map((platform) => (
                <Bar
                  key={platform}
                  dataKey={platform}
                  name={platform.charAt(0).toUpperCase() + platform.slice(1)}
                  fill={PLATFORM_COLORS[platform] ?? '#8884d8'}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
            No engagement data available for this period.
          </div>
        )}
      </div>
    </motion.div>
  );
}
