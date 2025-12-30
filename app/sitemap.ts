import { MetadataRoute } from 'next';
import { ASSET_MAP } from '@/lib/data';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://dailyclose.com';
  const now = new Date();

  // Base pages
  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/methodology`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];

  // Add all asset pages
  Object.values(ASSET_MAP).forEach((asset) => {
    routes.push({
      url: `${baseUrl}/${asset.slug}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    });
  });

  return routes;
}

