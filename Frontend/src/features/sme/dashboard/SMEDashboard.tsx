"use client";
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { smartPills, nigerianStates, niches, smeNav } from "@/src/config/data";
import { Search, ShieldCheck, X, Users, TrendingUp, ArrowUpRight, Zap } from "lucide-react";
import { Input } from "@/src/components/layout/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/layout/select";
import { Slider } from "@/src/components/layout/slider";
import { Skeleton } from "@/src/components/layout/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import DashboardLayout from "@/src/components/layout/Navbar";
import { authApi, smeApi } from "@/src/lib/apiEndpoints";
import type { User } from "@/src/features/auth/auth.types";
import type { SmeCreatorItem, SmeForecastResult, SmeRecommendation, SmeInfluenceScore, SmeComparisonResult } from "@/src/features/sme/sme.types";
import { fmt, fadeIn } from "@/src/lib/utils";
import { useRouter } from "next/navigation";

type Creator = SmeCreatorItem & {
  id: string;
  photo: string;
  name: string;
  niche: string;
  location: string;
  audience: string;
  engagement: string;
  roi: number;
  verified: boolean;
  scoreDisplay: string;
  audienceQuality: string;
  consistency: string;
  growth: string;
  avgEngagement: string;
};

const seedFromText = (text: string, min: number, max: number) => {
  const sum = Array.from(text).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return min + (sum % (max - min + 1));
};

type CreatorScore = SmeInfluenceScore;

const getScoreVal = (s: number | SmeInfluenceScore): number => {
  if (typeof s === 'object' && s !== null) return Number(s.total_score) || 0;
  return Number(s) || 0;
};

