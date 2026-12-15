import { NextRequest, NextResponse } from 'next/server';
import { PpcOptimizerService } from '@/lib/ppc-optimizer';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const campaign = await PpcOptimizerService.toggleCampaignStatus(id);
    return NextResponse.json({ campaign });
  } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
    if (error.message === 'Campaign not found') {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'Failed to toggle campaign status' },
      { status: 500 }
    );
  }
}
