import { NextRequest, NextResponse } from 'next/server';
import { PpcOptimizerService } from '@/lib/ppc-optimizer';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get('campaignId');
    const targetAcos = parseFloat(searchParams.get('targetAcos') || '25');

    if (!campaignId) {
      return NextResponse.json(
        { error: 'campaignId parameter is required' },
        { status: 400 }
      );
    }

    const recommendations = await PpcOptimizerService.getBidRecommendations(
      campaignId,
      targetAcos,
    );

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error('Failed to get recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to get recommendations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keywordId, currentBid, recommendedBid, changePercent, reason } = body;

    if (!keywordId || recommendedBid === undefined) {
      return NextResponse.json(
        { error: 'keywordId and recommendedBid are required' },
        { status: 400 }
      );
    }

    const updated = await PpcOptimizerService.applyBidRecommendation({
      keywordId,
      currentBid,
      recommendedBid,
      changePercent,
      reason,
    });

    return NextResponse.json({ keyword: updated });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to apply recommendation' },
      { status: 500 }
    );
  }
}
