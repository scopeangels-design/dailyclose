'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export function SocialFeed() {
  const [activeTab, setActiveTab] = useState<'reddit' | 'sentiment' | 'biz'>('reddit');
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setPosts([]); // Clear posts on switch

    // --- TAB 1: REDDIT (Stocks & Crypto) ---
    if (activeTab === 'reddit') {
      Promise.all([
        fetch('/api/reddit?subreddit=wallstreetbets&limit=10').then(r => r.json()),
        fetch('/api/reddit?subreddit=CryptoCurrency&limit=10').then(r => r.json())
      ]).then(([wsb, crypto]) => {
        const wsbItems = wsb.data?.children?.map((c: any) => ({ ...c.data, source: 'r/WSB' })) || [];
        const cryptoItems = crypto.data?.children?.map((c: any) => ({ ...c.data, source: 'r/CC' })) || [];
        
        // Combine & Sort by Score
        const combined = [...wsbItems, ...cryptoItems].sort((a, b) => b.score - a.score).slice(0, 15);
        
        setPosts(combined.map((p: any) => ({
          id: p.id || String(Math.random()),
          title: p.title || 'No title',
          url: p.url?.startsWith('http') ? p.url : `https://reddit.com${p.permalink || ''}`,
          score: p.score || 0,
          label: p.source || 'r/Unknown',
          color: p.source === 'r/WSB' ? 'text-orange-400' : 'text-blue-400'
        })));
        setLoading(false);
      }).catch(err => {
        console.error('Reddit fetch error:', err);
        setLoading(false);
      });
    // --- TAB 2: SENTIMENT (Market Movers) ---
    } else if (activeTab === 'sentiment') {
      fetch('/api/sentiment')
        .then(res => {
          if (!res.ok) {
            console.error('Sentiment API error:', res.status);
            return [];
          }
          return res.json();
        })
        .then(data => {
          if (Array.isArray(data) && data.length > 0) {
            const formatted = data.map((item: any) => {
              // Map symbol to slug format for internal links
              let slug = '';
              if (item.symbol === 'BTCUSD') slug = 'bitcoin-daily-close';
              else if (item.symbol === 'ETHUSD') slug = 'ethereum-daily-close';
              else slug = `${item.symbol.toLowerCase()}-daily-close`;
              
              return {
                id: item.symbol || String(Math.random()),
                // Format: $NVDA is Bullish (+5.2%)
                title: `$${item.symbol} is ${item.label} (${item.changesPercentage >= 0 ? '+' : ''}${item.changesPercentage?.toFixed(2) || item.score?.toFixed(2) || '0.00'}%)`,
                url: `/${slug}`,
                score: item.score?.toFixed(2) + '%' || '0.00%',
                label: item.label || (item.sentiment >= 0 ? 'Bullish' : 'Bearish'),
                color: item.label === 'Bullish' || item.sentiment >= 0 ? 'text-green-400' : 'text-red-400'
              };
            });
            setPosts(formatted);
          }
          setLoading(false);
        }).catch(err => {
          console.error('Sentiment fetch error:', err);
          setLoading(false);
        });
    // --- TAB 3: /BIZ/ (4chan) ---
    } else {
      fetch('/api/biz')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            let threads: any[] = [];
            data.forEach((page: any) => {
              if (page.threads && Array.isArray(page.threads)) {
                threads.push(...page.threads);
              }
            });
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
          }
          setLoading(false);
        }).catch(err => {
          console.error('Biz fetch error:', err);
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
          {/* Content List */}
          <div className='scrollbar-thin scrollbar-thumb-gray-700 max-h-[400px] space-y-2 overflow-y-auto pr-2'>
            {loading && <div className='py-4 text-center text-xs text-neutral-500'>Loading feed...</div>}
            
            {!loading && posts.length === 0 && (
              <div className='py-10 text-center text-xs text-neutral-500'>No posts available</div>
            )}
            {!loading && posts.map((post, i) => (
              <a
                key={`${post.id}-${i}`}
                href={post.url}
                target='_blank'
                rel='noreferrer'
                className='group block rounded-lg border border-transparent bg-white/5 p-3 transition hover:border-white/10 hover:bg-white/10'
              >
                <div className='mb-1 flex items-center justify-between'>
                  <span className={`rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-bold ${post.color}`}>
                    {post.label}
                  </span>
                  <span className='flex items-center gap-1 text-[10px] text-neutral-500'>
                    {activeTab === 'sentiment' ? 'Move:' : '🔥'} {post.score}
                  </span>
                </div>
                <h3 className='leading-snug text-sm font-medium text-neutral-200 group-hover:text-white'>
                  {post.title}
                </h3>
              </a>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
