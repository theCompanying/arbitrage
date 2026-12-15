/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma, CampaignType, CampaignStatus } from '@arbitrage/database';

export interface PpcCampaignConfig {
  name: string;
  campaignType: CampaignType;
  targetingType?: 'AUTO' | 'MANUAL';
  dailyBudget: number;
  bidStrategy?: 'DYNAMIC_DOWN' | 'DYNAMIC_UP' | 'FIXED';
  defaultBid?: number;
  startDate?: Date;
  endDate?: Date;
}

export interface KeywordConfig {
  keywordText: string;
  matchType: 'EXACT' | 'PHRASE' | 'BROAD';
  bid: number;
}

export interface BidRecommendation {
  keywordId: string;
  currentBid: number;
  recommendedBid: number;
  changePercent: number;
  reason: string;
}

export interface CampaignPerformance {
  campaignId: string;
  date: Date;
  impressions: number;
  clicks: number;
  spend: number;
  sales: number;
  acos: number | null;
  roas: number | null;
  ctr: number | null;
  cvr: number | null;
}

export class PpcOptimizerService {
  static calculateMetrics(data: {
    impressions: number;
    clicks: number;
    spend: number;
    sales: number;
  }): { acos: number | null; roas: number | null; ctr: number | null; cvr: number | null } {
    const { impressions, clicks, spend, sales } = data;

    const acos = sales > 0 ? (spend / sales) * 100 : null;
    const roas = spend > 0 ? sales / spend : null;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : null;
    const cvr = clicks > 0 ? (clicks / clicks) * 100 : null;

    return { acos, roas, ctr, cvr };
  }

  static async createCampaign(config: PpcCampaignConfig): Promise<any> {
    return prisma.ppcCampaign.create({
      data: {
        name: config.name,
        campaignType: config.campaignType,
        targetingType: config.targetingType,
        dailyBudget: config.dailyBudget,
        bidStrategy: config.bidStrategy,
        defaultBid: config.defaultBid,
        startDate: config.startDate,
        endDate: config.endDate,
        status: CampaignStatus.PAUSED,
      },
    });
  }

  static async updateCampaign(campaignId: string, updates: Partial<PpcCampaignConfig>): Promise<any> {
    return prisma.ppcCampaign.update({
      where: { id: campaignId },
      data: updates,
    });
  }

  static async addKeyword(campaignId: string, config: KeywordConfig): Promise<any> {
    return prisma.ppcKeyword.create({
      data: {
        campaignId,
        keywordText: config.keywordText,
        matchType: config.matchType,
        bid: config.bid,
        status: CampaignStatus.PAUSED,
      },
    });
  }

  static async bulkAddKeywords(campaignId: string, keywords: KeywordConfig[]): Promise<any[]> {
    return prisma.$transaction(
      keywords.map((kw) =>
        prisma.ppcKeyword.create({
          data: {
            campaignId,
            keywordText: kw.keywordText,
            matchType: kw.matchType,
            bid: kw.bid,
            status: CampaignStatus.PAUSED,
          },
        }),
      ),
    );
  }

  static async getCampaignWithKeywords(campaignId: string): Promise<any> {
    return prisma.ppcCampaign.findUnique({
      where: { id: campaignId },
      include: {
        keywords: {
          orderBy: { createdAt: 'desc' },
        },
        performanceLogs: {
          orderBy: { date: 'desc' },
          take: 30,
        },
      },
    });
  }

