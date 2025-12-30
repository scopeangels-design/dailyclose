import { Timer } from './timer';
import { AssetType } from '@/lib/timer';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { SessionTheme, getThemeClasses } from '@/lib/theme';
import { ShareButton } from './share-button';
import { ASSET_MAP } from '@/lib/asset-map';
import Link from 'next/link';

interface AssetCardProps {
  name: string;
  price: number | null;
  change24h: number | null;
  prevClose: number | null;
  marketStatus: SessionTheme;
  assetType: AssetType;
  isHero?: boolean;
  slug?: string;
  targetDate?: Date;
  timerLabel?: string;
  targetTimeString?: string;
  hideTimer?: boolean;
  error?: boolean;
}

export function AssetCard({ 
  name, 
  price, 
  change24h, 
  prevClose,
  marketStatus,
  assetType, 
  isHero = false,
  slug,
  targetDate,
  timerLabel,
  targetTimeString,
  hideTimer = false,
  error = false,
}: AssetCardProps) {
  // Get asset config for display format (e.g., percentage for Treasury)
  const assetConfig = slug ? Object.values(ASSET_MAP).find(a => a.slug === slug) : null;
  const isPercentage = assetConfig?.displayFormat === 'percentage';
  const percentageDivisor = assetConfig?.percentageDivisor ?? 10;
  
  const formatPrice = (value: number | null) => {
    if (value === null) return 'Loading...';
    
    // For percentage display (e.g., Treasury yields)
    if (isPercentage) {
      const percentage = value / percentageDivisor;
      return `${percentage.toFixed(2)}%`;
    }
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatChange = (value: number | null) => {
    if (value === null) return '--';
    const sign = value > 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  // Calculate session change percent (price vs prevClose)
  // For Treasury, use the percentage values directly
  const calculateSessionChange = (): number | null => {
    if (price === null || prevClose === null || prevClose === 0) {
      return null;
    }
    
    // For percentage display assets, compare the percentage values
    if (isPercentage) {
      const currentPct = price / percentageDivisor;
      const prevPct = prevClose / percentageDivisor;
      return ((currentPct - prevPct) / prevPct) * 100;
    }
    
    return ((price - prevClose) / prevClose) * 100;
  };

  const sessionChangePct = calculateSessionChange();

  const getStatusText = (): 'BULLISH SESSION' | 'BEARISH SESSION' | 'FLAT' => {
    if (marketStatus === 'flat') {
      return 'FLAT';
    }
    if (marketStatus === 'bullish') {
      return 'BULLISH SESSION';
    }
    return 'BEARISH SESSION';
  };

  const getPrevCloseLabel = () => {
    return 'Prev Daily Close';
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

  // Shared card wrapper component to eliminate duplication
  const CardWrapper = ({ 
    children, 
    padding = 'p-8' 
  }: { 
    children: React.ReactNode; 
    padding?: 'p-8' | 'p-6';
  }) => {
    const cardClasses = `relative rounded-2xl border overflow-hidden bg-neutral-950/90 ${padding} ${theme.border} transition-all hover:bg-white/5 cursor-pointer`;
    
    if (slug) {
      return (
        <Link 
          href={`/${slug}`} 
          className="block"
          aria-label={`View ${name} daily close details`}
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
    return (
      <CardWrapper padding="p-8">
        {/* Glow overlay */}
        <div className={`absolute inset-0 pointer-events-none ${theme.glow}`} />
        
        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-3xl font-bold text-white">{name}</h2>
            <div className="flex items-center gap-4">
              {sessionChangePct !== null && (
                <div className="flex flex-col items-end">
                  <div className={`flex items-center gap-2 ${theme.accent}`}>
                    {getStatusIcon()}
                    <span className="text-2xl font-semibold">{formatChange(sessionChangePct)}</span>
                  </div>
                  <div className="text-xs text-neutral-400 mt-1">vs Prev Close</div>
                </div>
              )}
              {slug && price !== null && (
                <ShareButton
                  name={name}
                  slug={slug}
                  price={price}
                  prevClose={prevClose}
                  sessionLabel={getStatusText()}
                  sessionPct={sessionChangePct}
                />
              )}
            </div>
          </div>
          
          <div className="mb-6">
            {error ? (
              <div className="text-center py-4">
                <div className="text-lg font-semibold text-red-400 mb-2">Unable to load data</div>
                <div className="text-sm text-neutral-500">Please try refreshing the page</div>
              </div>
            ) : (
              <>
                <div className="text-5xl font-bold mb-2 text-white">{formatPrice(price)}</div>
                {prevClose !== null ? (
                  <div className="text-sm text-neutral-400 mb-1">
                    {getPrevCloseLabel()}: {formatPrice(prevClose)}
                  </div>
                ) : (
                  <div className="text-sm text-neutral-500 mb-1">
                    Prev close unavailable
                  </div>
                )}
                {change24h !== null && (
                  <div className="text-xs text-neutral-500 mb-3">
                    24h: {formatChange(change24h)}
                  </div>
                )}
                <div className={`inline-block px-3 py-1 rounded-md text-sm font-semibold ${theme.chip}`}>
                  {getStatusText()}
                </div>
              </>
            )}
          </div>
          
          {!hideTimer && (
            <div className="mt-6">
              <Timer 
                assetType={assetType} 
                showLabel={true}
                targetDate={targetDate}
                label={timerLabel}
              />
              {targetTimeString && (
                <div className="text-xs text-neutral-500 mt-1">
                  {targetTimeString}
                </div>
              )}
            </div>
          )}
        </div>
      </CardWrapper>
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

  return (
    <CardWrapper padding="p-6">
      {/* Glow overlay */}
      <div className={`absolute inset-0 pointer-events-none ${theme.glow}`} />
      
      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-bold text-white">{name}</h3>
          <div className="flex items-center gap-3">
            {sessionChangePct !== null && (
              <div className="flex flex-col items-end">
                <div className={`flex items-center gap-1 ${theme.accent}`}>
                  {getSmallStatusIcon()}
                  <span className="text-sm font-semibold">{formatChange(sessionChangePct)}</span>
                </div>
                <div className="text-xs text-neutral-400 mt-0.5">vs Prev Close</div>
              </div>
            )}
            {slug && price !== null && (
              <ShareButton
                name={name}
                slug={slug}
                price={price}
                prevClose={prevClose}
                sessionLabel={getStatusText()}
                sessionPct={sessionChangePct}
              />
            )}
          </div>
        </div>
        
        <div className="mb-4">
          {error ? (
            <div className="text-center py-2">
              <div className="text-sm font-semibold text-red-400 mb-1">Unable to load data</div>
              <div className="text-xs text-neutral-500">Please refresh</div>
            </div>
          ) : (
            <>
              <div className="text-2xl font-bold mb-1 text-white">{formatPrice(price)}</div>
              {prevClose !== null ? (
                <div className="text-xs text-neutral-400">
                  {getPrevCloseLabel()}: {formatPrice(prevClose)}
                </div>
              ) : (
                <div className="text-xs text-neutral-500">
                  Prev close unavailable
                </div>
              )}
              {change24h !== null && (
                <div className="text-xs text-neutral-500 mt-1">
                  24h: {formatChange(change24h)}
                </div>
              )}
            </>
          )}
        </div>
        
        <div>
          <div className={`inline-block px-2 py-1 rounded-md text-xs font-semibold mb-2 ${theme.chip}`}>
            {getStatusText()}
          </div>
          {!hideTimer && (
            <>
              <Timer 
                assetType={assetType} 
                className="text-2xl" 
                showLabel={true}
                targetDate={targetDate}
                label={timerLabel}
              />
              {targetTimeString && (
                <div className="text-xs text-neutral-500 mt-1">
                  {targetTimeString}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </CardWrapper>
  );
}

