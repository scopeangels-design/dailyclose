import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const subreddit = searchParams.get('subreddit') || 'wallstreetbets';
  const limit = searchParams.get('limit') || '10';

  try {
    const url = `https://www.reddit.com/r/${subreddit}/top.json?limit=${limit}&raw_json=1`;
    
    const response = await fetch(url, {
      next: { revalidate: 300 }, // Cache for 5 minutes
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      // If Reddit blocks us, return empty data structure instead of error
      if (response.status === 403 || response.status === 429) {
        console.warn(`⚠️ Reddit API blocked (${response.status}) - returning empty data`);
        return NextResponse.json({
          data: {
            children: []
          }
        });
      }
      
      console.error(`❌ Reddit API Error: Status ${response.status}`);
      return NextResponse.json(
        { 
          data: {
            children: []
          },
          error: 'Failed to fetch Reddit data' 
        },
        { status: 200 } // Return 200 with empty data instead of error status
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Error fetching Reddit:', error);
    // Return empty data structure instead of error
    return NextResponse.json({
      data: {
        children: []
      }
    });
  }
}

