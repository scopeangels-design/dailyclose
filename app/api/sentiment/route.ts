import { NextResponse } from 'next/server';

export async function GET() {
  const FMP_API_KEY = process.env.FMP_API_KEY;
  
  if (!FMP_API_KEY) {
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  // Fetching Top Retail Stocks (Included in Starter Plan)
  const url = `https://financialmodelingprep.com/api/v3/quote/NVDA,TSLA,GME,AMD,COIN,BTCUSD,ETHUSD,MSTR?apikey=${FMP_API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 60 },
    });
    
    if (!res.ok) {
      throw new Error(`FMP Error: ${res.status}`);
    }
    
    const data = await res.json();

    // Transform into 'Sentiment' style objects
    const sentimentItems = data.map((item: any) => ({
      symbol: item.symbol,
      sentiment: item.changesPercentage >= 0 ? 1 : -1,
      score: Math.abs(item.changesPercentage),
      label: item.changesPercentage >= 0 ? 'Bullish' : 'Bearish',
      changesPercentage: item.changesPercentage,
    }));
    
    // Sort by biggest moves (Heat)
    sentimentItems.sort((a: any, b: any) => b.score - a.score);

    return NextResponse.json(sentimentItems);
  } catch (error) {
    console.error('❌ Error fetching sentiment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pulse' },
      { status: 500 }
    );
  }
}
