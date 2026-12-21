'use client';

import { useState } from 'react';
import { AssetCard } from './asset-card';
import { TimeframeToggle } from './timeframe-toggle';
import type { Timeframe } from '@/lib/timer';
import type { AssetData } from '@/lib/types';

interface FeaturedGridProps {
  assets: AssetData[];
}

export function FeaturedGrid({ assets }: FeaturedGridProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');

  const renderCard = (asset: AssetData) => (
    <AssetCard
      key={asset.slug}
      name={asset.name}
      price={asset.price}
      prevClose={asset.prevClose}
      assetType={asset.assetType}
      isHero={true}
      slug={asset.slug}
      timeframe={timeframe}
      timerFirst={true}
      mobileCompact={true}
      source={asset.source}
      stale={asset.stale}
      marketTime={asset.marketTime}
      error={asset.error}
      periodCloses={asset.periodCloses}
    />
  );

  return (
    <div className="mb-[21px] md:mb-[89px] flex flex-col" data-track-section="featured">
      <div className="order-2 mt-[13px] flex justify-center md:order-1 md:mt-0 md:mb-[34px]">
        <TimeframeToggle value={timeframe} onChange={setTimeframe} />
      </div>

      {/* Fibonacci Grid: Golden Ratio Layout for 3 cards */}
      {/* On mobile: stack, on desktop: asymmetric golden ratio (38.2% + 30.9% + 30.9%) */}
      <div className="order-1 flex flex-col lg:flex-row gap-[13px] md:gap-[21px] md:order-2">
        {assets.length === 3 ? (
          <>
            {/* First card: 38.2% (golden ratio) */}
            <div className="w-full lg:w-[38.2%]">{renderCard(assets[0])}</div>
            {/* Second and third cards: 30.9% each (remaining 61.8% split) */}
            <div className="flex flex-col lg:flex-row gap-[21px] w-full lg:w-[61.8%]">
              <div className="w-full lg:w-[50%]">{renderCard(assets[1])}</div>
              <div className="w-full lg:w-[50%]">{renderCard(assets[2])}</div>
            </div>
          </>
        ) : (
          /* Fallback: equal grid if not exactly 3 cards */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[21px] w-full">
            {assets.map(renderCard)}
          </div>
        )}
      </div>
    </div>
  );
}
