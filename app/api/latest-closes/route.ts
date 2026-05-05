import { NextResponse } from 'next/server';
import { getYahooFinanceData } from '@/lib/data';

const noindexHeaders = {
  'X-Robots-Tag': 'noindex, nofollow',
};

// Assets the agent should monitor
const WATCHLIST = [
  { key: 'bitcoin', symbol: 'BTC-USD', isCrypto: true },
  { key: 'ethereum', symbol: 'ETH-USD', isCrypto: true },
  { key: 'solana', symbol: 'SOL-USD', isCrypto: true },
  { key: 'cardano', symbol: 'ADA-USD', isCrypto: true },
  { key: 'xrp', symbol: 'XRP-USD', isCrypto: true },
  { key: 'link', symbol: 'LINK-USD', isCrypto: true },
  { key: 'bnb', symbol: 'BNB-USD', isCrypto: true },
  { key: 'doge', symbol: 'DOGE-USD', isCrypto: true },
  { key: 'spy', symbol: 'SPY', isCrypto: false },
  { key: 'nvda', symbol: 'NVDA', isCrypto: false },
  { key: 'tsla', symbol: 'TSLA', isCrypto: false },
  { key: 'msft', symbol: 'MSFT', isCrypto: false },
  { key: 'aapl', symbol: 'AAPL', isCrypto: false },
  { key: 'googl', symbol: 'GOOGL', isCrypto: false },
  { key: 'amzn', symbol: 'AMZN', isCrypto: false },
  { key: 'meta', symbol: 'META', isCrypto: false },
  { key: 'gold', symbol: 'GC=F', isCrypto: false },
  { key: 'silver', symbol: 'SI=F', isCrypto: false },
  { key: 'vix', symbol: '^VIX', isCrypto: false },
];

export async function GET() {
  try {
    // Fetch all assets in parallel
    const promises = WATCHLIST.map(async (item) => {
      const data = await getYahooFinanceData(item.symbol, item.isCrypto);
      return {
        ...(data ?? {}),
        symbol: item.symbol,
        key: item.key,
        isCrypto: item.isCrypto,
      };
    });
    
    const results = await Promise.all(promises);

    // Format for AI consumption
    const assets = results.map((asset) => {
      const pct = asset.change24h;
      return {
        symbol: asset.symbol,
        key: asset.key,
        name: asset.symbol,
        price: asset.price,
        prevClose: asset.prevClose,
        changePercent: pct,
        sentiment:
          pct != null && pct > 0.5
            ? 'BULLISH SESSION'
            : pct != null && pct < -0.5
              ? 'BEARISH SESSION'
              : 'FLAT',
        isCrypto: asset.isCrypto,
      };
    });

    // Create market summary for AI context
    const btc = assets.find(a => a.key === 'bitcoin');
    const eth = assets.find(a => a.key === 'ethereum');
    const spy = assets.find(a => a.key === 'spy');
    const gold = assets.find(a => a.key === 'gold');

    const formatPrice = (price: number | null | undefined) => 
      price ? price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'N/A';
    
    const formatPercent = (pct: number | null | undefined) => 
      pct ? pct.toFixed(2) : 'N/A';

    const summary = `
MARKET TIMESTAMP: ${new Date().toISOString()}

CRYPTO STATUS:
BTC: $${formatPrice(btc?.price)} (${formatPercent(btc?.changePercent)}%) - ${btc?.sentiment || 'N/A'}
ETH: $${formatPrice(eth?.price)} (${formatPercent(eth?.changePercent)}%) - ${eth?.sentiment || 'N/A'}

STOCKS STATUS:
S&P 500 (SPY): $${formatPrice(spy?.price)} (${formatPercent(spy?.changePercent)}%) - ${spy?.sentiment || 'N/A'}

MACRO:
Gold: $${formatPrice(gold?.price)} (${formatPercent(gold?.changePercent)}%)
    `.trim();

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      summary_text: summary,
      assets: assets
    }, { headers: noindexHeaders });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch market data' }, { status: 500, headers: noindexHeaders });
  }
}
