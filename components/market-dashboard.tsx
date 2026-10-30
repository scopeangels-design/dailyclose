'use client';

import { useState } from 'react';
import { AssetCard } from './asset-card';
import { TimeframeToggle } from './timeframe-toggle';
import type { Timeframe } from '@/lib/timer';
import type { AssetData } from '@/lib/types';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface MarketDashboardProps {
  cryptoAssets: AssetData[];
  mag7Assets: AssetData[];
  macroAssets: AssetData[];
}

export function MarketDashboard({ cryptoAssets, mag7Assets, macroAssets }: MarketDashboardProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');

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
              prevClose={heroAsset.prevClose}
              marketStatus={heroAsset.marketStatus}
              assetType={heroAsset.assetType}
              isHero={true}
              slug={heroAsset.slug}
              timeframe={timeframe}
              timerFirst={true}
              mobileCompact={true}
              source={heroAsset.source}
              stale={heroAsset.stale}
              marketTime={heroAsset.marketTime}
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
                prevClose={asset.prevClose}
                marketStatus={asset.marketStatus}
                assetType={asset.assetType}
                slug={asset.slug}
                timeframe={timeframe}
                source={asset.source}
                stale={asset.stale}
                marketTime={asset.marketTime}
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
    <div data-track-section="dashboard">
      <div className="mb-[34px] flex justify-center">
        <TimeframeToggle value={timeframe} onChange={setTimeframe} />
      </div>

      <Tabs defaultValue="crypto" className="w-full">
        <TabsList className="mb-[34px]">
          <TabsTrigger value="crypto" data-track="select_tab" data-track-item="crypto">Crypto</TabsTrigger>
          <TabsTrigger value="mag7" data-track="select_tab" data-track-item="mag7">Mag 7</TabsTrigger>
          <TabsTrigger value="macro" data-track="select_tab" data-track-item="macro">Macro</TabsTrigger>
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
