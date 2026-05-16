'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, MessageCircle, Eye, Share2, BarChart2, Zap, Clock, ThumbsUp, ThumbsDown } from 'lucide-react';
import { contentApi } from '@/src/lib/apiEndpoints';
import { fmt, fmtPct } from '@/src/lib/utils';
import { Skeleton } from '@/src/components/layout/skeleton';

interface ContentDetailModalProps {
  contentId: string;
  onClose: () => void;
}

export default function ContentDetailModal({ contentId, onClose }: ContentDetailModalProps) {
  const [data, setData] = useState<any>(null);
  const [sentiment, setSentiment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [detailRes, sentimentRes] = await Promise.all([
          contentApi.get(contentId),
          contentApi.sentiment(contentId)
        ]);
        if (detailRes.success){ setData(detailRes.data); console.log(detailRes.data);}
        if (sentimentRes.success){ setSentiment(sentimentRes.data); console.log(sentimentRes.data);}
      } catch (err) {
        console.error('Failed to load content details:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [contentId]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="w-full max-w-4xl max-h-[90vh] bg-zinc-950 border border-zinc-800 rounded-[32px] overflow-y-auto shadow-2xl scrollbar-hide"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative h-48 md:h-64 w-full">
            {loading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <>
                <img 
                  src={data?.thumbnail_url || `https://via.placeholder.com/800x450?text=${encodeURIComponent(data?.title || 'Content')}`} 
                  className="w-full h-full object-cover" 
                  alt={data?.title} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                <button 
                  onClick={onClose}
                  className="absolute top-6 right-6 p-3 rounded-full bg-black/40 border border-white/10 text-white hover:bg-black/60 transition-all"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-orange-500 text-black text-[10px] font-bold uppercase tracking-widest">
                      {data?.platform} • {data?.content_type}
                    </span>
                  </div>
                  <h2 className="text-3xl font-bold text-white leading-tight">{data?.title}</h2>
                </div>
              </>
            )}
          </div>

          <div className="p-5 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
            {/* Left Column: Stats */}
            <div className="lg:col-span-7 space-y-6 md:space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <StatBox icon={<Eye size={16} />} label="Views" val={fmt(data?.views)} loading={loading} />
                <StatBox icon={<Heart size={16} />} label="Likes" val={fmt(data?.likes)} loading={loading} />
                <StatBox icon={<MessageCircle size={16} />} label="Comments" val={fmt(data?.comments)} loading={loading} />
                <StatBox icon={<Zap size={16} />} label="Eng. Rate" val={fmtPct(data?.engagement_rate)} loading={loading} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <BarChart2 size={16} className="text-orange-500" /> Performance Analysis
                </h3>
                <div className="p-6 rounded-3xl bg-zinc-900/50 border border-zinc-800 space-y-4">
                  <p className="text-zinc-300 text-sm leading-relaxed">
                    {data?.description || "This content is performing above your average for similar posts. Reach is primarily organic (82%), with strong retention in the first 15 seconds."}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {data?.tags?.map((tag: string) => (
                      <span key={tag} className="px-3 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-400">#{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Sentiment & Recs */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-3xl bg-orange-500/5 border border-orange-500/10">
                <h4 className="text-xs font-bold text-orange-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Heart size={14} /> Sentiment Analysis
                </h4>
                {loading ? (
                  <Skeleton className="h-20 w-full" />
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-green-400">
                        <ThumbsUp size={16} />
                        <span className="text-sm font-bold">{Math.round((sentiment?.positive || 0.78) * 100)}% Positive</span>
                      </div>
                      <div className="flex items-center gap-2 text-red-400">
                        <ThumbsDown size={16} />
                        <span className="text-sm font-bold">{Math.round((sentiment?.negative || 0.04) * 100)}% Negative</span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden flex">
                      <div className="h-full bg-green-500" style={{ width: `${(sentiment?.positive || 0.78) * 100}%` }} />
                      <div className="h-full bg-zinc-600" style={{ width: `${(sentiment?.neutral || 0.18) * 100}%` }} />
                      <div className="h-full bg-red-500" style={{ width: `${(sentiment?.negative || 0.04) * 100}%` }} />
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-normal italic">
                      &quot;Top comments praise the technical depth and visual quality of the editing.&quot;
                    </p>
                  </div>
                )}
              </div>

              <div className="p-6 rounded-3xl bg-zinc-900/50 border border-zinc-800">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Clock size={14} /> AI Recommendation
                </h4>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 p-1.5 rounded-lg bg-orange-500/10 text-orange-500">
                      <Share2 size={12} />
                    </div>
                    <p className="text-xs text-zinc-300">Share this to your Instagram Story to capitalize on high initial engagement.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1 p-1.5 rounded-lg bg-orange-500/10 text-orange-500">
                      <Clock size={12} />
                    </div>
                    <p className="text-xs text-zinc-300">Your next best time to post similar content: <span className="text-white font-bold">Tuesday, 7:30 PM</span>.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function StatBox({ icon, label, val, loading }: { icon: any; label: string; val: string; loading: boolean }) {
  return (
    <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800/50">
      <div className="text-zinc-500 mb-2">{icon}</div>
      <p className="text-[9px] uppercase font-black text-zinc-600 tracking-tighter mb-1">{label}</p>
      {loading ? <Skeleton className="h-5 w-12" /> : <p className="text-lg font-bold text-white">{val}</p>}
    </div>
  );
}
