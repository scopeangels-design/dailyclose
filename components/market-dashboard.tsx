'use client';

import { useState } from 'react';
import { AssetCard } from './asset-card';
import { TimeframeToggle, Timeframe } from './timeframe-toggle';
import { getNextWeeklyClose, getNextMonthlyClose, AssetType, MarketStatus, formatTargetTime, getTimer } from '@/lib/timer';
import { getSessionTheme } from '@/lib/theme';
import { getMarketStatus } from '@/lib/timer';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ASSET_MAP } from '@/lib/data';
import { Timer } from './timer';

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

  const renderAssetGrid = (assets: AssetData[], hideTimers: boolean = false) => {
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
              hideTimer={hideTimers}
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
                hideTimer={hideTimers}
              />
            ))}
          </div>
        )}
      </>
    );
  };

  // Get global timer for Crypto tab
  const getCryptoGlobalTimer = () => {
    if (timeframe === 'daily') {
      const cryptoTimer = getTimer('crypto');
      return {
        targetDate: cryptoTimer.targetTime,
        label: 'Time until Daily Close (UTC)',
      };
    } else if (timeframe === 'weekly') {
      return {
        targetDate: getNextWeeklyClose('crypto'),
        label: 'Time until Weekly Close',
      };
    } else if (timeframe === 'monthly') {
      return {
        targetDate: getNextMonthlyClose('crypto'),
        label: 'Time until Monthly Close',
      };
    }
    return null;
  };

  // Get global timer for Mag 7 tab
  const getMag7GlobalTimer = () => {
    if (timeframe === 'daily') {
      const stockStatus = getMarketStatus('stock');
      return {
        targetDate: stockStatus.target,
        label: stockStatus.label,
      };
    } else if (timeframe === 'weekly') {
      return {
        targetDate: getNextWeeklyClose('stock'),
        label: 'Time until Weekly Close',
      };
    } else if (timeframe === 'monthly') {
      return {
        targetDate: getNextMonthlyClose('stock'),
        label: 'Time until Monthly Close',
      };
    }
    return null;
  };

  return (
    <div>
      <div className="mb-6 flex justify-center">
        <TimeframeToggle value={timeframe} onChange={setTimeframe} />
      </div>

      <Tabs defaultValue="crypto" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="crypto">Crypto</TabsTrigger>
          <TabsTrigger value="mag7">Mag 7</TabsTrigger>
          <TabsTrigger value="macro">Macro</TabsTrigger>
        </TabsList>

        <TabsContent value="crypto">
          {(() => {
            const globalTimer = getCryptoGlobalTimer();
            return (
              <>
                {globalTimer && (
                  <div className="mb-6 p-4 bg-neutral-900/50 border border-neutral-800 rounded-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <h3 className="text-lg font-semibold text-white">Crypto Market Closes in:</h3>
                      <Timer
                        assetType="crypto"
                        showLabel={false}
                        targetDate={globalTimer.targetDate}
                        label={globalTimer.label}
                      />
                    </div>
                  </div>
                )}
                {renderAssetGrid(cryptoAssets, true)}
              </>
            );
          })()}
        </TabsContent>

        <TabsContent value="mag7">
          {(() => {
            const globalTimer = getMag7GlobalTimer();
            return (
              <>
                {globalTimer && (
                  <div className="mb-6 p-4 bg-neutral-900/50 border border-neutral-800 rounded-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <h3 className="text-lg font-semibold text-white">NYSE/Nasdaq Closes in:</h3>
                      <Timer
                        assetType="stock"
                        showLabel={false}
                        targetDate={globalTimer.targetDate}
                        label={globalTimer.label}
                      />
                    </div>
                  </div>
                )}
                {renderAssetGrid(mag7Assets, true)}
              </>
            );
          })()}
        </TabsContent>

        <TabsContent value="macro">
          {renderAssetGrid(macroAssets, false)}
        </TabsContent>
      </Tabs>
    </div>
  );
}

