"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Target, ArrowRight, Sparkles, TrendingUp, Users, DollarSign, BarChart3, Radar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/src/lib/utils';
import { Switch } from "@/src/components/layout/switch"; // Ensure this Shadcn component is available

export default function InfluenciteLanding() {
  const [isAgency, setIsAgency] = useState(false);
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden font-sans">

      {/* 1. ANIMATED DYNAMIC BACKGROUNDS */}
      <motion.div
        className="absolute top-20 left-10 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full blur-[120px] pointer-events-none"
        animate={{
          backgroundColor: isAgency ? "rgba(234, 179, 8, 0.08)" : "rgba(249, 115, 22, 0.1)",
          x: isAgency ? -50 : 0,
        }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-10 right-10 w-[300px] md:w-[600px] h-[300px] md:h-[600px] rounded-full blur-[150px] pointer-events-none"
        animate={{
          backgroundColor: isAgency ? "rgba(234, 179, 8, 0.1)" : "rgba(124, 45, 18, 0.15)",
          x: isAgency ? 50 : 0,
        }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
      />

      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6 text-center">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 px-4 py-2 rounded-full border border-orange-500/20 bg-orange-500/5 text-orange-400 text-[10px] md:text-xs font-black tracking-widest uppercase flex items-center gap-2"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Africa&apos;s Creator Economy
        </motion.div>

        {/* Logo */}
        {/* <motion.img
          src="/logo.png"
          alt="Influencite Logo"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-24 h-24 object-contain mb-6 drop-shadow-[0_0_15px_rgba(249,115,22,0.3)]"
        /> */}

        {/* 3. HERO SECTION */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-6xl md:text-[120px] font-bold tracking-tighter mb-4 drop-shadow-[0_0_30px_rgba(249,115,22,0.2)]"
        >
          <span className="bg-clip-text text-transparent bg-gradient-to-b from-yellow-500 to-orange-700">
            Influencite
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="max-w-2xl text-zinc-400 text-sm md:text-xl font-medium leading-relaxed mb-12"
        >
          Turn influence into insight. Discover, measure, and predict creator
          impact across Nigeria.
        </motion.p>

        {/* 4. THE TOGGLE SWITCH (Shadcn + Framer style) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-5 mb-16 bg-zinc-900/40 backdrop-blur-md px-8 py-4 rounded-2xl border border-zinc-800/50"
        >
          <span className={cn("text-xs md:text-sm font-bold transition-colors duration-500", !isAgency ? 'text-orange-500' : 'text-zinc-500')}>
            Creators
          </span>
          <Switch
            checked={isAgency}
            onCheckedChange={setIsAgency}
            className="data-[state=checked]:bg-yellow-600 data-[state=unchecked]:bg-orange-600"
          />
          <span className={cn("text-xs md:text-sm font-bold transition-colors duration-500", isAgency ? 'text-yellow-500' : 'text-zinc-500')}>
            Agencies
          </span>
        </motion.div>

        {/* 5. FEATURE CARDS */}
        <div className="grid md:grid-cols-2 gap-8 w-full max-w-5xl">

          {/* Card A: Creator Command Center */}
          <motion.div
            animate={{ scale: !isAgency ? 1.02 : 0.98, opacity: !isAgency ? 1 : 0.4 }}
            transition={{ duration: 0.5 }}
            className={cn(
              "group relative bg-zinc-900/20 backdrop-blur-xl rounded-[32px] p-8 md:p-10 text-left border transition-all",
              !isAgency ? "border-orange-500/50 shadow-[0_0_50px_rgba(234,88,12,0.1)]" : "border-zinc-800/50 grayscale"
            )}
          >
            <div className="h-14 w-14 rounded-2xl bg-orange-500/10 flex items-center justify-center mb-8 border border-orange-500/20">
              <Zap className={cn("h-7 w-7", !isAgency ? "text-orange-500" : "text-zinc-600")} />
            </div>
            <h3 className="text-2xl md:text-3xl font-bold mb-4 tracking-tight">Creator Command Center</h3>
            <p className="text-zinc-500 text-sm md:text-base leading-relaxed mb-8">
              ML-powered Pulse Score, Content Heatmaps, and Naira-value deal estimations.
            </p>

            <AnimatePresence>
              {!isAgency && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex gap-8 mb-10"
                >
                  <div className="flex items-center gap-2 text-orange-500 font-black">
                    <TrendingUp size={18} /> +12% Growth
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300 font-black">
                    <Users size={18} /> 12.4M Reach
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap gap-4 mt-auto">
              <button
                onClick={() => router.push('/auth/login')}
                className="flex items-center gap-2 text-orange-500 font-bold hover:gap-4 transition-all uppercase text-xs tracking-widest"
              >
                Get Started <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>

          {/* Card B: Discovery Engine */}
          <motion.div
            animate={{ scale: isAgency ? 1.02 : 0.98, opacity: isAgency ? 1 : 0.4 }}
            transition={{ duration: 0.5 }}
            className={cn(
              "group relative bg-zinc-900/20 backdrop-blur-xl rounded-[32px] p-8 md:p-10 text-left border transition-all",
              isAgency ? "border-yellow-500/50 shadow-[0_0_50px_rgba(234,179,8,0.1)]" : "border-zinc-800/50 grayscale"
            )}
          >
            <div className="h-14 w-14 rounded-2xl bg-yellow-500/10 flex items-center justify-center mb-8 border border-yellow-500/20">
              <Radar className={cn("h-7 w-7", isAgency ? "text-yellow-500" : "text-zinc-600")} />
            </div>
            <h3 className="text-2xl md:text-3xl font-bold mb-4 tracking-tight">Discovery Engine</h3>
            <p className="text-zinc-500 text-sm md:text-base leading-relaxed mb-8">
              Smart Pills filtering, ROI prediction, and head-to-head creator comparison.
            </p>

            <AnimatePresence>
              {isAgency && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex gap-8 mb-10"
                >
                  <div className="flex items-center gap-2 text-yellow-500 font-black">
                    <DollarSign size={18} /> 4.5x Avg ROI
                  </div>
                  <div className="flex items-center gap-2 text-zinc-300 font-black">
                    <BarChart3 size={18} /> 90% Accuracy
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={() => router.push('/auth/login')}
              className="flex items-center gap-2 text-yellow-500 font-bold hover:gap-4 transition-all uppercase text-xs tracking-widest mt-auto"
            >
              Explore Creators <ArrowRight size={16} />
            </button>
          </motion.div>

        </div>

        {/* 6. BOTTOM STATS */}
        <footer className="mt-24 flex flex-wrap justify-center gap-x-12 gap-y-4 text-[10px] uppercase tracking-[0.3em] font-black text-zinc-600">
          <div className="hover:text-orange-500 transition-colors cursor-default">8 Platforms</div>
          <div className="hidden md:block text-zinc-800">•</div>
          <div className="hover:text-orange-500 transition-colors cursor-default">36 States</div>
          <div className="hidden md:block text-zinc-800">•</div>
          <div className="hover:text-orange-500 transition-colors cursor-default">ML-Powered</div>
        </footer>
      </main>
    </div>
  );
}