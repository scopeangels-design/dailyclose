'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatAssetValue } from '@/lib/format';
import { ASSET_MAP } from '@/lib/asset-map';

interface ShareButtonProps {
  name: string;
  slug: string;
  price: number;
  prevClose: number | null;
  sessionLabel: 'BULLISH SESSION' | 'BEARISH SESSION' | 'FLAT';
  sessionPct: number | null;
}

export function ShareButton({
  name,
  slug,
  price,
  prevClose,
  sessionLabel,
  sessionPct,
}: ShareButtonProps) {
  const [showToast, setShowToast] = useState(false);

  const assetConfig = Object.values(ASSET_MAP).find((a) => a.slug === slug);
  const formatPrice = (value: number) => formatAssetValue(value, assetConfig);

  const formatPercent = (value: number | null) => {
    if (value === null) return '0.00';
    const sign = value > 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}`;
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent Link
    e.preventDefault();
    
    const sessionPctFormatted = formatPercent(sessionPct);
    const priceFormatted = formatPrice(price);
    const prevCloseFormatted = prevClose !== null ? ` Previous close: ${formatPrice(prevClose)}.` : '';
    const url = `https://dailyclose.com/${slug}`;
    
    const shareText = `${name} Daily Close: ${priceFormatted} (${sessionPctFormatted}% vs prev close, ${sessionLabel}).${prevCloseFormatted} Track daily close context: ${url}`;

    try {
      // Try Web Share API first (mobile)
      if (navigator.share) {
        await navigator.share({
          title: `${name} Daily Close`,
          text: shareText,
          url: url,
        });
        return;
      }

      // Fallback to clipboard (desktop)
      await navigator.clipboard.writeText(shareText);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    } catch (error) {
      // User cancelled share or clipboard failed
      // Silently fail - don't show error to user
      console.error('Share failed:', error);
    }
  };

  return (
    <div className="relative">
      <Button
        onClick={handleShare}
        data-track="share"
        data-track-item={slug}
        variant="ghost"
        size="sm"
        className="text-neutral-400 hover:text-white"
      >
        <Share2 size={16} className="mr-1" />
        Share
      </Button>
      
      {showToast && (
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-1.5 bg-neutral-800 text-white text-xs rounded-md whitespace-nowrap z-50 border border-neutral-700">
          Copied!
        </div>
      )}
    </div>
  );
}
