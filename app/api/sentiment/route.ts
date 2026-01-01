import { NextResponse } from 'next/server';

export async function GET() {
  const FMP_API_KEY = process.env.FMP_API_KEY;
  
  if (!FMP_API_KEY) {
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  // The STABLE Quote endpoint (Required for new accounts)
  const url = `https://financialmodelingprep.com/stable/quote?symbol=NVDA,TSLA,GME,AMD,COIN,BTCUSD,ETHUSD,MSTR&apikey=${FMP_API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 60 },
    });
    
    if (!res.ok) {
      throw new Error(`FMP Error: ${res.status}`);
    }
    
    const data = await res.json();

    // Handle if data is not an array
    if (!Array.isArray(data)) {
      console.warn('⚠️ Sentiment API returned non-array data:', typeof data);
      return NextResponse.json([]);
    }

    // Transform into 'Sentiment' style objects
    const sentimentItems = data
      .filter((item: any) => item && item.symbol && item.changesPercentage !== undefined)
      .map((item: any) => ({
        symbol: item.symbol,
        sentiment: item.changesPercentage >= 0 ? 1 : -1,
        score: Math.abs(item.changesPercentage || 0),
        label: item.changesPercentage >= 0 ? 'Bullish' : 'Bearish',
        changesPercentage: item.changesPercentage || 0,
      }));
    
    // Sort by biggest moves
    sentimentItems.sort((a: any, b: any) => b.score - a.score);

    console.log(`✅ Sentiment API: Returning ${sentimentItems.length} items`);
    return NextResponse.json(sentimentItems);
  } catch (error) {
    console.error('Sentiment Fetch Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pulse' },
      { status: 500 }
    );
  }
}
