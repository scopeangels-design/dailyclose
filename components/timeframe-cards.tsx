'use client';

import { useState } from 'react';
import { AssetCard } from './asset-card';
import { TimeframeToggle, Timeframe } from './timeframe-toggle';
import { getNextWeeklyClose, getNextMonthlyClose, getTimer, AssetType } from '@/lib/timer';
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
}

interface TimeframeCardsProps {
  assets: AssetData[];
}

export function TimeframeCards({ assets }: TimeframeCardsProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');

  const getTargetDate = (assetType: AssetType): Date | undefined => {
    if (timeframe === 'daily') {
      // Use default timer logic
      return undefined;
    } else if (timeframe === 'weekly') {
      return getNextWeeklyClose();
    } else if (timeframe === 'monthly') {
      return getNextMonthlyClose();
    }
    return undefined;
  };

  const getTimerLabel = (assetType: AssetType): string | undefined => {
    // For daily timeframe, don't provide a label - let Timer component figure it out
    // (it will show "Open" vs "Close" based on market status)
    if (timeframe === 'daily') {
      return undefined;
    } else if (timeframe === 'weekly') {
      return 'Time until Weekly Close';
    } else if (timeframe === 'monthly') {
      return 'Time until Monthly Close';
    }
    return undefined;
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
            targetDate={getTargetDate(heroAsset.assetType)}
            timerLabel={getTimerLabel(heroAsset.assetType)}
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
              targetDate={getTargetDate(asset.assetType)}
              timerLabel={getTimerLabel(asset.assetType)}
            />
          ))}
        </div>
      )}
    </>
  );
}

