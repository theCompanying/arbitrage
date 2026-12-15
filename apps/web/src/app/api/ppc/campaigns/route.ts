import { NextRequest, NextResponse } from 'next/server';
import { PpcOptimizerService } from '@/lib/ppc-optimizer';
import { CampaignType } from '@arbitrage/database';

export async function GET() {
  try {
    const campaigns = await PpcOptimizerService.getAllCampaigns(true);
    return NextResponse.json({ campaigns });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch campaigns' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      campaignType,
      targetingType,
      dailyBudget,
      bidStrategy,
      defaultBid,
      startDate,
      endDate,
      keywords,
    } = body;

    if (!name || !campaignType || !dailyBudget) {
      return NextResponse.json(
        { error: 'Missing required fields: name, campaignType, dailyBudget' },
        { status: 400 }
      );
    }

    const campaign = await PpcOptimizerService.createCampaign({
      name,
      campaignType: campaignType as CampaignType,
      targetingType: targetingType as 'AUTO' | 'MANUAL',
      dailyBudget: parseFloat(dailyBudget),
      bidStrategy: bidStrategy as 'DYNAMIC_DOWN' | 'DYNAMIC_UP' | 'FIXED',
      defaultBid: defaultBid ? parseFloat(defaultBid) : undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });

    if (keywords && Array.isArray(keywords) && keywords.length > 0) {
      await PpcOptimizerService.bulkAddKeywords(
        campaign.id,
        keywords.map((kw: any) => ({ // eslint-disable-line @typescript-eslint/no-explicit-any
          keywordText: kw.keywordText,
          matchType: kw.matchType,
          bid: parseFloat(kw.bid),
        })),
      );
    }

    return NextResponse.json({ campaign }, { status: 201 });
  } catch (error) {
    console.error('Failed to create campaign:', error);
    return NextResponse.json(
      { error: 'Failed to create campaign' },
      { status: 500 }
    );
  }
}
