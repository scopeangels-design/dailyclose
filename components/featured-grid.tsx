'use client';

import { useState } from 'react';
import { AssetCard } from './asset-card';
import { TimeframeToggle, Timeframe } from './timeframe-toggle';
import { getNextWeeklyClose, getNextMonthlyClose, formatTargetTime } from '@/lib/timer';
import { AssetType, MarketStatus } from '@/lib/timer';

interface AssetData {
  name: string;
  price: number | null;
  change24h: number | null;
  prevClose: number | null;
  marketStatus: 'bullish' | 'bearish' | 'flat';
  assetType: AssetType;
  slug: string;
  marketStatusInfo?: MarketStatus;
  error?: boolean;
}

interface FeaturedGridProps {
  assets: AssetData[];
}

export function FeaturedGrid({ assets }: FeaturedGridProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');

  const getTargetDate = (asset: AssetData): Date | undefined => {
    if (timeframe === 'daily') {
      if (asset.marketStatusInfo) {
        return asset.marketStatusInfo.target;
      }
      return undefined;
    } else if (timeframe === 'weekly') {
      return getNextWeeklyClose(asset.assetType);
    } else if (timeframe === 'monthly') {
      return getNextMonthlyClose(asset.assetType);
    }
    return undefined;
  };

  const getTimerLabel = (asset: AssetData): string | undefined => {
    if (timeframe === 'daily') {
      if (asset.marketStatusInfo) {
        return asset.marketStatusInfo.label;
      }
      return undefined;
    } else if (timeframe === 'weekly') {
      return 'Time until Weekly Close';
    } else if (timeframe === 'monthly') {
      return 'Time until Monthly Close';
    }
    return undefined;
  };

  const getTargetTimeString = (asset: AssetData): string | undefined => {
    const targetDate = getTargetDate(asset);
    if (!targetDate) return undefined;
    
    const timezone = asset.assetType === 'crypto' ? 'UTC' : 'America/New_York';
    const showDate = timeframe === 'monthly';
    return formatTargetTime(targetDate, timezone, showDate);
  };

  return (
    <div className="mb-[89px]">
      <div className="mb-[34px] flex justify-center">
        <TimeframeToggle value={timeframe} onChange={setTimeframe} />
      </div>
      
      {/* Fibonacci Grid: 2x2 on mobile, 4 columns on desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[21px]">
        {assets.map((asset) => (
          <AssetCard
            key={asset.slug}
            name={asset.name}
            price={asset.price}
            change24h={asset.change24h}
            prevClose={asset.prevClose}
            marketStatus={asset.marketStatus}
            assetType={asset.assetType}
            isHero={true}
            slug={asset.slug}
            targetDate={getTargetDate(asset)}
            timerLabel={getTimerLabel(asset)}
            targetTimeString={getTargetTimeString(asset)}
            hideTimer={false}
            error={asset.error}
          />
        ))}
      </div>
    </div>
  );
}

