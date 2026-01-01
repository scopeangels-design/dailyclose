'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

type Post = {
  id: string;
  title: string;
  url: string;
  score: number;
  label: string;
  color: string;
};

export function SocialFeed() {
  const [activeTab, setActiveTab] = useState<'reddit' | 'sentiment' | 'biz'>('reddit');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setPosts([]); // Clear old posts on switch

    if (activeTab === 'reddit') {
      // Parallel Fetch: WSB + CryptoCurrency (via proxy to avoid CORS)
      Promise.all([
        fetch('/api/reddit?subreddit=wallstreetbets&limit=10').then(r => r.json()),
        fetch('/api/reddit?subreddit=CryptoCurrency&limit=10').then(r => r.json())
      ]).then(([wsb, crypto]) => {
        const wsbItems = wsb.data?.children?.map((c: any) => ({ ...c.data, source: 'r/WSB' })) || [];
        const cryptoItems = crypto.data?.children?.map((c: any) => ({ ...c.data, source: 'r/CC' })) || [];
        
        // Combine and Sort by Score
        const combined = [...wsbItems, ...cryptoItems].sort((a, b) => b.score - a.score).slice(0, 15);
        
        setPosts(combined.map(p => ({
          id: p.id,
          title: p.title,
          url: p.url?.startsWith('http') ? p.url : `https://reddit.com${p.permalink || ''}`,
          score: p.score || 0,
          label: p.source,
          color: p.source === 'r/WSB' ? 'text-orange-400' : 'text-blue-400'
        })));
        setLoading(false);
      }).catch(err => {
        console.error('Error fetching Reddit:', err);
        setLoading(false);
      });
    } else if (activeTab === 'sentiment') {
      // Fetch Market Movers (Market Pulse)
      fetch('/api/sentiment')
        .then(res => res.json())
        .then(data => {
          // Handle new sentiment format (from quote data)
          const items = Array.isArray(data) ? data.slice(0, 15) : [];
          setPosts(items.map((item: any) => {
            // Map symbol to slug format
            let slug = '';
            if (item.symbol === 'BTCUSD') slug = 'bitcoin-daily-close';
            else if (item.symbol === 'ETHUSD') slug = 'ethereum-daily-close';
            else slug = `${item.symbol.toLowerCase()}-daily-close`;
            
            return {
              id: item.symbol || String(Math.random()),
              title: `$${item.symbol} - ${item.changesPercentage >= 0 ? '+' : ''}${item.changesPercentage?.toFixed(2) || '0.00'}%`,
              url: `/${slug}`,
              score: item.score || Math.abs(item.changesPercentage || 0),
              label: item.label || (item.sentiment >= 0 ? 'Bullish' : 'Bearish'),
              color: item.sentiment >= 0 ? 'text-green-400' : 'text-red-400'
            };
          }));
          setLoading(false);
        })
        .catch(err => {
          console.error('Error fetching sentiment:', err);
          setLoading(false);
        });
    } else {
      // Fetch /biz/
      fetch('/api/biz')
        .then(res => res.json())
        .then(data => {
          let threads: any[] = [];
          if (Array.isArray(data)) {
            data.forEach((page: any) => {
              if (page.threads && Array.isArray(page.threads)) {
                threads.push(...page.threads);
              }
            });
          }
          threads.sort((a, b) => (b.replies || 0) - (a.replies || 0));
          
          setPosts(threads.slice(0, 15).map(t => {
            let title = 'No title';
            if (t.sub) {
              title = t.sub;
            } else if (t.com) {
              title = t.com.replace(/<[^>]*>?/gm, '').substring(0, 60) + '...';
            }
            return {
              id: String(t.no),
              title: title,
              url: `https://boards.4chan.org/biz/thread/${t.no}`,
              score: t.replies || 0,
              label: '/biz/',
              color: 'text-green-600'
            };
          }));
          setLoading(false);
        })
        .catch(err => {
          console.error('Error fetching /biz/:', err);
          setLoading(false);
        });
    }
  }, [activeTab]);

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-white mb-2">Market Pulse</h2>
        {activeTab === 'biz' && (
          <p className="text-xs text-yellow-400 font-semibold">⚠️ Warning: Unfiltered</p>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'reddit' | 'sentiment' | 'biz')}>
        <TabsList className="mb-4">
          <TabsTrigger value="reddit">Reddit</TabsTrigger>
          <TabsTrigger value="sentiment">Sentiment</TabsTrigger>
          <TabsTrigger value="biz">/biz/</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-700">
            {loading ? (
              <div className="text-center text-xs text-neutral-500 py-4">Loading feeds...</div>
            ) : posts.length === 0 ? (
              <div className="text-center text-xs text-neutral-500 py-4">No posts available</div>
            ) : (
              posts.map((post, i) => (
                <a
                  key={`${post.id}-${i}`}
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block rounded-lg bg-white/5 p-3 hover:bg-white/10 transition border border-transparent hover:border-white/10"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/30 ${post.color}`}>
                      {post.label}
                    </span>
                    <span className="text-[10px] text-neutral-500 flex items-center gap-1">
                      {activeTab === 'sentiment' ? 'Vol:' : '🔥'} {post.score}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-neutral-200 group-hover:text-white leading-snug">
                    {post.title}
                  </h3>
                </a>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

