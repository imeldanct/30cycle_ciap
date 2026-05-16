"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { smeNav } from "@/src/config/data";
import { Target, BarChart3, ArrowUpRight, TrendingUp, Zap, Users, ClipboardList } from "lucide-react";
import { fmt } from "@/src/lib/utils";

import { PieChart as Cell, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from "recharts";
import DashboardLayout from "@/src/components/layout/Navbar";
import { Skeleton } from "@/src/components/layout/skeleton";
import { smeApi } from "@/src/lib/apiEndpoints";
import type { SmeCampaign, SmeMetricResult, SmeForecastResult, SmeRecommendation } from "@/src/features/sme/sme.types";

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.5 },
});

const RoiAnalytics = () => {
  const [campaigns, setCampaigns] = useState<SmeCampaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<SmeCampaign | null>(null);
  const [metrics, setMetrics] = useState<SmeMetricResult | null>(null);
  const [forecast, setForecast] = useState<SmeForecastResult | null>(null);
  const [recommendations, setRecommendations] = useState<SmeRecommendation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isForecastLoading, setIsForecastLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [campaignRes, recommendationsRes] = await Promise.all([smeApi.listCampaigns(), smeApi.recommendations()]);
        if (campaignRes.success && Array.isArray(campaignRes.data)) {
          setCampaigns(campaignRes.data);
          setSelectedCampaign((prev) => prev ?? (campaignRes.data.length > 0 ? campaignRes.data[0] : null));
        }
        if (recommendationsRes.success) {
          const recommendationItems = recommendationsRes.data ?? [];
          setRecommendations(recommendationItems);
          const ids = recommendationItems.slice(0, 3).map((item) => item.creator.id);
          if (ids.length) {
            setIsForecastLoading(true);
            const forecastRes = await smeApi.forecast({ budget: 1000000, creatorIds: ids });
            if (forecastRes.success) setForecast(forecastRes.data);
          }
        }
      } catch {
        setError('Unable to load ROI data.');
      } finally {
        setIsForecastLoading(false);
        setIsLoading(false);
      }
    };
    void loadData();
  }, []);

  useEffect(() => {
    const loadMetrics = async () => {
      if (!selectedCampaign) return;
      try {
        const metricsRes = await smeApi.getMetrics(selectedCampaign.id);
        if (metricsRes.success) setMetrics(metricsRes.data);
      } catch {
        setError('Unable to fetch campaign metrics.');
      }
    };
    loadMetrics();
  }, [selectedCampaign]);

  const campaignReachDataWithForecast = forecast
    ? [{ month: 'Forecast', reach: forecast.predictedReach }]
    : [];

  return (
    <DashboardLayout navConfig={smeNav}>
      <div className="flex min-h-screen bg-background bg-mesh">
        <main className="flex-1 p-4 md:p-6 overflow-auto pb-24 md:pb-6">
          <motion.div {...fadeIn()} className="mb-6 flex flex-col gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display">
                <span className="text-gradient-brand">ROI</span> Analytics
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">Campaign performance across Nigeria</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Selected campaign: {selectedCampaign?.name ?? 'None'}</div>
                {selectedCampaign ? (
                  <div className="text-[10px] text-muted-foreground mt-1">Goal: {selectedCampaign.goal ?? 'Not set'} • Status: {selectedCampaign.status}</div>
                ) : null}
              </div>
              <div className="flex items-center gap-3">
                <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Campaign</label>
                <select value={selectedCampaign?.id ?? ""} onChange={(e) => {
                  const campaign = campaigns.find((item) => item.id === e.target.value) ?? null;
                  setSelectedCampaign(campaign);
                }} className="rounded-2xl border border-border/50 bg-card/60 px-3 py-2 text-sm text-foreground">
                  {campaigns.length === 0 ? <option value="">No campaigns</option> : null}
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>{campaign.name}</option>
                  ))}
                </select>
              </div>
            </div>
            {error ? <div className="text-sm text-destructive">{error}</div> : null}
          </motion.div>

          <div className="flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-4">
            {/* Forecast Section */}
            <div className="md:col-span-12">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-4 px-1 font-display">Campaign Forecast (Prediction)</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "Predicted Reach", value: forecast?.predictedReach ? fmt(forecast.predictedReach) : "—", icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
                  { label: "Predicted Engagement", value: forecast?.predictedEngagement ? fmt(forecast.predictedEngagement) : "—", icon: Zap, color: "text-amber-400", bg: "bg-amber-400/10" },
                  { label: "Predicted Conversions", value: forecast?.predictedConversions ? fmt(forecast.predictedConversions) : "—", icon: Target, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                ].map((item, i) => (
                  <motion.div key={item.label} {...fadeIn(0.1 + i * 0.1)} className="bento-card relative overflow-hidden group border-primary/20">
                    <div className={`absolute top-0 right-0 w-32 h-32 ${item.bg} blur-3xl -mr-16 -mt-16 rounded-full group-hover:scale-110 transition-transform`} />
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`h-10 w-10 rounded-2xl ${item.bg} flex items-center justify-center`}>
                          <item.icon className={`h-5 w-5 ${item.color}`} />
                        </div>
                        <div className="text-xs font-semibold text-muted-foreground uppercase">{item.label}</div>
                      </div>
                      <div className="text-3xl font-bold text-foreground font-display">{item.value}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* KPIs */}
            <div className="md:col-span-12 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                {
                  label: "Total Campaigns",
                  value: campaigns.length ? campaigns.length.toString() : "0",
                  change: "+6 this month",
                  icon: ClipboardList,
                },
                {
                  label: "Avg ROI",
                  value: metrics?.roi != null ? `${Number(metrics.roi).toFixed(1)}x` : "—",
                  change: metrics ? "+0.4x vs Q3" : "—",
                  icon: TrendingUp,
                },
                {
                  label: "Total Spend",
                  value: metrics?.budget != null ? `₦${Number(metrics.budget).toLocaleString()}` : selectedCampaign?.budget ? `₦${Number(selectedCampaign.budget).toLocaleString()}` : "—",
                  change: "+34% YoY",
                  icon: BarChart3,
                },
                {
                  label: "Conversions",
                  value: metrics?.total_conversions ? Number(metrics.total_conversions).toLocaleString() : "—",
                  change: metrics ? "+18% this month" : "—",
                  icon: ArrowUpRight,
                },
              ].map((kpi, i) => (
                <motion.div key={kpi.label} {...fadeIn(0.3 + i * 0.05)} className="bento-card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="h-9 w-9 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <kpi.icon className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-8 w-24 rounded-lg mt-1 mb-2" />
                  ) : (
                    <div className="text-xl font-bold text-foreground">{kpi.value}</div>
                  )}
                  <div className="text-[10px] text-muted-foreground mt-0.5">{kpi.label}</div>
                </motion.div>
              ))}
            </div>


            {/* Glowing Actual Performance Chart */}
            <motion.div {...fadeIn(0.4)} className="md:col-span-8 bento-card p-0 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 flex gap-2">
                <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-primary" /><span className="text-[10px] text-muted-foreground">Clicks</span></div>
                <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-secondary" /><span className="text-[10px] text-muted-foreground">Conv.</span></div>
              </div>
              <h3 className="text-sm font-semibold text-muted-foreground px-4 pt-4 md:px-6 md:pt-6 mb-3 font-display uppercase tracking-widest">
                Actual Performance (Live)
              </h3>
              <div className="h-64 px-4 pb-4">
                {metrics ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { name: 'Start', clicks: 0, conv: 0 },
                      { name: 'Week 1', clicks: Number(metrics.total_clicks) * 0.2, conv: Number(metrics.total_conversions) * 0.1 },
                      { name: 'Week 2', clicks: Number(metrics.total_clicks) * 0.5, conv: Number(metrics.total_conversions) * 0.4 },
                      { name: 'Week 3', clicks: Number(metrics.total_clicks) * 0.8, conv: Number(metrics.total_conversions) * 0.7 },
                      { name: 'Live', clicks: Number(metrics.total_clicks), conv: Number(metrics.total_conversions) },
                    ]}>
                      <defs>
                        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                        <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(30, 100%, 50%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(30, 100%, 50%)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(16, 100%, 50%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(16, 100%, 50%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" tick={{ fill: "hsl(0, 0%, 63%)", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ background: "hsl(0, 0%, 8%)", border: "1px solid hsl(0, 0%, 20%)", borderRadius: "16px", fontSize: "11px" }} />
                      <Area type="monotone" dataKey="clicks" stroke="#f97316" fillOpacity={1} fill="url(#colorClicks)" strokeWidth={3} filter="url(#glow)" />
                      <Area type="monotone" dataKey="conv" stroke="#ea580c" fillOpacity={1} fill="url(#colorConv)" strokeWidth={3} filter="url(#glow)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground border-2 border-dashed border-border/20 rounded-2xl">
                    Select a campaign to view live performance data
                  </div>
                )}
              </div>
            </motion.div>


            {/* Sentiment Analysis */}
            {/* <motion.div {...fadeIn(0.2)} className="md:col-span-5 bento-card">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2 font-display">
                <MessageCircle className="h-4 w-4 text-primary" /> Sentiment Analysis
              </h3>
              <div className="h-48 touch-manipulation flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RPieChart>
                    <Pie data={campaignSentiment} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value" stroke="none">
                      {campaignSentiment.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "hsl(0, 0%, 8%)", border: "1px solid hsl(0, 0%, 20%)", borderRadius: "16px", fontSize: "11px" }}
                      formatter={(value: number) => [`${value}%`, ""]}
                    />
                  </RPieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-4 mt-2">
                {campaignSentiment.map((s) => (
                  <div key={s.name} className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
                    <span className="text-[10px] text-muted-foreground">{s.name}</span>
                    <span className="text-[10px] font-semibold text-foreground">{s.value}%</span>
                  </div>
                ))}
              </div>
            </motion.div> */}

            {/* Creator Performance Table */}
            <motion.div {...fadeIn(0.5)} className="md:col-span-12 bento-card p-0 overflow-hidden">
              <div className="flex items-center justify-between p-4 md:p-6 border-b border-border/20">
                <div>
                  <h3 className="text-sm font-semibold text-foreground font-display uppercase tracking-widest">Creator Performance</h3>
                  <p className="text-[10px] text-muted-foreground mt-1">Specific impact attributed to each creator in {selectedCampaign?.name || "this campaign"}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] text-primary font-bold">{metrics?.creators.length || 0} CREATORS</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-muted/10">
                      <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Creator</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Views Attributed</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Clicks Attributed</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">ROI Contribution</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {metrics?.creators.length ? (
                      metrics.creators.map((c, idx) => (
                        <tr key={c.id} className="hover:bg-muted/5 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-white shadow-lg">
                                {c.display_name?.[0] || (idx + 1)}
                              </div>
                              <div>
                                <div className="text-xs font-semibold text-foreground">{c.display_name || `Creator ${idx + 1}`}</div>
                                <div className="text-[9px] text-muted-foreground uppercase">{c.status}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs font-bold text-foreground">
                            {c.views_attributed != null ? Number(c.views_attributed).toLocaleString() : "—"}
                          </td>
                          <td className="px-6 py-4 text-xs font-bold text-primary">
                            {c.clicks_attributed != null ? Number(c.clicks_attributed).toLocaleString() : "—"}
                          </td>
                          <td className="px-6 py-4">
                            <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${c.status === 'active' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-amber-400/10 text-amber-400'}`}>
                              <div className={`h-1 w-1 rounded-full ${c.status === 'active' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                              {c.status}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1 rounded-full bg-muted/40 overflow-hidden">
                                <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, (Number(c.clicks_attributed || 0) / Number(metrics.total_clicks || 1)) * 100)}%` }} />
                              </div>
                              <span className="text-[10px] font-bold text-muted-foreground">{((Number(c.clicks_attributed || 0) / Number(metrics.total_clicks || 1)) * 100).toFixed(0)}%</span>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-xs text-muted-foreground">
                          {isLoading ? "Synchronizing performance data..." : "No creator performance data available for this campaign."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>


            {/* Nigeria Heatmap */}
            {/* <motion.div {...fadeIn(0.25)} className="md:col-span-12 bento-card">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2 font-display">
                <MapPin className="h-4 w-4 text-primary" /> Campaign Reach by State
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {stateInfluenceDensity.map((state) => (
                  <div key={state.state} className="bg-muted/20 border border-border/30 rounded-2xl p-4 hover:border-primary/20 transition-all duration-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{state.state}</span>
                      <div
                        className="h-3 w-3 rounded-full pulse-sphere"
                        style={{ backgroundColor: `hsl(30, 100%, ${40 + state.density * 0.2}%)`, opacity: 0.4 + state.density / 100 }}
                      />
                    </div>
                    <div className="text-lg font-bold text-primary">{state.creators.toLocaleString()}</div>
                    <div className="text-[10px] text-muted-foreground">creators</div>
                    <div className="h-1.5 rounded-full bg-muted/50 overflow-hidden mt-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${state.density}%` }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="h-full rounded-full bg-primary"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div> */}
          </div>
        </main>
      </div>
    </DashboardLayout>
  );
};

export default RoiAnalytics;
