import { apiClient } from './api';
import type {
  AuthTokens,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  User,
  DashboardPeriod,
  DashboardSummary,
  GrowthPoint,
  ComparePeriodsResponse,
  PlatformMetric,
  PlatformSummary,
  InfluenceScore,
  AudienceData,
  TopContentItem,
  ContentItem,
  ForgotPasswordResponse,
  ResetPasswordPayload,
} from '@/src/features/auth/auth.types';
import type {
  SmeCampaign,
  SmeCreatorItem,
  SmeCreatorSearchResult,
  SmeForecastResult,
  SmeMetricResult,
  SmeRecommendation,
  SmeComparisonResult,
} from '@/src/features/sme/sme.types';

export const authApi = {
  register(payload: RegisterPayload) {
    return apiClient.post<User>('/auth/register', payload, { skipAuth: true });
  },
  login(payload: LoginPayload) {
    return apiClient.post<LoginResponse>('/auth/login', payload, { skipAuth: true });
  },
  refresh(refreshToken: string) {
    return apiClient.post<AuthTokens>('/auth/refresh', { refreshToken }, { skipAuth: true });
  },
  logout() {
    return apiClient.post<null>('/auth/logout');
  },
  me() {
    return apiClient.get<User>('/auth/me');
  },
  updateProfile(data: { display_name?: string; bio?: string; category?: string; location?: string }) {
    return apiClient.put<User>('/auth/profile', data);
  },
  changePassword(data: { currentPassword: string; newPassword: string }) {
    return apiClient.put<null>('/auth/password', data);
  },
  forgotPassword(email: string) {
    return apiClient.post<ForgotPasswordResponse>('/auth/forgot-password', { email }, { skipAuth: true });
  },
  resetPassword(payload: ResetPasswordPayload) {
    return apiClient.post<null>('/auth/reset-password', payload, { skipAuth: true });
  },
  deleteAccount(password: string) {
    return apiClient.delete<null>('/auth/account', { password });
  },
};

export const oauthApi = {
  platforms() {
    return apiClient.get<unknown>('/oauth/platforms');
  },
  start(platform: string) {
    return apiClient.get<{ url: string }>(`/oauth/${platform}`);
  },
  disconnect(platform: string) {
    return apiClient.delete<null>(`/oauth/${platform}`);
  },
  refresh(platform: string) {
    return apiClient.post<unknown>(`/oauth/${platform}/refresh`);
  },
  status(platform: string) {
    return apiClient.get<unknown>(`/oauth/${platform}/status`);
  },
  mockConnect(platform: string, username?: string) {
    return apiClient.post<unknown>(`/oauth/${platform}/mock`, { username });
  },
};

export const ingestionApi = {
  ingestAll() {
    return apiClient.post<unknown>('/ingest/all');
  },
  ingestPlatform(platform: string) {
    return apiClient.post<unknown>(`/ingest/${platform}`);
  },
  status() {
    return apiClient.get<unknown>('/ingest/status');
  },
  logs(params?: { limit?: number; platform?: string }) {
    return apiClient.get<unknown>('/ingest/logs', { params });
  },
};

export const dashboardApi = {
  summary(period?: DashboardPeriod) {
    return apiClient.get<DashboardSummary>('/dashboard', { params: { period } });
  },
  platforms() {
    return apiClient.get<PlatformMetric[]>('/dashboard/platforms');
  },
  platformSummary(platformId: string) {
    return apiClient.get<PlatformSummary>(`/dashboard/summary/${platformId}`);
  },
  topContent(params?: { limit?: number; metric?: 'views' | 'engagement' }) {
    return apiClient.get<TopContentItem[]>('/dashboard/top-content', { params });
  },
  growth(period?: DashboardPeriod, platform?: string) {
    return apiClient.get<GrowthPoint[]>('/dashboard/growth', { params: { period, platform } });
  },
  engagement(period?: DashboardPeriod) {
    return apiClient.get<unknown>('/dashboard/engagement', { params: { period } });
  },
};

export const contentApi = {
  list(params?: { page?: number; limit?: number; platform?: string; type?: string }) {
    return apiClient.get<{ items: ContentItem[]; page: number; limit: number; total: number }>('/content', { params });
  },
  get(id: string) {
    return apiClient.get<unknown>(`/content/${id}`);
  },
  sentiment(id: string) {
    return apiClient.get<unknown>(`/content/${id}/sentiment`);
  },
  bestTimes() {
    return apiClient.get<unknown>('/content/best-times');
  },
  byType() {
    return apiClient.get<unknown>('/content/by-type');
  },
};

export const analyticsApi = {
  audience() {
    return apiClient.get<AudienceData>('/analytics/audience');
  },
  audiencePlatform(platformId: string) {
    return apiClient.get<unknown>(`/analytics/audience/${platformId}`);
  },
  trends(params?: { period?: DashboardPeriod }) {
    return apiClient.get<unknown>('/analytics/trends', { params });
  },
  retention() {
    return apiClient.get<unknown>('/analytics/retention');
  },
  comparePeriods(period1?: string, period2?: string) {
    return apiClient.get<ComparePeriodsResponse>('/analytics/compare-periods', { params: { period1, period2 } });
  },
};

