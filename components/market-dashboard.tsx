'use client';

import { useState, useEffect } from 'react';
import { AssetCard } from './asset-card';
import { TimeframeToggle, Timeframe } from './timeframe-toggle';
import { getNextWeeklyClose, getNextMonthlyClose, AssetType, MarketStatus, formatTargetTime } from '@/lib/timer';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface AssetData {
  name: string;
  price: number | null;
  change24h: number | null;
  prevClose: number | null;
  marketStatus: 'bullish' | 'bearish' | 'flat';
  assetType: AssetType;
  slug: string;
  isHero?: boolean;
  marketStatusInfo?: MarketStatus;
  error?: boolean;
}

interface MarketDashboardProps {
  cryptoAssets: AssetData[];
  mag7Assets: AssetData[];
  macroAssets: AssetData[];
}

export function MarketDashboard({ cryptoAssets, mag7Assets, macroAssets }: MarketDashboardProps) {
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

  const renderAssetGrid = (assets: AssetData[]) => {
    if (assets.length === 0) {
      return (
        <div className="text-center py-12 text-neutral-500">
          <p>No assets available at this time.</p>
          <p className="text-sm mt-2">Please try refreshing the page.</p>
        </div>
      );
    }

    const heroAsset = assets.find((a) => a.isHero);
    const contextAssets = assets.filter((a) => !a.isHero);

    return (
      <>
        {heroAsset && (
          <div className="mb-[34px]">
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
              hideTimer={false}
              timerFirst={true}
              error={heroAsset.error}
            />
          </div>
        )}

        {contextAssets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[21px] mb-[55px]">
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
                hideTimer={false}
                timerFirst={true}
                error={asset.error}
              />
            ))}
          </div>
        ) : !heroAsset && (
          <div className="text-center py-[55px] text-neutral-500">
            <p>No additional assets available at this time.</p>
          </div>
        )}
      </>
    );
  };


  return (
    <div>
      <div className="mb-[34px] flex justify-center">
        <TimeframeToggle value={timeframe} onChange={setTimeframe} />
      </div>

      <Tabs defaultValue="crypto" className="w-full">
        <TabsList className="mb-[34px]">
          <TabsTrigger value="crypto">Crypto</TabsTrigger>
          <TabsTrigger value="mag7">Mag 7</TabsTrigger>
          <TabsTrigger value="macro">Macro</TabsTrigger>
        </TabsList>

        <TabsContent value="crypto">
          {renderAssetGrid(cryptoAssets)}
        </TabsContent>

        <TabsContent value="mag7">
          {renderAssetGrid(mag7Assets)}
        </TabsContent>

        <TabsContent value="macro">
          {renderAssetGrid(macroAssets)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
