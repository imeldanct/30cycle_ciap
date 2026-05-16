const { google } = require('googleapis');
const { env } = require('../../../config/env');

function getOAuth2Client() {
  return new google.auth.OAuth2(
    env.YOUTUBE_CLIENT_ID,
    env.YOUTUBE_CLIENT_SECRET,
    env.YOUTUBE_REDIRECT_URI,
  );
}

function getAuthUrl(state) {
  const oauth2 = getOAuth2Client();
  return oauth2.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/youtube.readonly',
      'https://www.googleapis.com/auth/yt-analytics.readonly',
    ],
    state,
  });
}

async function exchangeCode(code) {
  const oauth2 = getOAuth2Client();
  const { tokens } = await oauth2.getToken(code);
  oauth2.setCredentials(tokens);
  const youtube = google.youtube({ version: 'v3', auth: oauth2 });
  const ch = await youtube.channels.list({ part: 'snippet', mine: true });
  const item = ch.data.items?.[0];
  const platformUserId = item?.id || 'unknown';
  const platformUsername = item?.snippet?.title || item?.snippet?.customUrl || null;
  return {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expiry_date: tokens.expiry_date,
    platform_user_id: platformUserId,
    platform_username: platformUsername,
    scopes: tokens.scope ? tokens.scope.split(' ') : [],
  };
}

module.exports = { getAuthUrl, exchangeCode, getOAuth2Client };
