import { NextResponse } from 'next/server';

const REDDIT_OAUTH_URL = 'https://www.reddit.com/api/v1/access_token';
const REDDIT_OAUTH_API = 'https://oauth.reddit.com';

const noindexHeaders = {
  'X-Robots-Tag': 'noindex, nofollow',
};

// In-memory token cache (per serverless instance). Reddit tokens last 1 hour.
let cachedToken: { access_token: string; expires_at: number } | null = null;

async function getRedditAccessToken(): Promise<string | null> {
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return null;
  }

  const now = Date.now();
  if (cachedToken && cachedToken.expires_at > now + 60_000) {
    return cachedToken.access_token;
  }

  try {
    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const res = await fetch(REDDIT_OAUTH_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'DailyClose/1.0 (https://dailyclose.com; market data)',
      },
      body: 'grant_type=client_credentials',
    });

    if (!res.ok) {
      const text = await res.text();
      console.warn('Reddit token error:', res.status, text?.slice(0, 200));
      return null;
    }

    const data = await res.json();
    const expiresIn = (data.expires_in ?? 3600) * 1000;
    cachedToken = {
      access_token: data.access_token,
      expires_at: now + expiresIn,
    };
    return cachedToken.access_token;
  } catch (e) {
    console.warn('Reddit token fetch failed:', e);
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const subreddit = searchParams.get('subreddit') || 'wallstreetbets';
  const limit = searchParams.get('limit') || '10';

  const emptyResponse = () =>
    NextResponse.json({
      data: {
        children: [],
      },
    }, { headers: noindexHeaders });

  try {
    const token = await getRedditAccessToken();

    if (token) {
      // Use OAuth API (works from production / Vercel)
      const url = `${REDDIT_OAUTH_API}/r/${subreddit}/top.json?limit=${limit}&raw_json=1`;
      const response = await fetch(url, {
        next: { revalidate: 300 },
        headers: {
          Authorization: `Bearer ${token}`,
          'User-Agent': 'DailyClose/1.0 (https://dailyclose.com; market data)',
          Accept: 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        return NextResponse.json(data, { headers: noindexHeaders });
      }
      if (response.status === 403 || response.status === 429) {
        console.warn(`Reddit OAuth API blocked (${response.status}) - returning empty`);
        return emptyResponse();
      }
    }

    // Fallback: anonymous request (often blocked in production, works locally)
    const url = `https://www.reddit.com/r/${subreddit}/top.json?limit=${limit}&raw_json=1`;
    const response = await fetch(url, {
      next: { revalidate: 300 },
      headers: {
        'User-Agent': 'DailyClose/1.0 (https://dailyclose.com; market data)',
        Accept: 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        console.warn(`Reddit anonymous blocked (${response.status}) - set REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET for production`);
        return emptyResponse();
      }
      return emptyResponse();
    }

    const data = await response.json();
    return NextResponse.json(data, { headers: noindexHeaders });
  } catch (error) {
    console.error('Error fetching Reddit:', error);
    return emptyResponse();
  }
}
