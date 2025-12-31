import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Proxy 4chan /pol/ catalog
    const url = 'https://a.4cdn.org/pol/catalog.json';
    
    const response = await fetch(url, {
      next: { revalidate: 60 }, // Cache for 1 minute
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      console.error(`❌ 4chan API Error: Status ${response.status}`);
      return NextResponse.json(
        { error: 'Failed to fetch /pol/ catalog' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Return the catalog data
    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Error fetching /pol/ catalog:', error);
    return NextResponse.json(
      { error: 'Failed to fetch /pol/ catalog' },
      { status: 500 }
    );
  }
}

