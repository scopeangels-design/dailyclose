'use client';

import { useState, useEffect } from 'react';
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
  const [mounted, setMounted] = useState(false);
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');

  // Ensure client-side only rendering for date-dependent content
  useEffect(() => {
    const timeout = window.setTimeout(() => setMounted(true), 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const getTargetDate = (asset: AssetData): Date | undefined => {
    if (!mounted) return undefined;
    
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
    if (!mounted) return undefined;
    
    const targetDate = getTargetDate(asset);
    if (!targetDate) return undefined;
    
    const timezone = asset.assetType === 'crypto' ? 'UTC' : 'America/New_York';
    const showDate = timeframe === 'monthly';
    return formatTargetTime(targetDate, timezone, showDate);
  };

  return (
    <div className="mb-[21px] md:mb-[89px] flex flex-col">
      <div className="order-2 mt-[13px] flex justify-center md:order-1 md:mt-0 md:mb-[34px]">
        <TimeframeToggle value={timeframe} onChange={setTimeframe} />
      </div>
      
      {/* Fibonacci Grid: Golden Ratio Layout for 3 cards */}
      {/* On mobile: stack, on desktop: asymmetric golden ratio (38.2% + 30.9% + 30.9%) */}
      <div className="order-1 flex flex-col lg:flex-row gap-[13px] md:gap-[21px] md:order-2">
        {assets.length === 3 ? (
          <>
            {/* First card: 38.2% (golden ratio) */}
            <div className="w-full lg:w-[38.2%]">
              <AssetCard
                key={assets[0].slug}
                name={assets[0].name}
                price={assets[0].price}
                change24h={assets[0].change24h}
                prevClose={assets[0].prevClose}
                marketStatus={assets[0].marketStatus}
                assetType={assets[0].assetType}
                isHero={true}
                slug={assets[0].slug}
                targetDate={getTargetDate(assets[0])}
                timerLabel={getTimerLabel(assets[0])}
                targetTimeString={getTargetTimeString(assets[0])}
                hideTimer={false}
                timerFirst={true}
                error={assets[0].error}
              />
            </div>
            {/* Second and third cards: 30.9% each (remaining 61.8% split) */}
            <div className="flex flex-col lg:flex-row gap-[21px] w-full lg:w-[61.8%]">
              <div className="w-full lg:w-[50%]">
                <AssetCard
                  key={assets[1].slug}
                  name={assets[1].name}
                  price={assets[1].price}
                  change24h={assets[1].change24h}
                  prevClose={assets[1].prevClose}
                  marketStatus={assets[1].marketStatus}
                  assetType={assets[1].assetType}
                  isHero={true}
                  slug={assets[1].slug}
                  targetDate={getTargetDate(assets[1])}
                  timerLabel={getTimerLabel(assets[1])}
                  targetTimeString={getTargetTimeString(assets[1])}
                  hideTimer={false}
                  timerFirst={true}
                  error={assets[1].error}
                />
              </div>
              <div className="w-full lg:w-[50%]">
                <AssetCard
                  key={assets[2].slug}
                  name={assets[2].name}
                  price={assets[2].price}
                  change24h={assets[2].change24h}
                  prevClose={assets[2].prevClose}
                  marketStatus={assets[2].marketStatus}
                  assetType={assets[2].assetType}
                  isHero={true}
                  slug={assets[2].slug}
                  targetDate={getTargetDate(assets[2])}
                  timerLabel={getTimerLabel(assets[2])}
                  targetTimeString={getTargetTimeString(assets[2])}
                  hideTimer={false}
                  timerFirst={true}
                  error={assets[2].error}
                />
              </div>
            </div>
          </>
        ) : (
          /* Fallback: equal grid if not exactly 3 cards */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[21px] w-full">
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
                timerFirst={true}
                error={asset.error}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
