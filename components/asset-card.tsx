'use client';

import { Timer } from './timer';
import { AssetType, Timeframe } from '@/lib/timer';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { getSessionTheme, getThemeClasses } from '@/lib/theme';
import { ShareButton } from './share-button';
import { AsOfTime, useLiveQuote } from './live-prices';
import { ASSET_MAP } from '@/lib/asset-map';
import { formatAssetValue, formatChangePct } from '@/lib/format';
import type { QuoteSource } from '@/lib/types';
import { findPreviousPeriodClose, type PeriodCloses } from '@/lib/period-close';
import Link from 'next/link';

interface AssetCardProps {
  name: string;
  // Server-rendered values; replaced by live prices from /api/prices once they arrive
  price: number | null;
  prevClose: number | null;
  assetType: AssetType;
  isHero?: boolean;
  slug?: string;
  timeframe?: Timeframe;
  hideTimer?: boolean;
  timerFirst?: boolean;
  mobileCompact?: boolean;
  source?: QuoteSource;
  stale?: boolean;
  marketTime?: number;
  error?: boolean;
  // Weekly/monthly reference closes; without them a weekly or monthly card shows the reference as unavailable
  periodCloses?: PeriodCloses | null;
}

// How each timeframe's reference close is named on the card
const REFERENCE_TEXT: Record<Timeframe, { phrase: string; versus: string; label: string }> = {
  daily: { phrase: 'the previous close', versus: 'vs prev close', label: 'Previous close' },
  weekly: { phrase: "last week's close", versus: "vs last week's close", label: "Last week's close" },
  monthly: { phrase: "last month's close", versus: "vs last month's close", label: "Last month's close" },
};

