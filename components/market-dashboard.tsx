'use client';

import { useState } from 'react';
import { AssetCard } from './asset-card';
import { TimeframeToggle, Timeframe } from './timeframe-toggle';
import { getNextWeeklyClose, getNextMonthlyClose, AssetType, MarketStatus, formatTargetTime } from '@/lib/timer';
import { getSessionTheme } from '@/lib/theme';
import { getMarketStatus } from '@/lib/timer';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ASSET_MAP } from '@/lib/data';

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
}

interface MarketDashboardProps {
  cryptoAssets: AssetData[];
  mag7Assets: AssetData[];
  macroAssets: AssetData[];
}

export function MarketDashboard({ cryptoAssets, mag7Assets, macroAssets }: MarketDashboardProps) {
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

  const renderAssetGrid = (assets: AssetData[]) => {
    if (assets.length === 0) return null;

    const heroAsset = assets.find((a) => a.isHero);
    const contextAssets = assets.filter((a) => !a.isHero);

    return (
      <>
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

        {contextAssets.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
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
  };

  return (
    <div>
      <div className="mb-6 flex justify-center">
        <TimeframeToggle value={timeframe} onChange={setTimeframe} />
      </div>

      <Tabs defaultValue="crypto" className="w-full">
        <div className="w-full overflow-x-auto mb-8 scrollbar-hide">
          <TabsList className="inline-flex min-w-max md:grid md:w-full md:grid-cols-3">
            <TabsTrigger value="crypto" className="whitespace-nowrap">Crypto</TabsTrigger>
            <TabsTrigger value="mag7" className="whitespace-nowrap">Mag 7</TabsTrigger>
            <TabsTrigger value="macro" className="whitespace-nowrap">Macro</TabsTrigger>
          </TabsList>
        </div>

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

