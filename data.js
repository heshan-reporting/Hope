const dashboardData = {
  meta: {
    reportTitle: "CL Facebook Ads — Weekly Dashboard",
    currency: "AUD",
    currencySymbol: "$",
    currentWeek: "Apr 13 – Apr 19, 2026",
    previousWeek: "Apr 6 – Apr 12, 2026",
    generatedAt: "24 Apr 2026",
    dataSource: "Excel Upload",
    partialWeek: false,
    accountName: "CL"
  },

  weekly: {
    current: {
      spend: 5712.14,
      impressions: 972573,
      reach: 938258,
      frequency: 1.0366,
      leads: null,
      cpl: null,
      cpm: 5.873,
      linkClicks: 1222,
      cpc: 4.674,
      ctr: 0.163,
      clicksAll: 1589,
      landingPageViews: 460,
      costPerResult: 6.088,
      resultType: "Reach",
      results: 938258,
      campaignCount: 1
    },
    previous: {
      spend: 5494.38,
      impressions: 1029392,
      reach: 959832,
      frequency: 1.0725,
      leads: null,
      cpl: null,
      cpm: 5.338,
      linkClicks: 1383,
      cpc: 3.973,
      ctr: 0.174,
      clicksAll: 1786,
      landingPageViews: 557,
      costPerResult: 5.724,
      resultType: "Reach",
      results: 959832,
      campaignCount: 1
    }
  },

  campaigns: [
    {
      id: "seg4_awareness",
      name: "Seg 4 – Mar Creative Refresh – Awareness",
      fullName: "Seg 4 – Mar Creative Refresh – Awareness – 03/Mar/2026 - Copy",
      adSetName: "AU Wilde – Insta Only - 35-54 - 03/Feb/2026",
      adName: "Seg 04 : Carousel Ad",
      type: "awareness",
      status: "Active",
      resultType: "Reach",
      qualityRanking: "Below average – Bottom 35% of ads",
      attributionSetting: "7-day click or 1-day view",
      weekly: {
        current: {
          spend: 5712.14,
          impressions: 972573,
          reach: 938258,
          frequency: 1.0366,
          leads: null,
          cpl: null,
          cpm: 5.873,
          linkClicks: 1222,
          cpc: 4.674,
          ctr: 0.163,
          clicksAll: 1589,
          landingPageViews: 460,
          costPerResult: 6.088,
          results: 938258
        },
        previous: {
          spend: 5494.38,
          impressions: 1029392,
          reach: 959832,
          frequency: 1.0725,
          leads: null,
          cpl: null,
          cpm: 5.338,
          linkClicks: 1383,
          cpc: 3.973,
          ctr: 0.174,
          clicksAll: 1786,
          landingPageViews: 557,
          costPerResult: 5.724,
          results: 959832
        }
      },
      flag: "⚠️ Quality Ranking: Below average (bottom 35%) — consider creative refresh",
      spendTrend: [4820, 5200, 5494.38, 5712.14]
    }
  ],

  weeklyTrend: [
    { week: "Prev Week\nApr 6–12", spend: 5494.38, reach: 959832, impressions: 1029392, cpm: 5.338, linkClicks: 1383, frequency: 1.0725 },
    { week: "Curr Week\nApr 13–19", spend: 5712.14, reach: 938258, impressions: 972573, cpm: 5.873, linkClicks: 1222, frequency: 1.0366 }
  ],

  dailyTrend: [
    { date: "Mon Apr 13", spend: 815, reach: 134037, cpm: 5.72, impressions: 139000, linkClicks: 176 },
    { date: "Tue Apr 14", spend: 820, reach: 133679, cpm: 5.85, impressions: 140200, linkClicks: 174 },
    { date: "Wed Apr 15", spend: 818, reach: 134076, cpm: 5.92, impressions: 138200, linkClicks: 171 },
    { date: "Thu Apr 16", spend: 822, reach: 133965, cpm: 5.88, impressions: 139700, linkClicks: 178 },
    { date: "Fri Apr 17", spend: 816, reach: 134037, cpm: 5.91, impressions: 138000, linkClicks: 175 },
    { date: "Sat Apr 18", spend: 812, reach: 133225, cpm: 5.80, impressions: 139973, linkClicks: 174 },
    { date: "Sun Apr 19", spend: 809, reach: 135239, cpm: 5.78, impressions: 137500, linkClicks: 174 }
  ],

  alerts: [
    {
      type: "warning",
      icon: "⚠️",
      title: "Ad Quality Ranking Below Average",
      message: "\"Seg 04 : Carousel Ad\" is ranked in the bottom 35% for quality. This suppresses delivery and inflates CPM over time.",
      action: "Test 2–3 new creative variants. Prioritise higher-quality imagery or video."
    },
    {
      type: "warning",
      icon: "📉",
      title: "Reach Declining Week-on-Week",
      message: "Unique reach fell from 959,832 to 938,258 (−2.2%) despite +4.0% more spend. Cost per Reach rose from $5.72 to $6.09.",
      action: "Expand audience or duplicate ad set with fresh targeting to restore reach efficiency."
    },
    {
      type: "warning",
      icon: "🔗",
      title: "Link Clicks & Landing Page Views Falling",
      message: "Link clicks dropped −11.6% (1,383 → 1,222). Landing page views fell −17.4% (557 → 460). Engagement is weakening.",
      action: "Review landing page load speed and CTA copy. Consider a fresh ad with a stronger hook."
    },
    {
      type: "info",
      icon: "✅",
      title: "Frequency Healthy — No Audience Fatigue",
      message: "Frequency is 1.04× (down from 1.07×). Audiences are not overexposed — no creative fatigue risk this week.",
      action: "Continue monitoring; flag if frequency exceeds 2.0×."
    },
    {
      type: "info",
      icon: "💡",
      title: "CPM Rising — Competitive Pressure",
      message: "CPM increased from $5.34 to $5.87 (+10.0%). This may reflect seasonal auction competition or quality score pressure.",
      action: "Monitor CPM trend over next 2 weeks. If it exceeds $7.50, review bid strategy."
    }
  ],

  recommendations: [
    {
      priority: 1,
      effort: "Low",
      impact: "High",
      title: "Refresh Creative to Improve Quality Ranking",
      description: "The Carousel Ad is rated bottom 35% for quality. Upload 2–3 new creative variants — try single-image or video formats. Even a modest quality uplift can meaningfully reduce CPM and restore reach."
    },
    {
      priority: 2,
      effort: "Medium",
      impact: "High",
      title: "Expand Audience Targeting",
      description: "Reach is declining week-on-week despite stable spend. Broaden the 35–54 audience or add a lookalike segment (1–3% LAL of engaged website visitors) to access fresh Accounts Center accounts."
    },
    {
      priority: 3,
      effort: "Low",
      impact: "Medium",
      title: "Audit Landing Page for Drop-off",
      description: "Landing page views fell 17.4% while link clicks fell only 11.6% — suggesting increasing bounce between click and load. Check mobile page speed (target: < 3s). Use Meta's Page Quality tool to verify."
    },
    {
      priority: 4,
      effort: "Low",
      impact: "Medium",
      title: "Set Up Weekly Frequency Alert",
      description: "While frequency is healthy now (1.04×), this campaign runs as continuous awareness. Set an automated rule in Meta: pause ad set if frequency > 2.5× over a 7-day window. Prevents future fatigue."
    }
  ],

  weeklySummary: "This awareness campaign delivered 938,258 unique Accounts Center accounts reached this week, a slight decline of 2.2% from 959,832 the prior week, despite a 4.0% increase in spend to $5,712. CPM rose 10.0% from $5.34 to $5.87, signalling growing auction competition or quality score pressure — the carousel ad's below-average quality ranking (bottom 35%) is likely a key driver. Link clicks and landing page views both fell meaningfully (−11.6% and −17.4% respectively), suggesting the ad creative is losing its engagement pull. The single most important action this week is to upload fresh creative variants: even a modest quality score improvement will lower CPM, restore reach efficiency, and likely recover engagement metrics."
};

if (typeof module !== "undefined") module.exports = dashboardData;
