const { google } = require('googleapis');
const { decrypt } = require('../../../utils/encryption');

async function fetchYouTubeData(accessTokenEnc) {
  const access = decrypt(accessTokenEnc);
  const oauth2 = new google.auth.OAuth2();
  oauth2.setCredentials({ access_token: access });
  const youtube = google.youtube({ version: 'v3', auth: oauth2 });

  const chRes = await youtube.channels.list({
    part: 'statistics,snippet,contentDetails',
    mine: true,
  });
  console.log('Raw YouTube Channel Response:', JSON.stringify(chRes.data, null, 2));
  const ch = chRes.data.items?.[0];
  if (!ch) {
    return { items: [], account: null };
  }
  const stats = ch.statistics || {};
  const subs = Number(stats.subscriberCount || 0);
  const totalViews = Number(stats.viewCount || 0);
  const videoCount = Number(stats.videoCount || 0);

  const playlistId = ch.contentDetails?.relatedPlaylists?.uploads;
  const items = [];
  if (playlistId) {
    let pageToken;
    try {
      const pl = await youtube.playlistItems.list({
        part: 'snippet,contentDetails',
        playlistId,
        maxResults: 20,
        pageToken,
      });
      const vids = (pl.data.items || [])
        .map((it) => it.contentDetails?.videoId)
        .filter(Boolean);

      if (vids.length > 0) {
        const v = await youtube.videos.list({
          part: 'statistics,snippet,contentDetails',
          id: vids.join(','),
        });
        for (const video of v.data.items || []) {
          const st = video.statistics || {};
          const sn = video.snippet || {};
          const durationIso = video.contentDetails?.duration || '';
          items.push({
            external_content_id: video.id,
            content_type: 'video',
            title: sn.title || '',
            url: `https://www.youtube.com/watch?v=${video.id}`,
            thumbnail_url: sn.thumbnails?.high?.url || sn.thumbnails?.default?.url || null,
            published_at: sn.publishedAt || null,
            duration_seconds: parseDuration(durationIso),
            views: st.viewCount || 0,
            likes: st.likeCount || 0,
            comments: st.commentCount || 0,
            shares: 0,
            watch_time_seconds: null,
            platform_metadata: {
              categoryId: sn.categoryId,
              tags: sn.tags || [],
              defaultLanguage: sn.defaultLanguage,
              defaultAudioLanguage: sn.defaultAudioLanguage,
            },
          });
        }
      }
    } catch (err) {
      console.warn('Error fetching YouTube videos:', err.message);
    }
  }

  const account = {
    followers: subs,
    following: null,
    total_views: totalViews,
    total_posts: videoCount,
    avg_engagement_rate: null,
    growth_rate: null,
    post_frequency: null,
    snapshot_date: new Date(),
  };

  console.log('--- FULL YOUTUBE DATA FETCHED ---');
  console.log('Account Stats:', JSON.stringify(account, null, 2));
  console.log('Content Items Count:', items.length);
  console.log('Latest Content Item Example:', JSON.stringify(items[0], null, 2));
  console.log('---------------------------------');

  return { items, account };
}

function parseDuration(iso) {
  if (!iso || !iso.startsWith('PT')) return null;
  const m = iso.match(/(\d+H)?(\d+M)?(\d+S)?/);
  if (!m) return null;
  let sec = 0;
  if (m[1]) sec += 3600 * parseInt(m[1], 10);
  if (m[2]) sec += 60 * parseInt(m[2], 10);
  if (m[3]) sec += parseInt(m[3], 10);
  return sec || null;
}

module.exports = { fetchYouTubeData };
