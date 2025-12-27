import { toZonedTime, fromZonedTime } from 'date-fns-tz';
import { addDays, startOfDay, setHours, setMinutes, isWeekend, nextMonday, differenceInSeconds } from 'date-fns';

export type AssetType = 'crypto' | 'stock' | 'forex';

export interface TimerResult {
  targetTime: Date;
  secondsRemaining: number;
  hours: number;
  minutes: number;
  seconds: number;
  isWeekend: boolean;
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
 */
function getStockTargetTime(now: Date): Date {
  const nyTime = toZonedTime(now, 'America/New_York');
  const todayClose = setMinutes(setHours(startOfDay(nyTime), 16), 0);
  
  let targetDate = todayClose;
  
  // If it's a weekend, target next Monday
  if (isWeekend(nyTime)) {
    targetDate = setMinutes(setHours(startOfDay(nextMonday(nyTime)), 16), 0);
  } else {
    const todayCloseUtc = fromZonedTime(todayClose, 'America/New_York');
    if (now >= todayCloseUtc) {
      // If we've passed today's close, target next weekday
      let nextDay = addDays(nyTime, 1);
      while (isWeekend(nextDay)) {
        nextDay = addDays(nextDay, 1);
      }
      targetDate = setMinutes(setHours(startOfDay(nextDay), 16), 0);
    }
  }
  
  return fromZonedTime(targetDate, 'America/New_York');
}

/**
 * Calculate the next target time for forex (17:00 America/New_York, Mon-Fri)
 */
function getForexTargetTime(now: Date): Date {
  const nyTime = toZonedTime(now, 'America/New_York');
  const todayClose = setMinutes(setHours(startOfDay(nyTime), 17), 0);
  
  let targetDate = todayClose;
  
  // If it's a weekend, target next Monday
  if (isWeekend(nyTime)) {
    targetDate = setMinutes(setHours(startOfDay(nextMonday(nyTime)), 17), 0);
  } else {
    const todayCloseUtc = fromZonedTime(todayClose, 'America/New_York');
    if (now >= todayCloseUtc) {
      // If we've passed today's close, target next weekday
      let nextDay = addDays(nyTime, 1);
      while (isWeekend(nextDay)) {
        nextDay = addDays(nextDay, 1);
      }
      targetDate = setMinutes(setHours(startOfDay(nextDay), 17), 0);
    }
  }
  
  return fromZonedTime(targetDate, 'America/New_York');
}

/**
 * Get timer information for an asset type
 */
export function getTimer(assetType: AssetType): TimerResult {
  const now = new Date();
  let targetTime: Date;
  
  switch (assetType) {
    case 'crypto':
      targetTime = getCryptoTargetTime(now);
      break;
    case 'stock':
      targetTime = getStockTargetTime(now);
      break;
    case 'forex':
      targetTime = getForexTargetTime(now);
      break;
    default:
      targetTime = getCryptoTargetTime(now);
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
  };
}

