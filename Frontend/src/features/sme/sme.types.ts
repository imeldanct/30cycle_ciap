export interface SmeInfluenceScore {
  id: string;
  user_id: string;
  total_score: number | string;
  engagement_component: number | string;
  growth_component: number | string;
  consistency_component: number | string;
  audience_quality_component: number | string;
  computed_at: string;
  metadata?: any;
}

export interface SmeRecentMetric {
  id: string;
  platform: string;
  followers: number | string;
  avg_engagement_rate: number | string;
  growth_rate: number | string;
  recorded_at: string;
}

export interface SmeRecommendation {
  creator: {
    id: string;
    display_name?: string | null;
    email?: string;
    category?: string | null;
    location?: string | null;
    connected_platforms?: Array<{ platform: string; handle?: string | null; followers?: number | string | null }>;
  };
  score: number | SmeInfluenceScore;
  reason: string;
}

export interface SmeCreatorItem {
  user: {
    id: string;
    display_name?: string | null;
    email?: string;
    category?: string | null;
    location?: string | null;
    connected_platforms?: Array<{ platform: string; handle?: string | null; followers?: number | string | null }>;
  };
  score: number | SmeInfluenceScore;
}

export interface SmeCreatorSearchResult {
  items: SmeCreatorItem[];
  page?: number;
  total?: number;
  limit?: number;
}

export interface SmeComparisonResult {
  creators: Array<{
    user: SmeCreatorItem['user'] & { bio?: string };
    influenceScore: SmeInfluenceScore;
    recentMetricsSample: SmeRecentMetric[];
  }>;
}

export interface SmeCampaign {
  id: string;
  name: string;
  goal?: string | null;
  budget?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: string;
  creators?: Array<{ id: string; creator_user_id: string; status: string }>;
  metrics?: SmeMetricResult;
}

export interface SmeMetricResult {
  campaignId: string;
  totalClicks: string | number;
  totalConversions: string | number;
  estimatedRevenue: number | null;
  budget: number | null;
  roi: number | null;
  creators: Array<{
    id: string;
    creator_user_id: string;
    status: string;
    views_attributed?: number | string;
    clicks_attributed?: number | string;
    display_name?: string;
  }>;
}


export interface SmeForecastResult {
  predictedReach: number;
  predictedEngagement: number;
  predictedConversions: number;
  avgInfluenceScore: number;
}
