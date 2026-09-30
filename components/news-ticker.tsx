'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { NewsItem } from '@/lib/news';

// Readable scroll speed, independent of how many or how long the headlines are.
const PIXELS_PER_SECOND = 70;

export function NewsTicker() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/news')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNews(data);
        }
      })
      .catch((err) => console.error('Error fetching news:', err));
  }, []);

  // The strip holds the headlines twice and slides by half its width, so the loop is seamless.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    strip.style.animationDuration = `${strip.scrollWidth / 2 / PIXELS_PER_SECOND}s`;
  }, [news]);

  if (!news.length) return null;

  const renderItems = (keyPrefix: string) =>
    news.map((item) => (
      <Link
        key={`${keyPrefix}${item.id}`}
        href={`/news#${item.id}`}
        data-track="news_click"
        data-track-item={item.site}
        className="inline-flex items-center gap-3 px-6 text-sm text-neutral-300 hover:text-white transition-colors"
      >
        <span className="text-xs text-neutral-500 font-mono">{item.site}</span>
        <span className="truncate max-w-md">{item.title}</span>
      </Link>
    ));

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-sm border-t border-neutral-800 overflow-hidden"
      data-track-section="news-ticker"
    >
      <div className="flex items-center h-12">
        <Link
          href="/news"
          className="flex-shrink-0 px-4 bg-neutral-900 border-r border-neutral-800 self-stretch flex items-center"
        >
          <span className="text-xs font-semibold text-white uppercase tracking-wider">Market News</span>
        </Link>
        <div className="flex-1 overflow-hidden">
          <div
            ref={stripRef}
            className="flex w-max animate-scroll whitespace-nowrap hover:[animation-play-state:paused] active:[animation-play-state:paused]"
          >
            {renderItems('')}
            {renderItems('duplicate-')}
          </div>
        </div>
      </div>
    </div>
  );
}