export function AssetCard({
  name,
  price: initialPrice,
  prevClose: initialPrevClose,
  assetType,
  isHero = false,
  slug,
  timeframe = 'daily',
  hideTimer = false,
  timerFirst = false,
  mobileCompact = false,
  source: initialSource,
  stale: initialStale = false,
  marketTime: initialMarketTime,
  error: initialError = false,
  periodCloses: initialPeriodCloses,
}: AssetCardProps) {
  const live = useLiveQuote(slug);
  const price = live ? live.price : initialPrice;
  const prevClose = live ? live.prevClose : initialPrevClose;
  const source = live?.source ?? initialSource;
  const stale = live ? live.stale : initialStale;
  const marketTime = live?.marketTime ?? initialMarketTime;
  const error = initialError && !live;
  // Crypto reference closes also arrive with live prices, so an open tab picks up a new weekly or monthly close
  const periodCloses = live?.periodCloses ?? initialPeriodCloses;

  // The close the change is measured against: the previous daily close, or last week's / last month's close
  // for the period the current price belongs to. Never falls back to the daily close in weekly/monthly mode.
  const reference =
    timeframe === 'daily'
      ? prevClose
      : periodCloses && marketTime
        ? findPreviousPeriodClose(periodCloses, assetType, timeframe, marketTime)
        : null;
  const referenceText = REFERENCE_TEXT[timeframe];
  const marketStatus = getSessionTheme(price, reference);

  // Get asset config for display format (e.g., percentage for Treasury)
  const assetConfig = slug ? Object.values(ASSET_MAP).find(a => a.slug === slug) : null;
  const isPercentage = assetConfig?.displayFormat === 'percentage';
  const caveatLabel = assetConfig?.caveatLabel;
  const isCrypto = assetType === 'crypto';

  const formatPrice = (value: number | null) => (value === null ? '--' : formatAssetValue(value, assetConfig));

  const sessionChangePct = price === null || reference === null || reference === 0 ? null : ((price - reference) / reference) * 100;

  // Plain description of where the price is, not a forecast: e.g. "Below last week's close"
  const getStatusText = (): string => {
    const position = marketStatus === 'bullish' ? 'Above' : marketStatus === 'bearish' ? 'Below' : 'Near';
    return `${position} ${referenceText.phrase}`;
  };

  const getPrevCloseLabel = () => {
    if (timeframe !== 'daily') return isCrypto ? `${referenceText.label} (00:00 UTC)` : referenceText.label;
    if (isCrypto) return source === 'coinbase' ? 'Prev daily close (00:00 UTC)' : 'Prev close';
    return isPercentage ? 'Previous close' : 'Previous session close';
  };

  const theme = getThemeClasses(marketStatus);

  const getStatusIcon = () => {
    switch (marketStatus) {
      case 'bullish':
        return <TrendingUp size={24} />;
      case 'bearish':
        return <TrendingDown size={24} />;
      case 'flat':
        return <Minus size={24} />;
    }
  };

  const renderNotes = (className: string) => (
    <>
      {caveatLabel && <div className={`text-amber-400/90 ${className}`}>{caveatLabel}</div>}
      {stale && <div className={`text-amber-400/90 ${className}`}>Delayed data: live feed temporarily unavailable</div>}
    </>
  );

  const renderTimer = (spacingClass = 'mt-[34px]') => {
    if (hideTimer) return null;

    return (
      <div className={spacingClass}>
        <Timer assetType={assetType} timeframe={timeframe} showLabel={true} showTarget={true} />
      </div>
    );
  };

  const renderCompactMobileTimer = () => {
    if (hideTimer) return null;

    return (
      <div className="mb-4">
        <Timer assetType={assetType} timeframe={timeframe} showLabel={true} showTarget={true} size="compact" />
      </div>
    );
  };

  const renderCardWrapper = (children: React.ReactNode, padding = 'p-8') => {
    const cardClasses = `relative rounded-2xl border overflow-hidden bg-neutral-950/90 ${padding} ${theme.border} transition-all hover:bg-white/5 cursor-pointer`;

    if (slug) {
      return (
        <Link
          href={`/${slug}`}
          className="block"
          aria-label={`View ${name} daily close details`}
          data-track="asset_card_click"
          data-track-item={slug}
        >
          <div
            className={cardClasses}
            role="article"
            aria-label={`${name} market data`}
          >
            {children}
          </div>
        </Link>
      );
    }

    return (
      <div
        className={cardClasses}
        role="article"
        aria-label={`${name} market data`}
      >
        {children}
      </div>
    );
  };

  if (isHero) {
    return renderCardWrapper(
      <>
        {/* Glow overlay */}
        <div className={`absolute inset-0 pointer-events-none ${theme.glow}`} />

        {/* Content */}
        {mobileCompact && (
          <div className="relative z-10 md:hidden">
            {renderCompactMobileTimer()}

            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[30px] font-bold leading-tight text-white">{name}</h2>
                {sessionChangePct !== null && (
                  <div className={`mt-1 flex items-center gap-2 text-base font-semibold ${theme.accent}`}>
                    {getStatusIcon()}
                    <span>{formatChangePct(sessionChangePct)}</span>
                    <span className="text-xs font-normal text-neutral-500">{referenceText.versus}</span>
                  </div>
                )}
              </div>
              {slug && price !== null && (
                <ShareButton
                  name={name}
                  slug={slug}
                  price={price}
                  reference={reference}
                  referencePhrase={referenceText.phrase}
                  sessionPct={sessionChangePct}
                />
              )}
            </div>

            {error ? (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
                <div className="text-sm font-semibold text-red-300">Unable to load data</div>
                <div className="text-xs text-neutral-500">Please try refreshing the page</div>
              </div>
            ) : (
              <>
                <div className="mb-1 text-[42px] font-bold leading-none text-white">
                  {formatPrice(price)}
                </div>
                <AsOfTime time={marketTime} className="mb-3 block text-xs text-neutral-500" />
                <div className="space-y-2 text-sm text-neutral-400">
                  {reference !== null ? (
                    <div>{getPrevCloseLabel()}: {formatPrice(reference)}</div>
                  ) : (
                    <div>{referenceText.label} unavailable</div>
                  )}
                  {renderNotes('text-xs leading-snug')}
                  {reference !== null && (
                    <div className={`inline-block px-3 py-1.5 rounded-md text-xs font-semibold ${theme.chip}`}>
                      {getStatusText()}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <div className={`relative z-10 ${mobileCompact ? 'hidden md:block' : ''}`}>
          {timerFirst && renderTimer('mb-[21px] md:mb-[34px]')}

          <div className="flex items-center justify-between mb-[21px]">
            <h2 className="text-[34px] font-bold text-white">{name}</h2>
            <div className="flex items-center gap-[13px]">
              {sessionChangePct !== null && (
                <div className="flex flex-col items-end">
                  <div className={`flex items-center gap-[8px] ${theme.accent}`}>
                    {getStatusIcon()}
                    <span className="text-[21px] font-semibold">{formatChangePct(sessionChangePct)}</span>
                  </div>
                  <div className="text-xs text-neutral-400 mt-[5px]">{referenceText.versus}</div>
                </div>
              )}
              {slug && price !== null && (
                <ShareButton
                  name={name}
                  slug={slug}
                  price={price}
                  reference={reference}
                  referencePhrase={referenceText.phrase}
                  sessionPct={sessionChangePct}
                />
              )}
            </div>
          </div>

          <div className="mb-[34px]">
            {error ? (
              <div className="text-center py-[21px]">
                <div className="text-lg font-semibold text-red-400 mb-[13px]">Unable to load data</div>
                <div className="text-sm text-neutral-500">Please try refreshing the page</div>
              </div>
            ) : (
              <>
                <div className="text-[55px] font-bold mb-[5px] text-white">{formatPrice(price)}</div>
                <AsOfTime time={marketTime} className="mb-[8px] block text-xs text-neutral-500" />
                {reference !== null ? (
                  <div className="text-sm text-neutral-400 mb-[21px]">
                    {getPrevCloseLabel()}: {formatPrice(reference)}
                  </div>
                ) : (
                  <div className="text-sm text-neutral-500 mb-[21px]">
                    {referenceText.label} unavailable
                  </div>
                )}
                {renderNotes('text-xs mb-[13px]')}
                {reference !== null && (
                  <div className={`inline-block px-[13px] py-[5px] rounded-md text-sm font-semibold ${theme.chip}`}>
                    {getStatusText()}
                  </div>
                )}
              </>
            )}
          </div>

          {!timerFirst && renderTimer()}
        </div>
      </>,
      'p-[21px] md:p-[34px]'
    );
  }

  const getSmallStatusIcon = () => {
    switch (marketStatus) {
      case 'bullish':
        return <TrendingUp size={18} />;
      case 'bearish':
        return <TrendingDown size={18} />;
      case 'flat':
        return <Minus size={18} />;
    }
  };

  return renderCardWrapper(
    <>
      {/* Glow overlay */}
      <div className={`absolute inset-0 pointer-events-none ${theme.glow}`} />

      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-[13px]">
          <h3 className="text-[21px] font-bold text-white">{name}</h3>
          <div className="flex items-center gap-[8px]">
            {sessionChangePct !== null && (
              <div className="flex flex-col items-end">
                <div className={`flex items-center gap-[5px] ${theme.accent}`}>
                  {getSmallStatusIcon()}
                  <span className="text-sm font-semibold">{formatChangePct(sessionChangePct)}</span>
                </div>
                <div className="text-xs text-neutral-400 mt-[3px]">{referenceText.versus}</div>
              </div>
            )}
            {slug && price !== null && (
              <ShareButton
                name={name}
                slug={slug}
                price={price}
                reference={reference}
                referencePhrase={referenceText.phrase}
                sessionPct={sessionChangePct}
              />
            )}
          </div>
        </div>

        <div className="mb-[21px]">
          {error ? (
            <div className="text-center py-[13px]">
              <div className="text-sm font-semibold text-red-400 mb-[5px]">Unable to load data</div>
              <div className="text-xs text-neutral-500">Please refresh</div>
            </div>
          ) : (
            <>
              <div className="text-[34px] font-bold mb-[3px] text-white">{formatPrice(price)}</div>
              <AsOfTime time={marketTime} className="mb-[5px] block text-xs text-neutral-500" />
              {reference !== null ? (
                <div className="text-xs text-neutral-400">
                  {getPrevCloseLabel()}: {formatPrice(reference)}
                </div>
              ) : (
                <div className="text-xs text-neutral-500">
                  {referenceText.label} unavailable
                </div>
              )}
              {renderNotes('text-[10px] mt-[5px] leading-snug')}
            </>
          )}
        </div>

        <div>
          {reference !== null && (
            <div className={`inline-block px-[8px] py-[5px] rounded-md text-xs font-semibold mb-[13px] ${theme.chip}`}>
              {getStatusText()}
            </div>
          )}
          {!hideTimer && (
            <Timer
              assetType={assetType}
              timeframe={timeframe}
              className="text-[34px]"
              showLabel={true}
              showTarget={true}
            />
          )}
        </div>
      </div>
    </>,
    'p-[21px]'
  );
}