  static async getAllCampaigns(includeKeywords = false): Promise<any[]> {
    return prisma.ppcCampaign.findMany({
      include: {
        keywords: includeKeywords,
        _count: {
          select: { keywords: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async logPerformance(campaignId: string, metrics: {
    date: Date;
    impressions: number;
    clicks: number;
    spend: number;
    sales: number;
  }): Promise<any> {
    const { acos, roas, ctr, cvr } = this.calculateMetrics(metrics);

    return prisma.ppcPerformanceLog.upsert({
      where: {
        campaignId_date: {
          campaignId,
          date: metrics.date,
        },
      },
      update: {
        impressions: metrics.impressions,
        clicks: metrics.clicks,
        spend: metrics.spend,
        sales: metrics.sales,
        acos,
        roas,
        ctr,
        cvr,
      },
      create: {
        campaignId,
        date: metrics.date,
        impressions: metrics.impressions,
        clicks: metrics.clicks,
        spend: metrics.spend,
        sales: metrics.sales,
        acos,
        roas,
        ctr,
        cvr,
      },
    });
  }

  static async updateKeywordPerformance(keywordId: string, metrics: {
    impressions: number;
    clicks: number;
    spend: number;
    sales: number;
  }): Promise<any> {
    const { acos, roas, ctr, cvr } = this.calculateMetrics(metrics);

    return prisma.ppcKeyword.update({
      where: { id: keywordId },
      data: {
        impressions: metrics.impressions,
        clicks: metrics.clicks,
        spend: metrics.spend,
        sales: metrics.sales,
        acos,
        roas,
        ctr,
        cvr,
      },
    });
  }

  static async getBidRecommendations(campaignId: string, targetAcos = 25): Promise<BidRecommendation[]> {
    const campaign = await prisma.ppcCampaign.findUnique({
      where: { id: campaignId },
      include: {
        keywords: {
          where: {
            isNegative: false,
            status: CampaignStatus.ENABLED,
          },
        },
      },
    });

    if (!campaign) return [];

    const recommendations: BidRecommendation[] = [];

    for (const keyword of campaign.keywords) {
      const spend = Number(keyword.spend);
      if (spend === 0) continue;

      const currentAcos = keyword.acos ? Number(keyword.acos) : 100;
      const bid = Number(keyword.bid);
      let recommendedBid = bid;
      let reason = '';

      if (currentAcos > targetAcos * 1.5) {
        // ACOS way too high - reduce bid by 30%
        recommendedBid = bid * 0.7;
        reason = `ACOS ${currentAcos.toFixed(1)}% exceeds target ${targetAcos}% by >50%`;
      } else if (currentAcos > targetAcos) {
        // ACOS too high - reduce bid by 15%
        recommendedBid = bid * 0.85;
        reason = `ACOS ${currentAcos.toFixed(1)}% exceeds target ${targetAcos}%`;
      } else if (currentAcos < targetAcos * 0.5 && keyword.impressions < 1000) {
        // ACOS very low, not enough impressions - increase bid by 20%
        recommendedBid = bid * 1.2;
        reason = `ACOS ${currentAcos.toFixed(1)}% well below target, increase visibility`;
      } else if (keyword.ctr && Number(keyword.ctr) < 0.3) {
        // Low CTR - might need bid adjustment or keyword is not relevant
        recommendedBid = bid * 0.9;
        reason = `CTR ${Number(keyword.ctr).toFixed(2)}% below threshold`;
      }

      if (reason) {
        recommendations.push({
          keywordId: keyword.id,
          currentBid: bid,
          recommendedBid: Number(recommendedBid.toFixed(4)),
          changePercent: Number(((recommendedBid - bid) / bid * 100).toFixed(1)),
          reason,
        });
      }
    }

    return recommendations;
  }

  static async applyBidRecommendation(recommendation: BidRecommendation): Promise<any> {
    return prisma.ppcKeyword.update({
      where: { id: recommendation.keywordId },
      data: {
        bid: recommendation.recommendedBid,
        recommendation: recommendation.reason,
      },
    });
  }

  static async getKeywordSuggestions(productId: string): Promise<{ keyword: string; matchType: string; suggestedBid: number }[]> {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        discoveryResults: {
          take: 10,
          orderBy: { score: 'desc' },
        },
      },
    });

    if (!product) return [];

    const suggestions: Set<string> = new Set();

    // Extract keywords from product title
    const titleWords = product.title.split(' ').filter((w) => w.length > 3);
    titleWords.forEach((w) => suggestions.add(w.toLowerCase()));

    // Add category keywords
    if (product.category) {
      product.category.split(' ').forEach((w) => {
        if (w.length > 3) suggestions.add(w.toLowerCase());
      });
    }

    // Generate suggestions with different match types
    const results: { keyword: string; matchType: string; suggestedBid: number }[] = [];
    const keywords = Array.from(suggestions).slice(0, 20);

    for (const keyword of keywords) {
      results.push({ keyword, matchType: 'EXACT', suggestedBid: 0.75 });
      results.push({ keyword, matchType: 'PHRASE', suggestedBid: 0.50 });
      results.push({ keyword, matchType: 'BROAD', suggestedBid: 0.35 });
    }

    return results;
  }

  static async deleteCampaign(campaignId: string): Promise<void> {
    await prisma.ppcCampaign.delete({
      where: { id: campaignId },
    });
  }

  static async deleteKeyword(keywordId: string): Promise<void> {
    await prisma.ppcKeyword.delete({
      where: { id: keywordId },
    });
  }

  static async toggleCampaignStatus(campaignId: string): Promise<any> {
    const campaign = await prisma.ppcCampaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) throw new Error('Campaign not found');

    const newStatus = campaign.status === CampaignStatus.ENABLED
      ? CampaignStatus.PAUSED
      : CampaignStatus.ENABLED;

    return prisma.ppcCampaign.update({
      where: { id: campaignId },
      data: { status: newStatus },
    });
  }

  static async toggleKeywordStatus(keywordId: string): Promise<any> {
    const keyword = await prisma.ppcKeyword.findUnique({
      where: { id: keywordId },
    });

    if (!keyword) throw new Error('Keyword not found');

    const newStatus = keyword.status === CampaignStatus.ENABLED
      ? CampaignStatus.PAUSED
      : CampaignStatus.ENABLED;

    return prisma.ppcKeyword.update({
      where: { id: keywordId },
      data: { status: newStatus },
    });
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
