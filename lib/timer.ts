import { toZonedTime, fromZonedTime } from 'date-fns-tz';
import { addDays, startOfDay, setHours, setMinutes, setSeconds, isWeekend, nextMonday, differenceInSeconds, nextSunday, endOfMonth } from 'date-fns';

export type AssetType = 'crypto' | 'stock' | 'forex';

export interface TimerResult {
  targetTime: Date;
  secondsRemaining: number;
  hours: number;
  minutes: number;
  seconds: number;
  isWeekend: boolean;
  isMarketClosed: boolean;
}

/**
 * Calculate the next target time for crypto (00:00 UTC daily)
 */
function getCryptoTargetTime(now: Date): Date {
  const utcNow = toZonedTime(now, 'UTC');
  const todayMidnight = startOfDay(utcNow);
  const target = setMinutes(setHours(todayMidnight, 0), 0);
  
  // If we've passed midnight UTC today, target tomorrow
  const targetUtc = fromZonedTime(target, 'UTC');
  if (now >= targetUtc) {
    return fromZonedTime(addDays(target, 1), 'UTC');
  }
  
  return targetUtc;
}

/**
 * Calculate the next target time for stocks (16:00 America/New_York, Mon-Fri)
 * Returns both the target time and whether market is currently closed
 */
function getStockTargetTime(now: Date): { targetTime: Date; isMarketClosed: boolean } {
  const nyTime = toZonedTime(now, 'America/New_York');
  const todayOpen = setMinutes(setHours(startOfDay(nyTime), 9), 30); // 9:30 AM
  const todayClose = setMinutes(setHours(startOfDay(nyTime), 16), 0); // 4:00 PM
  
  const todayOpenUtc = fromZonedTime(todayOpen, 'America/New_York');
  const todayCloseUtc = fromZonedTime(todayClose, 'America/New_York');
  
  let targetDate: Date;
  let isMarketClosed = false;
  
  // If it's a weekend, market is closed - target next Monday open
  if (isWeekend(nyTime)) {
    const nextMon = nextMonday(nyTime);
    targetDate = setMinutes(setHours(startOfDay(nextMon), 9), 30);
    isMarketClosed = true;
  } else if (now < todayOpenUtc) {
    // Before market open - target today's open
    targetDate = todayOpen;
    isMarketClosed = true;
  } else if (now >= todayCloseUtc) {
    // After market close - target next weekday open
    let nextDay = addDays(nyTime, 1);
    while (isWeekend(nextDay)) {
      nextDay = addDays(nextDay, 1);
    }
    targetDate = setMinutes(setHours(startOfDay(nextDay), 9), 30);
    isMarketClosed = true;
  } else {
    // Market is open - target today's close
    targetDate = todayClose;
    isMarketClosed = false;
  }
  
  return {
    targetTime: fromZonedTime(targetDate, 'America/New_York'),
    isMarketClosed,
  };
}

/**
 * Calculate the next target time for forex (17:00 America/New_York, Mon-Fri)
 * Returns both the target time and whether market is currently closed
 */
function getForexTargetTime(now: Date): { targetTime: Date; isMarketClosed: boolean } {
  const nyTime = toZonedTime(now, 'America/New_York');
  const todayOpen = setMinutes(setHours(startOfDay(nyTime), 9), 30); // 9:30 AM
  const todayClose = setMinutes(setHours(startOfDay(nyTime), 17), 0); // 5:00 PM
  
  const todayOpenUtc = fromZonedTime(todayOpen, 'America/New_York');
  const todayCloseUtc = fromZonedTime(todayClose, 'America/New_York');
  
  let targetDate: Date;
  let isMarketClosed = false;
  
  // If it's a weekend, market is closed - target next Monday open
  if (isWeekend(nyTime)) {
    const nextMon = nextMonday(nyTime);
    targetDate = setMinutes(setHours(startOfDay(nextMon), 9), 30);
    isMarketClosed = true;
  } else if (now < todayOpenUtc) {
    // Before market open - target today's open
    targetDate = todayOpen;
    isMarketClosed = true;
  } else if (now >= todayCloseUtc) {
    // After market close - target next weekday open
    let nextDay = addDays(nyTime, 1);
    while (isWeekend(nextDay)) {
      nextDay = addDays(nextDay, 1);
    }
    targetDate = setMinutes(setHours(startOfDay(nextDay), 9), 30);
    isMarketClosed = true;
  } else {
    // Market is open - target today's close
    targetDate = todayClose;
    isMarketClosed = false;
  }
  
  return {
    targetTime: fromZonedTime(targetDate, 'America/New_York'),
    isMarketClosed,
  };
}

