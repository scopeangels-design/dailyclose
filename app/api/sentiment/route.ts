import { NextResponse } from 'next/server';

export async function GET() {
  const FMP_API_KEY = process.env.FMP_API_KEY;
  
  if (!FMP_API_KEY) {
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  // Try multiple FMP sentiment endpoints
  // The sentiment endpoint may not be available on all plans
  const endpoints = [
    `https://financialmodelingprep.com/api/v4/social-sentiment/trending?apikey=${FMP_API_KEY}`,
    `https://financialmodelingprep.com/stable/social-sentiment?apikey=${FMP_API_KEY}`,
  ];
  
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        next: { revalidate: 3600 }, // Cache 1 hour
      });
      
      if (res.ok) {
        const data = await res.json();
        // Handle different response structures
        if (Array.isArray(data)) {
          return NextResponse.json(data);
        }
        if (data && Array.isArray(data.data)) {
          return NextResponse.json(data.data);
        }
        if (data && data.symbols && Array.isArray(data.symbols)) {
          return NextResponse.json(data.symbols);
        }
      } else if (res.status !== 404) {
        // If it's not 404, log the error but continue to next endpoint
        const errorText = await res.text().catch(() => '');
        console.warn(`FMP Sentiment endpoint ${url} returned ${res.status}:`, errorText.substring(0, 100));
      }
    } catch (error) {
      // Continue to next endpoint
      continue;
    }
  }
  
  // If all endpoints fail, return empty array with a message
  console.warn('⚠️ FMP Sentiment API not available - may require premium subscription');
  return NextResponse.json([]);
}
