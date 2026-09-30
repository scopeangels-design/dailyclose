'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { NewsItem } from '@/lib/news';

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

export function SocialFeed() {
  const [items, setItems] = useState<NewsItem[]>([]);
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
        setItems(Array.isArray(data) ? data : []);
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
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-400 mb-2">
            News feed
          </p>
          <h2 id="market-pulse-heading" className="text-xl font-bold text-white mb-2">
            Market Pulse
          </h2>
          <p className="text-sm text-neutral-400">
            The top crypto and market headlines right now.
          </p>
        </div>
        <Link href="/news" className="shrink-0 text-sm font-semibold text-blue-400 hover:text-blue-300">
          All news →
        </Link>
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
            <Link
              key={item.id}
              href={`/news#${item.id}`}
              data-track="news_click"
              data-track-item={item.site}
              className="group block rounded-lg border border-transparent bg-white/5 p-3 transition hover:border-white/10 hover:bg-white/10"
            >
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-bold text-blue-400">
                  {item.site}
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
            </Link>
          );
        })}
      </div>
    </section>
  );
}