/**
 * Get timer information for an asset type
 */
export function getTimer(assetType: AssetType): TimerResult {
  const now = new Date();
  let targetTime: Date;
  let isMarketClosed = false;
  
  switch (assetType) {
    case 'crypto':
      targetTime = getCryptoTargetTime(now);
      isMarketClosed = false; // Crypto markets are always open
      break;
    case 'stock': {
      const stockResult = getStockTargetTime(now);
      targetTime = stockResult.targetTime;
      isMarketClosed = stockResult.isMarketClosed;
      break;
    }
    case 'forex': {
      const forexResult = getForexTargetTime(now);
      targetTime = forexResult.targetTime;
      isMarketClosed = forexResult.isMarketClosed;
      break;
    }
    default:
      targetTime = getCryptoTargetTime(now);
      isMarketClosed = false;
  }
  
  const secondsRemaining = Math.max(0, differenceInSeconds(targetTime, now));
  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;
  
  const nyTime = toZonedTime(now, 'America/New_York');
  const isWeekendDay = isWeekend(nyTime);
  
  return {
    targetTime,
    secondsRemaining,
    hours,
    minutes,
    seconds,
    isWeekend: isWeekendDay,
    isMarketClosed,
  };
}

/**
 * Get the next weekly close (Sunday at 23:59:59 UTC)
 */
export function getNextWeeklyClose(): Date {
  const now = new Date();
  const utcNow = toZonedTime(now, 'UTC');
  
  // Get next Sunday
  const nextSun = nextSunday(utcNow);
  
  // Set to 23:59:59 UTC
  const weeklyClose = setSeconds(
    setMinutes(
      setHours(nextSun, 23),
      59
    ),
    59
  );
  
  // If today is Sunday and we've passed 23:59:59, get next Sunday
  const weeklyCloseUtc = fromZonedTime(weeklyClose, 'UTC');
  if (now >= weeklyCloseUtc) {
    const nextWeekSun = nextSunday(addDays(utcNow, 1));
    return fromZonedTime(
      setSeconds(
        setMinutes(
          setHours(nextWeekSun, 23),
          59
        ),
        59
      ),
      'UTC'
    );
  }
  
  return weeklyCloseUtc;
}

/**
 * Get the next monthly close (last second of current month, UTC)
 */
export function getNextMonthlyClose(): Date {
  const now = new Date();
  const utcNow = toZonedTime(now, 'UTC');
  
  // Get end of current month
  const monthEnd = endOfMonth(utcNow);
  
  // Set to 23:59:59 UTC
  const monthlyClose = setSeconds(
    setMinutes(
      setHours(monthEnd, 23),
      59
    ),
    59
  );
  
  const monthlyCloseUtc = fromZonedTime(monthlyClose, 'UTC');
  
  // If we've passed the end of this month, get next month's end
  if (now >= monthlyCloseUtc) {
    const nextMonth = addDays(monthEnd, 1);
    const nextMonthEnd = endOfMonth(nextMonth);
    return fromZonedTime(
      setSeconds(
        setMinutes(
          setHours(nextMonthEnd, 23),
          59
        ),
        59
      ),
      'UTC'
    );
  }
  
  return monthlyCloseUtc;
}

