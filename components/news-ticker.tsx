'use client';

import { useEffect, useState } from 'react';

type NewsItem = {
  title: string;
  url: string;
  site: string;
  publishedDate: string;
};

export function NewsTicker() {
  const [news, setNews] = useState<NewsItem[]>([]);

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

  if (!news.length) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-sm border-t border-neutral-800 overflow-hidden"
      data-track-section="news-ticker"
    >
      <div className="flex items-center h-12">
        <div className="flex-shrink-0 px-4 bg-neutral-900 border-r border-neutral-800">
          <span className="text-xs font-semibold text-white uppercase tracking-wider">
            Market News
          </span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="flex animate-scroll whitespace-nowrap">
            {news.map((item, index) => (
              <a
                key={index}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                data-track="news_click"
                data-track-item={item.site}
                className="inline-flex items-center gap-3 px-6 text-sm text-neutral-300 hover:text-white transition-colors"
              >
                <span className="text-xs text-neutral-500 font-mono">
                  {item.site}
                </span>
                <span className="truncate max-w-md">{item.title}</span>
              </a>
            ))}
            {/* Duplicate for seamless loop */}
            {news.map((item, index) => (
              <a
                key={`duplicate-${index}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                data-track="news_click"
                data-track-item={item.site}
                className="inline-flex items-center gap-3 px-6 text-sm text-neutral-300 hover:text-white transition-colors"
              >
                <span className="text-xs text-neutral-500 font-mono">
                  {item.site}
                </span>
                <span className="truncate max-w-md">{item.title}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

