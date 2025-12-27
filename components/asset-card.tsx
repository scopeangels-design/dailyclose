import { Timer } from './timer';
import { AssetType } from '@/lib/timer';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

type MarketStatus = 'bullish' | 'bearish' | 'flat';

interface AssetCardProps {
  name: string;
  price: number | null;
  change24h: number | null;
  prevClose: number | null;
  marketStatus: MarketStatus;
  assetType: AssetType;
  isHero?: boolean;
}

export function AssetCard({ 
  name, 
  price, 
  change24h, 
  prevClose,
  marketStatus,
  assetType, 
  isHero = false 
}: AssetCardProps) {
  const formatPrice = (value: number | null) => {
    if (value === null) return 'Loading...';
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

  const getStatusText = () => {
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

  const getStatusColor = () => {
    switch (marketStatus) {
      case 'bullish':
        return 'text-green-400';
      case 'bearish':
        return 'text-red-400';
      case 'flat':
        return 'text-neutral-400';
    }
  };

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

  const getBorderClasses = () => {
    switch (marketStatus) {
      case 'bullish':
        return 'border-green-500 bg-green-500/10 shadow-lg shadow-green-500/20';
      case 'bearish':
        return 'border-red-500 bg-red-500/10 shadow-lg shadow-red-500/20';
      case 'flat':
        return 'border-border bg-card/50';
    }
  };

  if (isHero) {
    return (
      <div className={`relative rounded-lg border-2 p-8 ${getBorderClasses()}`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-3xl font-bold">{name}</h2>
          {change24h !== null && (
            <div className={`flex items-center gap-2 ${getStatusColor()}`}>
              {getStatusIcon()}
              <span className="text-2xl font-semibold">{formatChange(change24h)}</span>
            </div>
          )}
        </div>
        
        <div className="mb-6">
          <div className="text-5xl font-bold mb-2">{formatPrice(price)}</div>
          {prevClose !== null && (
            <div className="text-sm text-muted-foreground mb-1">
              {getPrevCloseLabel()}: {formatPrice(prevClose)}
            </div>
          )}
          <div className="text-xs text-muted-foreground mb-2">
            Session state based on price vs previous daily close.
          </div>
          <div className={`text-xl font-semibold ${getStatusColor()}`}>
            {getStatusText()}
          </div>
        </div>
        
        <div className="mt-6">
          <Timer assetType={assetType} showLabel={true} />
        </div>
      </div>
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
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-bold">{name}</h3>
        {change24h !== null && (
          <div className={`flex items-center gap-1 ${getStatusColor()}`}>
            {getSmallStatusIcon()}
            <span className="text-sm font-semibold">{formatChange(change24h)}</span>
          </div>
        )}
      </div>
      
      <div className="mb-4">
        <div className="text-2xl font-bold mb-1">{formatPrice(price)}</div>
        {prevClose !== null && (
          <div className="text-xs text-muted-foreground">
            {getPrevCloseLabel()}: {formatPrice(prevClose)}
          </div>
        )}
      </div>
      
      <div>
        <div className={`text-xs mb-1 ${getStatusColor()}`}>
          {getStatusText()}
        </div>
        <Timer assetType={assetType} className="text-2xl" showLabel={true} />
      </div>
    </div>
  );
}

