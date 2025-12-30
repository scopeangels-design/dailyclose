import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const isStaging = process.env.NEXT_PUBLIC_SITE_ENV === 'staging';
  
  if (isStaging) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    };
  }
  
  // Production: allow all
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://dailyclose.com/sitemap.xml',
  };
}








