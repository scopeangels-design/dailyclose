// TradingView Partner Program. The affiliate ID is public (it appears in every referral link).
const TRADINGVIEW_AFF_ID = '1171592';

// TradingView chart symbols for DailyClose crypto symbols. Coinbase USD pairs match the site's close data;
// BNB trades against USDT on Binance.
const TRADINGVIEW_SYMBOLS: Record<string, string> = {
  'BTC-USD': 'COINBASE:BTCUSD',
  'ETH-USD': 'COINBASE:ETHUSD',
  'SOL-USD': 'COINBASE:SOLUSD',
  'ADA-USD': 'COINBASE:ADAUSD',
  'XRP-USD': 'COINBASE:XRPUSD',
  'LINK-USD': 'COINBASE:LINKUSD',
  'DOGE-USD': 'COINBASE:DOGEUSD',
  'BNB-USD': 'BINANCE:BNBUSDT',
};

/**
 * Referral link that opens a TradingView chart. `placement` is sent as aff_sub so TradingView's
 * partner reports show which DailyClose page each click and sale came from.
 */
export function getTradingViewChartUrl(symbol: string, interval: 'D' | 'W' | 'M', placement: string): string {
  const url = new URL('https://www.tradingview.com/chart/');
  url.searchParams.set('symbol', TRADINGVIEW_SYMBOLS[symbol] ?? TRADINGVIEW_SYMBOLS['BTC-USD']);
  url.searchParams.set('interval', interval);
  url.searchParams.set('aff_id', TRADINGVIEW_AFF_ID);
  url.searchParams.set('aff_sub', placement);
  return url.toString();
}
