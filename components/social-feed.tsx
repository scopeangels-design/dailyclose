'use client';

import { useEffect, useState } from 'react';

type NewsApiItem = {
  title?: string;
  url?: string;
  publishedDate?: string;
  site?: string;
};

type MarketPulseItem = {
  id: string;
  title: string;
  url: string;
  label: string;
  publishedDate?: string;
};

function formatPublishedDate(value?: string) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function toMarketPulseItem(item: NewsApiItem, index: number): MarketPulseItem | null {
  if (!item.title || !item.url) return null;

  return {
    id: `${item.url}-${index}`,
    title: item.title,
    url: item.url,
    label: item.site || 'Market News',
    publishedDate: item.publishedDate,
  };
}

export function SocialFeed() {
  const [items, setItems] = useState<MarketPulseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/news')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`News request failed: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;

        if (!Array.isArray(data)) {
          setItems([]);
          return;
        }

        setItems(
          data
            .map((item, index) => toMarketPulseItem(item, index))
            .filter((item): item is MarketPulseItem => item !== null)
            .slice(0, 15)
        );
      })
      .catch((err) => {
        console.error('Market pulse news fetch error:', err);
        if (!cancelled) {
          setError(true);
          setItems([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      className="bg-neutral-900 border border-neutral-800 rounded-xl p-6"
      aria-labelledby="market-pulse-heading"
      data-track-section="news"
    >
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-400 mb-2">
          News feed
        </p>
        <h2 id="market-pulse-heading" className="text-xl font-bold text-white mb-2">
          Market Pulse
        </h2>
        <p className="text-sm text-neutral-400">
          Latest market headlines from the DailyClose news feed.
        </p>
      </div>

      <div className="scrollbar-thin scrollbar-thumb-gray-700 max-h-[400px] space-y-2 overflow-y-auto pr-2">
        {loading && <div className="py-4 text-center text-xs text-neutral-500">Loading market news...</div>}

        {!loading && error && (
          <div className="py-10 text-center text-xs text-neutral-500">
            Market news is temporarily unavailable.
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="py-10 text-center text-xs text-neutral-500">
            No market news available.
          </div>
        )}

        {!loading && !error && items.map((item) => {
          const published = formatPublishedDate(item.publishedDate);

          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              data-track="news_click"
              data-track-item={item.label}
              className="group block rounded-lg border border-transparent bg-white/5 p-3 transition hover:border-white/10 hover:bg-white/10"
            >
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-bold text-blue-400">
                  {item.label}
                </span>
                {published && (
                  <span className="text-[10px] text-neutral-500">
                    {published}
                  </span>
                )}
              </div>
              <h3 className="leading-snug text-sm font-medium text-neutral-200 group-hover:text-white">
                {item.title}
              </h3>
            </a>
          );
        })}
      </div>
    </section>
  );
}
