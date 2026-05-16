import {
  LayoutGrid,
  Users,
  DollarSign,
  TrendingUp,
} from "lucide-react";

export const creatorNav = {
  role: "Creator",
  desktop: [
    {
      label: "Command Center",
      href: "/creator/dashboard",
      icon: LayoutGrid,
    },
    {
      label: "Audience Intel",
      href: "/creator/dashboard/audience-intel",
      icon: Users,
    },
    {
      label: "Growth",
      href: "/creator/dashboard/growth",
      icon: TrendingUp,
    },
    {
      label: "Social",
      href: "/creator/social",
      icon: Users,
    },
  ],
  mobile: [
    {
      label: "Overview",
      href: "/creator/dashboard",
      icon: LayoutGrid,
    },
    {
      label: "Audience",
      href: "/creator/dashboard/audience-intel",
      icon: Users,
    },
    {
      label: "Growth",
      href: "/creator/dashboard/growth",
      icon: TrendingUp,
    },
    {
      label: "Social",
      href: "/creator/social",
      icon: Users,
    },
  ],
};

export const smeNav = {
  role: "SME",
  desktop: [
    {
      label: "Discovery Engine",
      href: "/sme/dashboard",
      icon: LayoutGrid,
    },
    {
      label: "Campaign",
      href: "/sme/dashboard/campaign",
      icon: Users,
    },
    {
      label: "ROI",
      href: "/sme/dashboard/roi",
      icon: TrendingUp,
    },
  ],
  mobile: [
    {
      label: "Discovery Engine",
      href: "/sme/dashboard",
      icon: LayoutGrid,
    },
    {
      label: "Campaign",
      href: "/sme/dashboard/campaign",
      icon: Users,
    },
    {
      label: "ROI",
      href: "/sme/dashboard/roi",
      icon: TrendingUp,
    },
  ],
};

export const adminNav = {
  role: "Admin",
  desktop: [
    {
      label: "System Overview",
      href: "/admin",
      icon: LayoutGrid,
    },
    {
      label: "User Management",
      href: "/admin/users",
      icon: Users,
    },
  ],
  mobile: [
    {
      label: "Overview",
      href: "/admin",
      icon: LayoutGrid,
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: Users,
    },
  ],
};

// export const creatorStats = {
//   name: "Tomiwa",
//   totalAudience: "12.4M",
//   audienceGrowth: "+12%",
//   avgEngagement: "8.4%",
//   engagementGrowth: "+2.1%",
//   influenceScore: 92,
//   scoreRank: "Top 2% in Nigeria",
//   scoreChange: "+4 pts vs last week",
//   estimatedDealValue: "₦18.5M",
//   dealValueGrowth: "+23%",
//   conversionRate: "3.2%",
//   conversionGrowth: "+0.8%",
// };

// export const growthTrends = [
//   { week: "W1", followers: 3000, engagement: 2200, revenue: 450000 },
//   { week: "W2", followers: 4500, engagement: 3800, revenue: 620000 },
//   { week: "W3", followers: 6000, engagement: 5200, revenue: 890000 },
//   { week: "W4", followers: 8000, engagement: 7100, revenue: 1200000 },
//   { week: "W5", followers: 9200, engagement: 7800, revenue: 1450000 },
//   { week: "W6", followers: 11000, engagement: 9400, revenue: 1800000 },
// ];

// export const platformBreakdown = [
//   { platform: "YouTube", followers: "4.2M", engagement: "6.1%", icon: "▶", color: "hsl(0, 84%, 60%)" },
//   { platform: "Instagram", followers: "5.1M", engagement: "9.4%", icon: "◎", color: "hsl(280, 70%, 55%)" },
//   { platform: "TikTok", followers: "3.1M", engagement: "11.2%", icon: "♪", color: "hsl(160, 84%, 44%)" },
// ];

// export const platformFlow = [
//   { from: "TikTok", to: "Instagram", flow: 34 },
//   { from: "TikTok", to: "YouTube", flow: 22 },
//   { from: "Instagram", to: "YouTube", flow: 18 },
//   { from: "YouTube", to: "Instagram", flow: 12 },
// ];

export const contentHeatmap = [
  { day: "Mon", hours: [10, 8, 5, 3, 2, 2, 5, 15, 25, 40, 55, 60, 50, 45, 50, 55, 70, 80, 95, 85, 60, 40, 25, 15] },
  { day: "Tue", hours: [8, 5, 4, 2, 2, 3, 8, 20, 35, 50, 60, 55, 45, 40, 48, 52, 65, 75, 90, 80, 55, 35, 20, 12] },
  { day: "Wed", hours: [12, 9, 6, 3, 2, 2, 6, 18, 30, 45, 58, 62, 52, 48, 55, 60, 72, 82, 92, 88, 62, 42, 28, 18] },
  { day: "Thu", hours: [9, 7, 5, 3, 2, 2, 5, 16, 28, 42, 55, 58, 48, 42, 50, 55, 68, 78, 88, 82, 58, 38, 22, 14] },
  { day: "Fri", hours: [11, 8, 5, 3, 2, 3, 7, 22, 35, 52, 65, 68, 58, 52, 58, 62, 75, 88, 98, 92, 68, 48, 32, 20] },
  { day: "Sat", hours: [15, 12, 8, 5, 4, 4, 10, 25, 40, 55, 70, 75, 65, 60, 65, 70, 80, 90, 95, 88, 70, 52, 35, 22] },
  { day: "Sun", hours: [18, 14, 10, 6, 4, 3, 8, 20, 35, 48, 62, 68, 60, 55, 60, 65, 78, 85, 92, 85, 65, 48, 30, 18] },
];

