import { MetadataRoute } from 'next';
import { ASSET_MAP } from '@/lib/asset-map';

// Regenerated daily (also refreshed by the daily cron in vercel.json).
export const revalidate = 86400;

const DAY_MS = 86_400_000;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://dailyclose.com';
  const now = new Date();
  // Real content change points: price pages change with each UTC daily close, the weekly page with each
  // Monday 00:00 UTC weekly close, the monthly page on the 1st. Static pages get no lastmod.
  const lastDailyClose = new Date(Math.floor(now.getTime() / DAY_MS) * DAY_MS);
  const lastWeeklyClose = new Date(lastDailyClose.getTime() - ((now.getUTCDay() + 6) % 7) * DAY_MS);
  const lastMonthlyClose = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  // /news is left out on purpose: it is noindex (aggregated headlines).
  const routes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: lastDailyClose, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/weekly-close`, lastModified: lastWeeklyClose, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/monthly-close`, lastModified: lastMonthlyClose, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/methodology`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/contact`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${baseUrl}/disclaimer`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/privacy`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/terms`, changeFrequency: 'yearly', priority: 0.4 },
  ];

  for (const asset of Object.values(ASSET_MAP)) {
    routes.push({
      url: `${baseUrl}/${asset.slug}`,
      lastModified: lastDailyClose,
      changeFrequency: 'daily',
      priority: 0.9,
    });
  }

  return routes;
}
