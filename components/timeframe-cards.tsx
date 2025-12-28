'use client';

import { useState } from 'react';
import { AssetCard } from './asset-card';
import { TimeframeToggle, Timeframe } from './timeframe-toggle';
import { getNextWeeklyClose, getNextMonthlyClose, getTimer, AssetType, MarketStatus, formatTargetTime } from '@/lib/timer';
import { SessionTheme } from '@/lib/theme';

interface AssetData {
  name: string;
  price: number | null;
  change24h: number | null;
  prevClose: number | null;
  marketStatus: SessionTheme;
  assetType: AssetType;
  slug: string;
  isHero?: boolean;
  marketStatusInfo?: MarketStatus;
}

interface TimeframeCardsProps {
  assets: AssetData[];
}

export function TimeframeCards({ assets }: TimeframeCardsProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');

  const getTargetDate = (asset: AssetData): Date | undefined => {
    if (timeframe === 'daily') {
      // Use marketStatusInfo if available (for stock/DXY)
      if (asset.marketStatusInfo) {
        return asset.marketStatusInfo.target;
      }
      // Otherwise use default timer logic (for crypto)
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
      // Use marketStatusInfo label if available (for stock/DXY)
      if (asset.marketStatusInfo) {
        return asset.marketStatusInfo.label;
      }
      // Otherwise let Timer component figure it out (for crypto)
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
    
    // Determine timezone based on asset type
    const timezone = asset.assetType === 'crypto' ? 'UTC' : 'America/New_York';
    
    // For monthly closes, show full date (month and day) to avoid confusion with weekly closes
    const showDate = timeframe === 'monthly';
    return formatTargetTime(targetDate, timezone, showDate);
  };

  const heroAsset = assets.find((a) => a.isHero);
  const contextAssets = assets.filter((a) => !a.isHero);

  return (
    <>
      <div className="mb-6 flex justify-center">
        <TimeframeToggle value={timeframe} onChange={setTimeframe} />
      </div>

      {/* Hero Card */}
      {heroAsset && (
        <div className="mb-8">
          <AssetCard
            name={heroAsset.name}
            price={heroAsset.price}
            change24h={heroAsset.change24h}
            prevClose={heroAsset.prevClose}
            marketStatus={heroAsset.marketStatus}
            assetType={heroAsset.assetType}
            isHero={true}
            slug={heroAsset.slug}
            targetDate={getTargetDate(heroAsset)}
            timerLabel={getTimerLabel(heroAsset)}
            targetTimeString={getTargetTimeString(heroAsset)}
          />
        </div>
      )}

      {/* Context Cards */}
      {contextAssets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {contextAssets.map((asset) => (
            <AssetCard
              key={asset.slug}
              name={asset.name}
              price={asset.price}
              change24h={asset.change24h}
              prevClose={asset.prevClose}
              marketStatus={asset.marketStatus}
              assetType={asset.assetType}
              slug={asset.slug}
              targetDate={getTargetDate(asset)}
              timerLabel={getTimerLabel(asset)}
              targetTimeString={getTargetTimeString(asset)}
            />
          ))}
        </div>
      )}
    </>
  );
}