// export const topContent = [
//   { title: "Lagos Tech Week VLOG", type: "YouTube • Video", views: "120K", sentiment: "Positive", roi: "₦2.4M", thumbnail: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=320&h=180&fit=crop" },
//   { title: "How to pitch to investors", type: "Instagram • Reel", views: "45K", sentiment: "Positive", roi: "₦800K", thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=320&h=180&fit=crop" },
//   { title: "Day in the life of a dev", type: "TikTok • Video", views: "80K", sentiment: "Positive", roi: "₦1.6M", thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=320&h=180&fit=crop" },
//   { title: "Afrobeats x Code culture", type: "YouTube • Short", views: "210K", sentiment: "Positive", roi: "₦3.1M", thumbnail: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=320&h=180&fit=crop" },
// ];

// export const creators = [
//   {
//     id: 1, name: "Tomiwa Tech", niche: "Technology", location: "Lagos",
//     audience: "450K", engagement: "8.4%", score: 92, avatar: "TT",
//     photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
//     roi: 3.2, verified: true, weeklyGrowth: 12,
//     campaigns: [
//       { brand: "MTN", roi: 3.5, reach: "1.2M" },
//       { brand: "Paystack", roi: 2.8, reach: "800K" },
//       { brand: "Jumia", roi: 3.1, reach: "950K" },
//     ],
//     ageDemo: [
//       { age: "18-24", pct: 35 }, { age: "25-34", pct: 40 }, { age: "35-44", pct: 18 }, { age: "45+", pct: 7 },
//     ],
//     topLocations: ["Lagos", "Abuja", "London"],
//   },
//   {
//     id: 2, name: "Chef Amaka", niche: "Food & Lifestyle", location: "Abuja",
//     audience: "1.2M", engagement: "6.5%", score: 88, avatar: "CA",
//     photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face",
//     roi: 2.8, verified: true, weeklyGrowth: 8,
//     campaigns: [
//       { brand: "Dangote", roi: 2.5, reach: "2.1M" },
//       { brand: "Indomie", roi: 3.2, reach: "1.8M" },
//       { brand: "Coca-Cola", roi: 2.9, reach: "1.5M" },
//     ],
//     ageDemo: [
//       { age: "18-24", pct: 25 }, { age: "25-34", pct: 45 }, { age: "35-44", pct: 22 }, { age: "45+", pct: 8 },
//     ],
//     topLocations: ["Abuja", "Lagos", "Accra"],
//   },
//   {
//     id: 3, name: "Bovi Comedy", niche: "Comedy", location: "Port Harcourt",
//     audience: "3.5M", engagement: "12.1%", score: 95, avatar: "BC",
//     photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face",
//     roi: 4.1, verified: true, weeklyGrowth: 15,
//     campaigns: [
//       { brand: "GLO", roi: 4.5, reach: "5.2M" },
//       { brand: "Pepsi", roi: 3.8, reach: "4.1M" },
//       { brand: "Bet9ja", roi: 4.0, reach: "3.8M" },
//     ],
//     ageDemo: [
//       { age: "18-24", pct: 42 }, { age: "25-34", pct: 35 }, { age: "35-44", pct: 15 }, { age: "45+", pct: 8 },
//     ],
//     topLocations: ["Lagos", "Port Harcourt", "Abuja"],
//   },
//   {
//     id: 4, name: "Sisi Yemmie", niche: "Food & Vlog", location: "Lagos",
//     audience: "800K", engagement: "7.2%", score: 85, avatar: "SY",
//     photo: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop&crop=face",
//     roi: 2.5, verified: false, weeklyGrowth: 5,
//     campaigns: [
//       { brand: "Knorr", roi: 2.4, reach: "600K" },
//       { brand: "DevicePlug", roi: 2.8, reach: "500K" },
//       { brand: "Mouka", roi: 2.3, reach: "450K" },
//     ],
//     ageDemo: [
//       { age: "18-24", pct: 20 }, { age: "25-34", pct: 42 }, { age: "35-44", pct: 28 }, { age: "45+", pct: 10 },
//     ],
//     topLocations: ["Lagos", "Ibadan", "London"],
//   },
//   {
//     id: 5, name: "Mark Angel", niche: "Comedy", location: "Lagos",
//     audience: "8.2M", engagement: "14.5%", score: 97, avatar: "MA",
//     photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face",
//     roi: 5.2, verified: true, weeklyGrowth: 18,
//     campaigns: [
//       { brand: "Airtel", roi: 5.0, reach: "12M" },
//       { brand: "Peak Milk", roi: 4.8, reach: "9M" },
//       { brand: "Globacom", roi: 5.5, reach: "10M" },
//     ],
//     ageDemo: [
//       { age: "18-24", pct: 48 }, { age: "25-34", pct: 30 }, { age: "35-44", pct: 14 }, { age: "45+", pct: 8 },
//     ],
//     topLocations: ["Lagos", "Abuja", "Accra"],
//   },
//   {
//     id: 6, name: "Dimma Umeh", niche: "Fashion", location: "Lagos",
//     audience: "2.1M", engagement: "9.8%", score: 91, avatar: "DU",
//     photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face",
//     roi: 3.6, verified: true, weeklyGrowth: 11,
//     campaigns: [
//       { brand: "MAC", roi: 3.8, reach: "2.8M" },
//       { brand: "Zara", roi: 3.2, reach: "2.2M" },
//       { brand: "Fashion Nova", roi: 3.9, reach: "2.5M" },
//     ],
//     ageDemo: [
//       { age: "18-24", pct: 38 }, { age: "25-34", pct: 40 }, { age: "35-44", pct: 16 }, { age: "45+", pct: 6 },
//     ],
//     topLocations: ["Lagos", "London", "New York"],
//   },
// ];