const mapApiCreator = (item: SmeCreatorItem): Creator => {
  const id = item.user.id;
  const name = item.user.display_name ?? item.user.email ?? "Creator";
  const location = item.user.location ?? "Unknown";
  const niche = item.user.category ?? "General";

  let scoreRaw: CreatorScore | null = null;
  let scoreValueNumeric = 0;

  if (typeof item.score === 'object' && item.score !== null) {
    scoreRaw = item.score as CreatorScore;
    scoreValueNumeric = Number(scoreRaw.total_score) || 0;
  } else {
    scoreValueNumeric = Number(item.score) || 0;
  }

  const scoreDisplay = scoreValueNumeric.toFixed(1);

  const audienceQuality = scoreRaw?.audience_quality_component != null ? Number(scoreRaw.audience_quality_component).toFixed(1) : "N/A";
  const consistency = scoreRaw?.consistency_component != null ? Number(scoreRaw.consistency_component).toFixed(1) : "N/A";
  const growth = scoreRaw?.growth_component != null ? Number(scoreRaw.growth_component).toFixed(1) : "N/A";
  const avgEngagement = scoreRaw?.metadata?.avgEngagementInput != null ? scoreRaw.metadata.avgEngagementInput.toFixed(2) + "%" : "N/A";

  const supporters = audienceQuality !== "N/A" ? audienceQuality : "N/A";
  const engagementScore = scoreRaw?.engagement_component != null ? Number(scoreRaw.engagement_component).toFixed(1) : "N/A";
  const baseRoi = Math.min(6, Math.max(1.5, Math.round((scoreValueNumeric / 18) * 10) / 10));

  return {
    ...item,
    id,
    score: scoreValueNumeric,
    scoreDisplay,
    photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=111827&color=fff&size=128`,
    name,
    niche,
    location,
    audience: supporters,
    engagement: engagementScore,
    roi: baseRoi,
    verified: scoreValueNumeric > 75,
    audienceQuality,
    consistency,
    growth,
    avgEngagement
  };
};




const SwipeableCreatorCard = ({ creator, onTap }: { creator: Creator; onTap: (c: Creator) => void }) => {
  const [swiped, setSwiped] = useState<"left" | "right" | null>(null);

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 120) setSwiped(info.offset.x > 0 ? "right" : "left");
  };

  if (swiped) return null;

  return (
    <motion.div
      drag="x" dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd} whileDrag={{ scale: 0.97, rotate: 1 }}
      onClick={() => onTap(creator)}
      className="bento-card cursor-pointer active:scale-[0.98] transition-transform touch-manipulation"
    >
      <div className="flex items-center gap-3">
        <img src={creator.photo} alt={creator.name} className="h-12 w-12 rounded-2xl object-cover shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-foreground truncate">{creator.name}</h3>
            {creator.verified && (
              <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full gold-badge">
                <ShieldCheck className="h-3 w-3 text-foreground" />
                <span className="text-[8px] font-bold text-foreground">ROI</span>
              </div>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground">{creator.niche} • {creator.location}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-lg font-bold text-primary">{getScoreVal(creator.score).toFixed(1)}</div>
          <div className="text-[9px] text-muted-foreground">Score</div>
        </div>

      </div>
      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-border/20">
        <div className="text-center">
          <div className="text-sm font-bold text-foreground">{creator.audience}</div>
          <div className="text-[9px] text-muted-foreground">Quality</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-bold text-foreground">{creator.engagement}</div>
          <div className="text-[9px] text-muted-foreground">Engage</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-bold text-primary">{creator.roi}x</div>
          <div className="text-[9px] text-muted-foreground">ROI</div>
        </div>
      </div>
    </motion.div>
  );
};

const DesktopCreatorCard = ({ creator, onCompare, isComparing }: { creator: Creator; onCompare: (c: Creator) => void; isComparing: boolean }) => {
  return (
    <div className="relative h-auto bento-card flex flex-col hover:border-primary/40 transition-colors group">
      <div className="flex items-center gap-4 mb-4">
        <img src={creator.photo} alt={creator.name} className="h-14 w-14 rounded-2xl object-cover shrink-0" />
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-foreground font-display truncate">{creator.name}</h3>
          <p className="text-xs text-muted-foreground truncate">{creator.niche} • {creator.location}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="text-left bg-muted/20 p-2.5 rounded-xl border border-border/40">
          <div className="text-sm font-bold text-foreground">{creator.audience}%</div>
          <div className="text-[9px] text-muted-foreground uppercase mt-0.5 tracking-tighter">Audience Quality</div>
        </div>
        <div className="text-left bg-primary/10 p-2.5 rounded-xl border border-primary/20">
          <div className="text-sm font-bold text-primary">{creator.scoreDisplay}</div>
          <div className="text-[9px] text-primary/80 uppercase mt-0.5 tracking-tighter">Influence Score</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto max-h-32 mb-4 pr-1 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="p-2 rounded-lg bg-zinc-900/50 border border-zinc-800/30">
            <div className="text-[10px] text-muted-foreground mb-0.5">Engage</div>
            <div className="text-xs font-bold text-zinc-200">{creator.avgEngagement}%</div>
          </div>
          <div className="p-2 rounded-lg bg-zinc-900/50 border border-zinc-800/30">
            <div className="text-[10px] text-muted-foreground mb-0.5">Growth</div>
            <div className="text-xs font-bold text-zinc-200">{creator.growth}%</div>
          </div>
          <div className="p-2 rounded-lg bg-zinc-900/50 border border-zinc-800/30">
            <div className="text-[10px] text-muted-foreground mb-0.5">Consist</div>
            <div className="text-xs font-bold text-zinc-200">{creator.consistency}%</div>
          </div>
          <div className="p-2 rounded-lg bg-zinc-900/50 border border-zinc-800/30">
            <div className="text-[10px] text-muted-foreground mb-0.5">Quality</div>
            <div className="text-xs font-bold text-zinc-200">{creator.audienceQuality}%</div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-auto">
        <button
          onClick={(e) => { e.stopPropagation(); onCompare(creator); }}
          className={`flex-1 py-2 px-3 flex items-center justify-center rounded-xl text-[11px] font-bold transition-all duration-200 ${isComparing
            ? "bg-primary/20 text-primary border border-primary/30"
            : "bg-muted/50 text-muted-foreground hover:bg-primary/10 hover:text-primary"
            }`}
        >
          {isComparing ? "In Comparison" : "Compare"}
        </button>
        {creator.verified && (
          <div className="p-2 rounded-xl gold-badge" title="Verified ROI">
            <ShieldCheck size={14} className="text-foreground" />
          </div>
        )}
      </div>
    </div>
  );
};

const CompareModal = ({ creators: compareCreators, onClose, summary }: { creators: Creator[]; onClose: () => void; summary?: string }) => {
  if (compareCreators.length < 2) return null;
  const [data, setData] = useState<SmeComparisonResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompare = async () => {
      setLoading(true);
      try {
        const res = await smeApi.compare(compareCreators.map(c => c.id));
        if (res.success) setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompare();
  }, [compareCreators]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        className="bg-card bento-card border border-border/40 rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-auto"
      >
        <div className="flex items-center bento-card justify-between mb-6">
          <h2 className="text-lg font-bold text-foreground font-display">Creator Comparison</h2>
          <button onClick={onClose} className="h-8 w-8 rounded-xl bg-muted/50 flex items-center justify-center"><X className="h-4 w-4 text-muted-foreground" /></button>
        </div>

        {loading ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        ) : data ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="p-4 border-b border-border/20 text-xs font-bold text-muted-foreground uppercase">Metric</th>
                  {data.creators.map((c) => (
                    <th key={c.user.id} className="p-4 border-b border-border/20">
                      <div className="flex items-center gap-3">
                        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(c.user.display_name || "C")}&background=111827&color=fff&size=64`} className="h-8 w-8 rounded-lg" />
                        <div>
                          <div className="text-sm font-bold text-foreground">{c.user.display_name}</div>
                          <div className="text-[10px] text-muted-foreground">{c.user.category}</div>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "Total Score", key: "total_score", subKey: "influenceScore", color: "bg-primary/5", icon: Zap },
                  { label: "Followers", key: "followers", subKey: "recentMetricsSample", color: "bg-blue-400/5", icon: Users },
                  { label: "Engagement Rate", key: "avg_engagement_rate", subKey: "recentMetricsSample", color: "bg-amber-400/5", icon: TrendingUp },
                  { label: "Growth Rate", key: "growth_rate", subKey: "recentMetricsSample", color: "bg-emerald-400/5", icon: ArrowUpRight },
                ].map((row) => (
                  <tr key={row.label} className={`hover:bg-muted/10 transition-colors ${row.color}`}>

                    <td className="p-4 border-b border-border/10 text-xs font-semibold text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <row.icon className="h-3 w-3 opacity-70" />
                        {row.label}
                      </div>
                    </td>

                    {data.creators.map((c) => {
                      let val: any = "—";
                      if (row.subKey === "influenceScore") {
                        val = getScoreVal(c.influenceScore).toFixed(1);
                      } else if (row.subKey === "recentMetricsSample") {
                        const m = c.recentMetricsSample?.[0];
                        if (m) {
                          if (row.key === "followers") val = fmt(m.followers);
                          else val = `${m[row.key as keyof typeof m]}%`;
                        }
                      }
                      return (
                        <td key={c.user.id} className="p-4 border-b border-border/10 text-sm font-bold text-foreground">
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground">Error loading comparison data.</div>
        )}
      </motion.div>
    </motion.div>
  );
};


const QuickLookSheet = ({ creator, onClose }: { creator: Creator; onClose: () => void }) => (
  <motion.div
    initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
    transition={{ type: "spring", damping: 28, stiffness: 300 }}
    drag="y" dragConstraints={{ top: 0 }}
    onDragEnd={(_, info) => { if (info.offset.y > 100) onClose(); }}
    className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-2xl border-t border-border/30 rounded-t-3xl p-5 pb-8 max-h-[70vh] overflow-auto md:hidden"
  >
    <div className="w-10 h-1 rounded-full bg-muted-foreground/30 mx-auto mb-4" />
    <div className="flex items-center gap-3 mb-4">
      <img src={creator.photo} alt={creator.name} className="h-12 w-12 rounded-2xl object-cover" />
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-foreground font-display">{creator.name}</h3>
          {creator.verified && (
            <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full gold-badge">
              <ShieldCheck className="h-3 w-3 text-foreground" />
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{creator.niche} • {creator.location}</p>
      </div>
    </div>

    <div className="grid grid-cols-3 gap-3 mb-4">
      {[
        { label: "Audience", value: creator.audience },
        { label: "Engage", value: creator.engagement },
        { label: "ROI", value: `${creator.roi}x`, highlight: true },
      ].map((m) => (
        <div key={m.label} className="bento-card text-center py-3">
          <div className={`text-lg font-bold ${m.highlight ? "text-primary" : "text-foreground"}`}>{m.value}</div>
          <div className="text-[9px] text-muted-foreground">{m.label}</div>
        </div>
      ))}
    </div>

    <h4 className="text-xs font-semibold text-muted-foreground mb-2 mt-4 font-display">Creator Score Mechanics</h4>

    <div className="h-48 w-full mb-4 bento-card p-4">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
          { subject: 'Engage', A: Number(creator.avgEngagement.replace('%', '')) || 0, fullMark: 100 },
          { subject: 'Growth', A: Number(creator.growth) || 0, fullMark: 100 },
          { subject: 'Consist', A: Number(creator.consistency) || 0, fullMark: 100 },
          { subject: 'Quality', A: Number(creator.audienceQuality) || 0, fullMark: 100 },
        ]}>
          <PolarGrid stroke="rgba(255,255,255,0.1)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
          <Tooltip
            contentStyle={{ background: "hsl(0, 0%, 8%)", border: "1px solid hsl(0, 0%, 20%)", borderRadius: "12px", fontSize: "10px" }}
            itemStyle={{ color: "#f97316" }}
          />
          <Radar name={creator.name} dataKey="A" stroke="#f97316" fill="#f97316" fillOpacity={0.6} />
        </RadarChart>
      </ResponsiveContainer>
    </div>


    <div className="grid grid-cols-2 gap-3 mb-4">

      <div className="bg-card/40 backdrop-blur-xl border border-border/20 rounded-xl p-3">
        <div className="text-[9px] text-muted-foreground mb-1">Avg Engagement</div>
        <div className="text-sm font-bold text-foreground">{creator.avgEngagement}</div>
      </div>
      <div className="bg-card/40 backdrop-blur-xl border border-border/20 rounded-xl p-3">
        <div className="text-[9px] text-muted-foreground mb-1">Growth Score</div>
        <div className="text-sm font-bold text-foreground">{creator.growth}</div>
      </div>
      <div className="bg-card/40 backdrop-blur-xl border border-border/20 rounded-xl p-3">
        <div className="text-[9px] text-muted-foreground mb-1">Consistency</div>
        <div className="text-sm font-bold text-foreground">{creator.consistency}</div>
      </div>
      <div className="bg-card/40 backdrop-blur-xl border border-border/20 rounded-xl p-3">
        <div className="text-[9px] text-muted-foreground mb-1">Quality</div>
        <div className="text-sm font-bold text-foreground">{creator.audienceQuality}</div>
      </div>
    </div>

    <button onClick={onClose} className="w-full py-3 rounded-2xl bg-primary/10 text-primary text-sm font-semibold active:scale-[0.98] transition-transform">
      Close
    </button>
  </motion.div>
);

const SmeDiscovery = () => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [state, setState] = useState("All States");
  const [niche, setNiche] = useState("All Niches");
  const [activePill, setActivePill] = useState<string | null>(null);
  const [compareList, setCompareList] = useState<Creator[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [budget, setBudget] = useState([500000]);
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [recommendations, setRecommendations] = useState<SmeRecommendation[]>([]);
  const [creatorSearch, setCreatorSearch] = useState<SmeCreatorItem[]>([]);
  const [forecast, setForecast] = useState<SmeForecastResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [compareSummary, setCompareSummary] = useState<string | null>(null);
  const [detailedCreator, setDetailedCreator] = useState<any>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [isApiLoading, setIsApiLoading] = useState(false);

  const creators = useMemo(() => {
    return creatorSearch.map(mapApiCreator).sort((a, b) => getScoreVal(b.score) - getScoreVal(a.score));
  }, [creatorSearch]);

  const userName = user?.display_name ?? user?.email?.split("@")[0] ?? "SME Partner";

  useEffect(() => {
    const loadSmeData = async () => {
      setIsApiLoading(true);
      setApiError(null);
      try {
        const [userRes, recRes, creatorsRes] = await Promise.all([
          authApi.me(),
          smeApi.recommendations(),
          smeApi.creators({ page: 1, limit: 12 }),
        ]);
        if (userRes.success) setUser(userRes.data);
        if (recRes.success) { setRecommendations(recRes.data ?? []); console.log(recRes.data); }
        if (creatorsRes.success && Array.isArray(creatorsRes.data?.items)) {
          setCreatorSearch(creatorsRes.data.items);
          console.log(creatorsRes.data.items);
        }
      } catch {
        setApiError('Unable to load SME data.');
      } finally {
        setIsApiLoading(false);
      }
    };
    void loadSmeData();
  }, []);

  useEffect(() => {
    const loadForecast = async () => {
      if (!recommendations.length) return;
      try {
        const creatorIds = recommendations.slice(0, 3).map((item) => item.creator.id);
        const forecastRes = await smeApi.forecast({ budget: budget[0], creatorIds });
        if (forecastRes.success) { setForecast(forecastRes.data); console.log(forecastRes.data); }
      } catch {
        // ignore forecast errors for now
      }
    };
    void loadForecast();
  }, [budget, recommendations]);

  useEffect(() => {
    if (!showCompareModal || compareList.length < 2) return;
    const loadCompare = async () => {
      try {
        const res = await smeApi.compare(compareList.map((c) => c.id));
        if (res.success) {
          setCompareSummary(JSON.stringify(res.data, null, 2));
        }
      } catch {
        setCompareSummary('Unable to compare creators right now.');
      }
    };
    void loadCompare();
  }, [showCompareModal, compareList]);

  const filtered = useMemo(() => {
    return creators.filter((c) => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.niche.toLowerCase().includes(search.toLowerCase());
      const matchState = state === "All States" || c.location.toLowerCase().includes(state.toLowerCase());
      const matchNiche = niche === "All Niches" || c.niche.toLowerCase().includes(niche.toLowerCase());
      let matchPill = true;
      if (activePill === "Verified Elite") matchPill = c.verified;
      else if (activePill === "ROI Kings") matchPill = getScoreVal(c.score) >= 80;

      else if (activePill === "Rising Stars in Lagos") matchPill = c.location === "Lagos";
      else if (activePill) matchPill = c.niche.toLowerCase().includes(activePill.toLowerCase()) || c.location.toLowerCase().includes(activePill.toLowerCase());
      return matchSearch && matchState && matchNiche && matchPill;
    });
  }, [creators, search, state, niche, activePill]);

  const toggleCompare = (creator: Creator) => {
    setCompareList((prev) =>
      prev.find((c) => c.id === creator.id)
        ? prev.filter((c) => c.id !== creator.id)
        : prev.length < 3 ? [...prev, creator] : prev
    );
  };

  const handleOpenDetail = async (creator: Creator) => {
    setSelectedCreator(creator);
    if (window.innerWidth >= 768) {
      setLoadingDetail(true);
      try {
        const res = await smeApi.getCreator(creator.id);
        if (res.success) setDetailedCreator(res.data);
      } catch (err) {
        console.error('Failed to load creator detail:', err);
      } finally {
        setLoadingDetail(false);
      }
    }
  };

  const estimatedReach = forecast?.predictedReach ?? Math.round((budget[0] / 100000) * 45000);
  const estimatedConversions = forecast?.predictedConversions ?? Math.round(estimatedReach * 0.032);

  return (
    <DashboardLayout navConfig={smeNav}>
      <div className="flex min-h-screen bg-background bg-mesh">

        <main className="flex-1 p-4 md:p-6 overflow-auto pb-24 md:pb-32">
          {/* Header */}
          <motion.div {...fadeIn()} className="mb-5 flex items-start justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display">
                <span className="text-gradient-brand">Discovery</span> Engine
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">Welcome back, {userName}. Browse creators suggested for your SME campaigns.</p>
            </div>
          </motion.div>

          {/* Trending Ticker */}
          <motion.div {...fadeIn(0.03)} className="mb-4 bento-card py-3 px-4">
            <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-1.5 shrink-0">
                <Zap className="h-3.5 w-3.5 text-primary" />
                <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">Recommended</span>
              </div>
              <div className="flex items-center gap-3">
                {recommendations.slice(0, 6).map((rec) => (
                  <span key={rec.creator.id} className="text-xs text-muted-foreground whitespace-nowrap">
                    <span className="text-foreground font-medium">{rec.creator.display_name ?? rec.creator.email}</span>
                    <span className="text-primary font-semibold ml-1">Score {getScoreVal(rec.score).toFixed(1)}</span>

                    <span className="text-muted-foreground/50 ml-1">• {rec.creator.location ?? 'Unknown'}</span>
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Smart Pills */}
          <motion.div {...fadeIn(0.05)} className="flex gap-2 mb-4 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap scrollbar-hide">
            {smartPills.map((pill) => (
              <button key={pill} onClick={() => setActivePill(activePill === pill ? null : pill)}
                className={`smart-pill whitespace-nowrap shrink-0 ${activePill === pill ? "smart-pill-active" : ""}`}
              >
                {pill}
              </button>
            ))}
          </motion.div>

          {/* Filters */}
          <motion.div {...fadeIn(0.1)} className="flex flex-col md:grid md:grid-cols-3 gap-3 mb-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search creators..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-card/60 border-border/50 rounded-2xl"
              />
            </div>
            <div className="grid grid-cols-2 md:contents gap-3">
              <Select value={state} onValueChange={setState}>
                <SelectTrigger className="bg-card/60 border-border/50 rounded-2xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {nigerianStates.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={niche} onValueChange={setNiche}>
                <SelectTrigger className="bg-card/60 border-border/50 rounded-2xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {niches.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </motion.div>

          {/* ROI Slider */}
          <motion.div {...fadeIn(0.15)} className="bento-card mb-5">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 font-display">Predictive ROI Slider</h3>
            <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
              <div className="flex-1">
                <p className="text-[10px] text-muted-foreground mb-2">Budget (<span className="text-primary">₦</span>)</p>
                <div className="touch-manipulation">
                  <Slider value={budget} onValueChange={setBudget} min={100000} max={10000000} step={50000} />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-muted-foreground"><span className="text-primary">₦</span>100K</span>
                  <span className="text-sm font-bold text-foreground"><span className="text-primary">₦</span>{(budget[0] / 1000000).toFixed(1)}M</span>
                  <span className="text-[10px] text-muted-foreground"><span className="text-primary">₦</span>10M</span>
                </div>
              </div>
              <div className="flex gap-6 justify-center">
                <div className="text-center">
                  <div className="text-xl font-bold text-primary font-display">{fmt(estimatedReach)}</div>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1"><Users className="h-3 w-3" /> Reach</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-secondary font-display">{fmt(estimatedConversions)}</div>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Conv.</div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div {...fadeIn(0.16)} className="grid gap-4 mb-5 md:grid-cols-2">
            <div className="bento-card p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground font-display">SME recommendations</h3>
                  <p className="text-[10px] text-muted-foreground">Top creators from the market place.</p>
                </div>
                <span className="text-[10px] text-muted-foreground">{isApiLoading ? 'Updating…' : `${recommendations.length} results`}</span>
              </div>
              {apiError ? (
                <p className="text-sm text-destructive">{apiError}</p>
              ) : isApiLoading ? (
                <div className="grid gap-3">
                  {Array(3).fill(null).map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full rounded-3xl" />
                  ))}
                </div>
              ) : recommendations.length === 0 ? (
                <div className="rounded-3xl border border-border/40 bg-card/80 p-6 text-center text-sm text-muted-foreground">
                  <p>No recommended creators could be found yet.</p>
                  <p className="mt-1 text-[10px]">Try adjusting your search criteria or wait for more API data.</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {recommendations.slice(0, 3).map((item) => (
                    <div key={item.creator.id} className="rounded-3xl border border-border/40 bg-card/80 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{item.creator.display_name ?? item.creator.email ?? item.creator.id.slice(0, 6)}</p>
                          <p className="text-[10px] text-muted-foreground">{item.creator.category ?? 'Creator'} • {item.creator.location ?? 'Unknown'}</p>
                        </div>
                        <span className="text-[10px] text-muted-foreground flex flex-col items-end">
                          <span className="font-semibold text-primary">Score {getScoreVal(item.score).toFixed(1)}</span>

                        </span>
                      </div>
                      <p className="mt-3 text-[10px] text-muted-foreground">{item.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bento-card p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground font-display">Creator pool</h3>
                  <p className="text-[10px] text-muted-foreground">Top creators from the market place.</p>
                </div>
                <span className="text-[10px] text-muted-foreground">{creatorSearch.length} creators</span>
              </div>
              {apiError ? (
                <p className="text-sm text-destructive">{apiError}</p>
              ) : isApiLoading ? (
                <div className="space-y-3">
                  {Array(4).fill(null).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-3xl" />
                  ))}
                </div>
              ) : creatorSearch.length === 0 ? (
                <div className="rounded-3xl border border-border/40 bg-muted/20 p-6 text-center text-sm text-muted-foreground">
                  <p>No creators matched from source.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {creatorSearch.slice(0, 4).map((item) => (
                    <div key={item.user.id} className="rounded-3xl border border-border/40 bg-muted/20 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{item.user.display_name ?? item.user.email ?? item.user.id.slice(0, 6)}</p>
                          <p className="text-[10px] text-muted-foreground">{item.user.category ?? 'Creator'} • {item.user.location ?? 'Unknown'}</p>
                        </div>
                        <span className="text-primary font-bold">Score {getScoreVal(item.score).toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Creator Cards */}
          <div className="flex flex-col gap-3 md:gap-0 md:hidden">
            {isApiLoading ? (
              Array(3).fill(null).map((_, i) => <Skeleton key={i} className="h-44 w-full rounded-[32px]" />)
            ) : filtered.length === 0 ? (
              <div className="bento-card text-center py-12 text-muted-foreground text-sm">No creators match your filters. Try adjusting your search.</div>
            ) : filtered.map((creator, i) => (
              <motion.div key={creator.id} {...fadeIn(0.1 + i * 0.03)}>
                <SwipeableCreatorCard creator={creator} onTap={setSelectedCreator} />
              </motion.div>
            ))}
          </div>
          <div className="hidden md:grid md:grid-cols-3 gap-4">
            {isApiLoading ? (
              Array(6).fill(null).map((_, i) => <Skeleton key={i} className="h-[340px] w-full rounded-[32px]" />)
            ) : filtered.length === 0 ? (
              <div className="bento-card text-center py-12 text-muted-foreground md:col-span-3 text-sm">No creators match your filters. Try adjusting your search.</div>
            ) : filtered.map((creator, i) => (
              <motion.div key={creator.id} {...fadeIn(0.1 + i * 0.05)} onClick={() => handleOpenDetail(creator)}>
                <DesktopCreatorCard creator={creator} onCompare={toggleCompare} isComparing={!!compareList.find((c) => c.id === creator.id)} />
              </motion.div>
            ))}
          </div>

          {/* Desktop Comparison Tray */}
          <AnimatePresence>
            {compareList.length > 0 && (
              <motion.div
                initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
                className="hidden md:block fixed bottom-0 left-60 right-0 glass-panel border-t border-border/60 p-6 z-50"
                style={{ backdropFilter: "blur(24px)" }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-foreground font-display">Comparison Tray ({compareList.length}/3)</h3>
                  <div className="flex items-center gap-3">
                    {compareList.length >= 2 && (
                      <button onClick={() => setShowCompareModal(true)}
                        className="px-4 py-2 rounded-2xl bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors"
                      >
                        Compare Now
                      </button>
                    )}
                    <button onClick={() => setCompareList([])} className="text-xs text-muted-foreground hover:text-destructive transition-colors">Clear All</button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-6">
                  {compareList.map((c) => (
                    <div key={c.id} className="flex items-center gap-4 glass-panel p-4 relative">
                      <button onClick={() => toggleCompare(c)} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive">
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <img src={c.photo} alt={c.name} className="h-10 w-10 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-foreground">{c.name}</div>
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          <div><div className="text-xs font-bold text-foreground">{c.audience}</div><div className="text-[9px] text-muted-foreground">Audience</div></div>
                          <div><div className="text-xs font-bold text-foreground">{c.engagement}</div><div className="text-[9px] text-muted-foreground">Engage</div></div>
                          <div><div className="text-xs font-bold text-primary">{c.roi}x</div><div className="text-[9px] text-muted-foreground">ROI</div></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compare Modal */}
          <AnimatePresence>
            {showCompareModal && compareList.length >= 2 && (
              <CompareModal creators={compareList} onClose={() => setShowCompareModal(false)} summary={compareSummary ?? undefined} />
            )}
          </AnimatePresence>

          {/* Mobile Quick-Look */}
          <AnimatePresence>
            {selectedCreator && (
              <QuickLookSheet creator={selectedCreator} onClose={() => setSelectedCreator(null)} />
            )}
          </AnimatePresence>

          {/* Desktop Detailed Profile */}
          <AnimatePresence>
            {selectedCreator && window.innerWidth >= 768 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
                <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                  className="bg-card bento-card border border-border/40 rounded-[32px] p-8 max-w-4xl w-full max-h-[92vh] overflow-y-auto scrollbar-hide"
                >
                  <div className="flex items-start justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <img src={selectedCreator.photo} alt={selectedCreator.name} className="h-16 w-16 rounded-2xl object-cover" />
                      <div>
                        <h2 className="text-2xl font-bold text-foreground font-display">{selectedCreator.name}</h2>
                        <p className="text-sm text-muted-foreground">{selectedCreator.niche} • {selectedCreator.location}</p>
                      </div>
                    </div>
                    <button onClick={() => { setSelectedCreator(null); setDetailedCreator(null); }} className="h-10 w-10 rounded-full bg-muted/50 flex items-center justify-center"><X className="h-5 w-5" /></button>
                  </div>

                  {loadingDetail ? (
                    <div className="space-y-4">
                      <Skeleton className="h-32 w-full rounded-2xl" />
                      <Skeleton className="h-48 w-full rounded-2xl" />
                    </div>
                  ) : detailedCreator ? (
                    <div className="space-y-8">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 rounded-2xl bg-muted/20 border border-border/40 text-center">
                          <div className="text-lg font-bold text-foreground">
                            {fmt(detailedCreator.recentMetricsSample?.reduce((acc: number, m: any) => acc + (Number(m.followers) || 0), 0) || 0)}
                          </div>
                          <div className="text-[10px] text-muted-foreground uppercase">Followers</div>
                        </div>
                        <div className="p-4 rounded-2xl bg-muted/20 border border-border/40 text-center">
                          <div className="text-lg font-bold text-foreground">
                            {(detailedCreator.recentMetricsSample?.reduce((acc: number, m: any) => acc + (Number(m.avg_engagement_rate) || 0), 0) / (detailedCreator.recentMetricsSample?.length || 1)).toFixed(1)}%
                          </div>
                          <div className="text-[10px] text-muted-foreground uppercase">Avg Engage</div>
                        </div>
                        <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-center">
                          <div className="text-lg font-bold text-primary">{getScoreVal(detailedCreator.influenceScore).toFixed(1)}</div>
                          <div className="text-[10px] text-primary/80 uppercase">Score</div>
                        </div>
                      </div>

                      {detailedCreator.user.bio && (
                        <div>
                          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">About Creator</h4>
                          <p className="text-sm text-zinc-400 leading-relaxed">{detailedCreator.user.bio}</p>
                        </div>
                      )}

                      <div>
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Platform Performance</h4>
                        <div className="space-y-3">
                          {detailedCreator.recentMetricsSample?.map((platform: any) => (
                            <div key={platform.id} className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/50">
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center uppercase font-black text-[10px] text-orange-500">
                                    {platform.platform.slice(0, 2)}
                                  </div>
                                  <span className="text-sm font-bold text-white capitalize">{platform.platform}</span>
                                </div>
                                <div className="text-right">
                                  <div className="text-xs font-bold text-primary">+{platform.growth_rate}%</div>
                                  <div className="text-[9px] text-zinc-500 uppercase">Growth</div>
                                </div>
                              </div>
                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  <div className="text-xs font-bold text-white">{fmt(platform.followers)}</div>
                                  <div className="text-[9px] text-zinc-500 uppercase">Followers</div>
                                </div>
                                <div>
                                  <div className="text-xs font-bold text-white">{platform.avg_engagement_rate}%</div>
                                  <div className="text-[9px] text-zinc-500 uppercase">Engagement</div>
                                </div>
                                <div>
                                  <div className="text-xs font-bold text-white">{fmt(platform.total_views)}</div>
                                  <div className="text-[9px] text-zinc-500 uppercase">Total Views</div>
                                </div>
                              </div>
                            </div>
                          ))}
                          {(!detailedCreator.recentMetricsSample || detailedCreator.recentMetricsSample.length === 0) && (
                            <div className="text-center py-6 text-zinc-500 text-xs">No recent platform data available.</div>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-border/20">
                        <button
                          onClick={() => { router.push(`/sme/dashboard/campaign?creatorId=${selectedCreator.id}`); }}
                          className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity"
                        >
                          Add to Campaign
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">Unable to load deep profile data.</div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </DashboardLayout>
  );
};

export default SmeDiscovery;
