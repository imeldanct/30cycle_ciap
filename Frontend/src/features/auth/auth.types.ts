// ─── Auth & User ─────────────────────────────────────────────────────────────

export type UserRole = 'creator' | 'sme' | 'admin';

export interface ConnectedPlatform {
  id: string;
  platform: string;
  handle?: string | null;
  platform_username?: string | null;
  followers: number | string | null;
  isActive: boolean;
  token_expires_at?: string | null;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  display_name: string | null;
  bio: string | null;
  category: string | null;
  location: string | null;
  is_active: boolean;
  is_public: boolean;
  connected_platforms: ConnectedPlatform[];
  _count?: {
    connected_platforms: number;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  role: 'creator' | 'sme';
}

export interface LoginResponse extends AuthTokens {
  user: User;
}

export interface ForgotPasswordResponse {
  sent: boolean;
  token?: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export type DashboardPeriod = '7d' | '30d' | '90d';

export interface DashboardSummary {
  totalAudience: number | string;
  engagementRate: number | string;
  estimatedDealValue: number | string;
  conversionRate: number | string;
}

export interface GrowthPoint {
  week?: string;
  label?: string;
  date?: string | number;
  followers: number | string;
  engagement?: number | string;
  views?: number | string;
}

export interface ComparePeriodMetrics {
  views: number | string;
  followers: number | string;
  samples: number;
  label: string;
}

export interface ComparePeriodsResponse {
  period1: ComparePeriodMetrics;
  period2: ComparePeriodMetrics;
}

export interface PlatformMetric {
  platformId: string;
  platform: string;
  username: string;
  metrics: {
    id: string;
    user_id: string;
    platform_id: string;
    platform: string;
    followers: number | string;
    engagementRate: number | string;
    total_posts?: number | string;
    total_post?: number | string;
    total_views?: number | string;
    views?: number | string;
    growth_rate?: number | string;
    [key: string]: any;
  };
}

export interface PlatformSummary {
  platform: string;
  connected: {
    id: string;
    user_id: string;
    platform: string;
    platform_user_id: string;
    platform_username?: string | null;
    access_token: string;
    refresh_token?: string | null;
    token_expires_at?: string | null;
    scopes: string[];
    is_active: boolean;
    last_synced_at?: string | null;
    created_at?: string | null;
  };
  latest: {
    id: string;
    user_id: string;
    platform_id: string;
    platform: string;
    followers: number | string;
    following?: number;
    total_views?: number | string;
    total_posts?: number;
    avg_engagement_rate?: number | string;
    growth_rate?: number | string;
    post_frequency?: number | string;
    snapshot_date?: string;
    recorded_at?: string;
    [key: string]: any;
  };
}

export interface TopContentItem {
  id: string;
  title: string;
  platform: string;
  content_type: string;
  views: number | string;
  thumbnail_url?: string | null;
  likes?: number | string;
}

export interface ContentItem extends TopContentItem {
  published_at?: string | null;
  engagement_rate?: number | string | null;
}

// ─── Score ────────────────────────────────────────────────────────────────────

export interface InfluenceScore {
  total_score: number | string;
  engagement_component: number | string | null;
  growth_component: number | string | null;
  consistency_component: number | string | null;
  audience_quality_component: number | string | null;
  computed_at: string | null;
}

// ─── Analytics / Audience ─────────────────────────────────────────────────────

export interface AudienceSnapshot {
  platformId: string;
  platform: string;
  ageDistribution: Record<string, number> | null;
  genderDistribution: Record<string, number> | null;
  locationDistribution: Record<string, number> | null;
  interests: string[] | null;
}

export interface AudienceData {
  snapshots: AudienceSnapshot[];
  totalFollowers: number | string;
}

// ─── Generic API wrapper ──────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  message: string;
  statusCode: number;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
