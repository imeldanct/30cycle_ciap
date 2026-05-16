function clamp(x, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, x));
}

/** Engagement rate % → 0–100 (spec: industry median ~50; we scale 0–10% → 0–100) */
function normalizeEngagement(avgEngagementRate) {
  if (avgEngagementRate == null || Number.isNaN(Number(avgEngagementRate))) return 40;
  const v = Number(avgEngagementRate);
  return clamp((v / 10) * 100);
}

/** Growth % → 0–100 linear, 5%+ → 100 */
function normalizeGrowth(growthRate) {
  if (growthRate == null || Number.isNaN(Number(growthRate))) return 30;
  const g = Number(growthRate);
  return clamp((g / 5) * 100);
}

/** Posts per week → 0–100; 5+ = 100 */
function normalizeConsistency(postsPerWeek) {
  if (postsPerWeek == null || Number.isNaN(Number(postsPerWeek))) return 20;
  const p = Number(postsPerWeek);
  return clamp((p / 5) * 100);
}

/** Comment/like ratio proxy → 20–100 */
function normalizeAudienceQuality(ratio) {
  if (ratio == null || Number.isNaN(Number(ratio))) return 50;
  const r = Number(ratio);
  if (r < 0.01) return 20;
  if (r > 0.05) return clamp(80 + (r - 0.05) * 400, 80, 100);
  return clamp(20 + ((r - 0.01) / 0.04) * 60, 20, 100);
}

module.exports = {
  clamp,
  normalizeEngagement,
  normalizeGrowth,
  normalizeConsistency,
  normalizeAudienceQuality,
};
