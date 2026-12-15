import { NextRequest, NextResponse } from 'next/server';
import { PpcOptimizerService } from '@/lib/ppc-optimizer';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json(
        { error: 'productId parameter is required' },
        { status: 400 }
      );
    }

    const suggestions = await PpcOptimizerService.getKeywordSuggestions(productId);

    return NextResponse.json({ suggestions });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get keyword suggestions' },
      { status: 500 }
    );
  }
}