export const smartPills = [
  "Rising Stars in Lagos",
  "High-Conversion Gen-Z",
  "ROI Kings",
  "Verified Elite",
  "Trending Nationwide",
  "Music & Culture",
];

export const nigerianStates = [
  "All States", "Lagos", "Abuja", "Rivers", "Ogun", "Kano", "Oyo", "Kaduna", "Enugu", "Delta", "Edo"
];

export const niches = [
  "All Niches", "Technology", "Comedy", "Food & Lifestyle", "Fashion", "Music", "Sports", "Education", "Finance"
];

// // export const stateInfluenceDensity = [
// //   { state: "Lagos", creators: 1250, density: 95, lat: 6.5244, lng: 3.3792 },
// //   { state: "Abuja", creators: 680, density: 72, lat: 9.0579, lng: 7.4951 },
// //   { state: "Rivers", creators: 320, density: 48, lat: 4.8156, lng: 7.0498 },
// //   { state: "Oyo", creators: 280, density: 42, lat: 7.8400, lng: 3.9470 },
// //   { state: "Kano", creators: 190, density: 32, lat: 12.0022, lng: 8.5920 },
// //   { state: "Enugu", creators: 160, density: 28, lat: 6.4584, lng: 7.5464 },
// //   { state: "Delta", creators: 140, density: 24, lat: 5.8904, lng: 5.6804 },
// //   { state: "Ogun", creators: 120, density: 20, lat: 6.9980, lng: 3.4737 },
// // ];

// // export const monetizationData = {
// //   totalEarnings: "₦42.8M",
// //   earningsGrowth: "+34%",
// //   activeContracts: [
// //     { brand: "MTN Nigeria", status: "Paid", value: "₦8.5M", date: "2024-01" },
// //     { brand: "Paystack", status: "Pending", value: "₦4.2M", date: "2024-02" },
// //     { brand: "Jumia", status: "Paid", value: "₦6.1M", date: "2024-01" },
// //     { brand: "Dangote Group", status: "Active", value: "₦12.0M", date: "2024-03" },
// //     { brand: "Flutterwave", status: "Paid", value: "₦3.8M", date: "2023-12" },
// //     { brand: "Coca-Cola NG", status: "Pending", value: "₦8.2M", date: "2024-02" },
// //   ],
// //   payoutHistory: [
// //     { month: "Sep", amount: 2800000 },
// //     { month: "Oct", amount: 3200000 },
// //     { month: "Nov", amount: 4100000 },
// //     { month: "Dec", amount: 3800000 },
// //     { month: "Jan", amount: 5200000 },
// //     { month: "Feb", amount: 6800000 },
// //     { month: "Mar", amount: 8500000 },
// //   ],
// // };

// // export const trendingCreators = [
// //   { name: "Tomiwa Tech", state: "Lagos", growth: "+12%" },
// //   { name: "Bovi Comedy", state: "Rivers", growth: "+15%" },
// //   { name: "Mark Angel", state: "Lagos", growth: "+18%" },
// //   { name: "Dimma Umeh", state: "Lagos", growth: "+11%" },
// // ];

// // export const campaignSentiment = [
// //   { name: "Positive", value: 68, color: "hsl(30, 100%, 50%)" },
// //   { name: "Neutral", value: 24, color: "hsl(0, 0%, 40%)" },
// //   { name: "Negative", value: 8, color: "hsl(0, 72%, 55%)" },
// // ];