export const metricsApi = {
  history(platformId: string, limit?: number) {
    return apiClient.get<unknown>(`/metrics/${platformId}`, { params: { limit } });
  },
  latest(platformId: string) {
    return apiClient.get<unknown>(`/metrics/${platformId}/latest`);
  },
};

export const monetizationApi = {
  data() {
    return apiClient.get<unknown>('/monetization');
  },
};

export const scoreApi = {
  me() {
    return apiClient.get<InfluenceScore>('/score/me');
  },
  history(limit?: number) {
    return apiClient.get<unknown>('/score/history', { params: { limit } });
  },
  compute() {
    return apiClient.post<unknown>('/score/compute');
  },
  computeAdmin(creatorId: string) {
    return apiClient.post<unknown>(`/score/compute/${creatorId}`);
  },
  rank(params?: { niche?: string; location?: string; platform?: string; minScore?: number; maxScore?: number; page?: number; limit?: number }) {
    return apiClient.get<unknown>('/score/rank', { params });
  },
  breakdown(creatorId: string) {
    return apiClient.get<unknown>(`/score/breakdown/${creatorId}`);
  },
};

export const profileApi = {
  getProfile(creatorId: string) {
    return apiClient.get<unknown>(`/profile/${creatorId}`);
  },
  getContent(creatorId: string, params?: { limit?: number }) {
    return apiClient.get<unknown>(`/profile/${creatorId}/content`, { params });
  },
  setVisibility(isPublic: boolean) {
    return apiClient.patch<unknown>('/profile/visibility', { isPublic });
  },
  shareLink() {
    return apiClient.get<unknown>('/profile/me/share-link');
  },
};

export const smeApi = {
  forecast(params: { budget: number; creatorIds: string[] }) {
    return apiClient.get<SmeForecastResult>('/sme/forecast', { params: { budget: params.budget, creatorIds: params.creatorIds.join(',') } });
  },
  recommendations() {
    return apiClient.get<SmeRecommendation[]>('/sme/recommendations');
  },
  creators(params?: { niche?: string; location?: string; platform?: string; minScore?: number; maxScore?: number; page?: number; limit?: number }) {
    return apiClient.get<SmeCreatorSearchResult>('/sme/creators', { params });
  },
  compare(creatorIds: string[]) {
    return apiClient.post<SmeComparisonResult>('/sme/compare', { creatorIds });
  },
  getCreator(creatorId: string) {
    return apiClient.get<SmeCreatorItem>(`/sme/creators/${creatorId}`);
  },
  createCampaign(body: { name: string; goal: string; budget?: number; startDate?: string; endDate?: string }) {
    return apiClient.post<SmeCampaign>('/sme/campaigns', body);
  },
  listCampaigns(params?: { status?: string }) {
    return apiClient.get<SmeCampaign[]>('/sme/campaigns', { params });
  },
  getCampaign(id: string) {
    return apiClient.get<SmeCampaign>(`/sme/campaigns/${id}`);
  },
  updateCampaign(id: string, body: { name?: string; budget?: number; endDate?: string; status?: string }) {
    return apiClient.put<SmeCampaign>(`/sme/campaigns/${id}`, body);
  },
  deleteCampaign(id: string) {
    return apiClient.delete<unknown>(`/sme/campaigns/${id}`);
  },
  addCreator(campaignId: string, creatorProfileId: string, status?: string) {
    return apiClient.post<unknown>(`/sme/campaigns/${campaignId}/creators`, { creatorProfileId, status });
  },
  removeCreator(campaignId: string, creatorId: string) {
    return apiClient.delete<unknown>(`/sme/campaigns/${campaignId}/creators/${creatorId}`);
  },
  getMetrics(campaignId: string) {
    return apiClient.get<SmeMetricResult>(`/sme/campaigns/${campaignId}/metrics`);
  },
  postMetrics(campaignId: string, body: { totalClicks?: number; totalConversions?: number; estimatedRevenue?: number }) {
    return apiClient.post<SmeMetricResult>(`/sme/campaigns/${campaignId}/metrics`, body);
  },
};

export const adminApi = {
  users(params?: { role?: string; page?: number; limit?: number }) {
    return apiClient.get<unknown>('/admin/users', { params });
  },
  setUserStatus(id: string, isActive: boolean) {
    return apiClient.put<unknown>(`/admin/users/${id}/status`, { isActive });
  },
  triggerIngest() {
    return apiClient.post<unknown>('/admin/ingest/trigger');
  },
  stats() {
    return apiClient.get<unknown>('/admin/stats');
  },
};

export const healthApi = {
  check() {
    return apiClient.get<unknown>('/health', { skipAuth: true });
  },
};
