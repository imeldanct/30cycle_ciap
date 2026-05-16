function num(n, d = 0) {
  const x = Number(n);
  return Number.isFinite(x) ? x : d;
}

function bigint(n, d = 0n) {
  try {
    const x = BigInt(Math.floor(Number(n)) || 0);
    return x;
  } catch {
    return BigInt(d);
  }
}

function engagementRate(views, likes, comments, shares) {
  const v = Number(views) || 0;
  if (v <= 0) return null;
  const e = num(likes) + num(comments) + num(shares);
  return Math.round((e / v) * 10000) / 100;
}

function normalizeContentItem(platform, raw) {
  const views = bigint(raw.views);
  const likes = num(raw.likes);
  const comments = num(raw.comments);
  const shares = num(raw.shares);
  
  // Mock sentiment score if not provided (0.5 to 0.95 range for demo)
  let sentiment = raw.sentiment_score != null ? num(raw.sentiment_score) : null;
  if (sentiment == null && views > 0n) {
    sentiment = 0.6 + Math.random() * 0.35;
  }

  return {
    platform,
    external_content_id: String(raw.external_content_id),
    content_type: raw.content_type || 'video',
    title: raw.title || null,
    url: raw.url || null,
    thumbnail_url: raw.thumbnail_url || null,
    published_at: raw.published_at ? new Date(raw.published_at) : null,
    duration_seconds: raw.duration_seconds != null ? num(raw.duration_seconds) : null,
    views,
    likes,
    comments,
    shares,
    watch_time_seconds: raw.watch_time_seconds != null ? bigint(raw.watch_time_seconds) : null,
    engagement_rate: engagementRate(views, likes, comments, shares),
    sentiment_score: sentiment,
    platform_metadata: raw.platform_metadata || null,
  };
}

function normalizeAccountMetrics(platform, raw) {
  return {
    platform,
    followers: bigint(raw.followers),
    following: raw.following != null ? num(raw.following) : null,
    total_views: bigint(raw.total_views),
    total_posts: num(raw.total_posts),
    avg_engagement_rate: raw.avg_engagement_rate != null ? num(raw.avg_engagement_rate) : null,
    growth_rate: raw.growth_rate != null ? num(raw.growth_rate) : null,
    post_frequency: raw.post_frequency != null ? num(raw.post_frequency) : null,
    snapshot_date: new Date(raw.snapshot_date || Date.now()),
  };
}

module.exports = { normalizeContentItem, normalizeAccountMetrics, engagementRate };
