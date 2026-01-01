import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const subreddit = searchParams.get('subreddit') || 'wallstreetbets';
  const limit = searchParams.get('limit') || '10';

  try {
    const url = `https://www.reddit.com/r/${subreddit}/top.json?limit=${limit}`;
    
    const response = await fetch(url, {
      next: { revalidate: 300 }, // Cache for 5 minutes
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DailyClose/1.0)',
      },
    });

    if (!response.ok) {
      console.error(`❌ Reddit API Error: Status ${response.status}`);
      return NextResponse.json(
        { error: 'Failed to fetch Reddit data' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Error fetching Reddit:', error);
    return NextResponse.json(
      { error: 'Failed to fetch Reddit data' },
      { status: 500 }
    );
  }
}

