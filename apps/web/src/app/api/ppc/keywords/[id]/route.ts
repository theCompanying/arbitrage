import { NextRequest, NextResponse } from 'next/server';
import { PpcOptimizerService } from '@/lib/ppc-optimizer';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { bid, status } = body;

    const updates: any = {}; // eslint-disable-line @typescript-eslint/no-explicit-any
    if (bid !== undefined) updates.bid = parseFloat(bid);
    if (status !== undefined) updates.status = status;

    const keyword = await PpcOptimizerService.updateKeywordPerformance(id, {
      impressions: body.impressions || 0,
      clicks: body.clicks || 0,
      spend: body.spend ? parseFloat(body.spend) : 0,
      sales: body.sales ? parseFloat(body.sales) : 0,
    });

    return NextResponse.json({ keyword });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update keyword' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await PpcOptimizerService.deleteKeyword(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete keyword' },
      { status: 500 }
    );
  }
}
