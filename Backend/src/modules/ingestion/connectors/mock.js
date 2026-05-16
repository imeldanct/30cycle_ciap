const crypto = require('crypto');

function mockItems(platform) {
  const n = 5;
  const items = [];
  for (let i = 0; i < n; i += 1) {
    const id = `${platform}_${crypto.randomBytes(6).toString('hex')}`;
    const views = 1000 + Math.floor(Math.random() * 500000);
    const likes = Math.floor(views * (0.02 + Math.random() * 0.08));
    let contentType = 'video';
    if (platform === 'spotify') contentType = 'track';
    if (platform === 'instagram') contentType = i % 2 === 0 ? 'reel' : 'post';
    if (platform === 'tiktok') contentType = 'video';

    items.push({
      external_content_id: id,
      content_type: contentType,
      title: `${platform} mock content ${i + 1}`,
      url: `https://${platform}.example.com/${id}`,
      thumbnail_url: null,
      published_at: new Date(Date.now() - i * 86400000).toISOString(),
      duration_seconds: 30 + i * 10,
      views,
      likes,
      comments: Math.floor(likes * 0.1),
      shares: Math.floor(likes * 0.02),
      watch_time_seconds: null,
      platform_metadata: { mock: true, platform },
    });
  }
  return items;
}

function mockAccount(platform) {
  return {
    followers: 5000 + Math.floor(Math.random() * 200000),
    following: 200 + Math.floor(Math.random() * 800),
    total_views: 100000 + Math.floor(Math.random() * 5_000_000),
    total_posts: 30 + Math.floor(Math.random() * 200),
    avg_engagement_rate: 2 + Math.random() * 6,
    growth_rate: Math.random() * 15,
    post_frequency: 2 + Math.random() * 5,
    snapshot_date: new Date(),
  };
}

function mockAudience() {
  return {
    age_distribution: { '18-24': 0.42, '25-34': 0.31, '35-44': 0.17 },
    location_distribution: { Lagos: 0.38, Abuja: 0.22, PortHarcourt: 0.1 },
    gender_distribution: { male: 0.55, female: 0.45 },
    interest_tags: ['music', 'lifestyle', 'comedy'],
  };
}

module.exports = { mockItems, mockAccount, mockAudience };
