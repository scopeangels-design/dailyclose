export type SessionTheme = 'bullish' | 'bearish' | 'flat';

/**
 * Determine session theme based on current price vs previous close
 */
export function getSessionTheme(currentPrice: number | null, prevClose: number | null): SessionTheme {
  // Default to flat if data is missing
  if (currentPrice === null || prevClose === null || prevClose === 0) {
    return 'flat';
  }

  // Bullish if current price > prevClose * 1.001 (0.10% threshold)
  if (currentPrice > prevClose * 1.001) {
    return 'bullish';
  }

  // Bearish if current price < prevClose * 0.999 (0.10% threshold)
  if (currentPrice < prevClose * 0.999) {
    return 'bearish';
  }

  // Flat otherwise
  return 'flat';
}

/**
 * Get theme classes for border, glow, accent, and chip styling
 */
export function getThemeClasses(theme: SessionTheme): {
  border: string;
  glow: string;
  accent: string;
  chip: string;
} {
  switch (theme) {
    case 'bullish':
      return {
        border: 'border-green-500/30',
        glow: 'bg-gradient-to-br from-green-500/5 via-green-500/3 to-transparent',
        accent: 'text-green-400',
        chip: 'bg-green-500/10 text-green-400 border border-green-500/20',
      };
    case 'bearish':
      return {
        border: 'border-red-500/30',
        glow: 'bg-gradient-to-br from-red-500/5 via-red-500/3 to-transparent',
        accent: 'text-red-400',
        chip: 'bg-red-500/10 text-red-400 border border-red-500/20',
      };
    case 'flat':
      return {
        border: 'border-neutral-700/50',
        glow: 'bg-gradient-to-br from-neutral-500/3 via-neutral-500/2 to-transparent',
        accent: 'text-neutral-400',
        chip: 'bg-neutral-800/50 text-neutral-400 border border-neutral-700/30',
      };
  }
}

