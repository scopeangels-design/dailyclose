import { toZonedTime, fromZonedTime } from 'date-fns-tz';
import { addDays, startOfDay, setHours, setMinutes, setSeconds, isWeekend, nextMonday, differenceInSeconds, nextSunday, endOfMonth, getDay, nextFriday, previousFriday, format } from 'date-fns';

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
 * Format target time as a short string like 'Fri 16:00 ET' or 'Sun 23:59 UTC'
 * @param date - The target date to format
 * @param timezone - The timezone to format in ('UTC' or 'America/New_York')
 * @param showDate - If true, includes month and day (e.g., 'Jan 31, 16:00 ET'). If false, shows day of week (e.g., 'Fri 16:00 ET')
 */
export function formatTargetTime(date: Date, timezone: string, showDate: boolean = false): string {
  const zonedDate = toZonedTime(date, timezone);
  
  // Determine timezone abbreviation
  let tzAbbr: string;
  if (timezone === 'America/New_York') {
    tzAbbr = 'ET';
  } else if (timezone === 'UTC') {
    tzAbbr = 'UTC';
  } else {
    // Fallback: use the timezone name
    tzAbbr = timezone;
  }
  
  if (showDate) {
    // Format with month and day: 'MMM d, HH:mm z' (e.g., 'Jan 31, 16:00 ET')
    const datePart = format(zonedDate, 'MMM d'); // Month abbreviation and day
    const time = format(zonedDate, 'HH:mm'); // 24-hour format
    return `${datePart}, ${time} ${tzAbbr}`;
  } else {
    // Format with day of week: 'EEE HH:mm z' (e.g., 'Fri 16:00 ET')
    const dayName = format(zonedDate, 'EEE'); // Short day name (Mon, Tue, etc.)
    const time = format(zonedDate, 'HH:mm'); // 24-hour format
    return `${dayName} ${time} ${tzAbbr}`;
  }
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
 * Get the next weekly close (asset-specific)
 * - crypto: Next Sunday at 23:59:59 UTC
 * - stock: Next Friday at 16:00 ET (America/New_York)
 * - forex: Next Friday at 17:00 ET (America/New_York)
 */
export function getNextWeeklyClose(assetType: AssetType = 'crypto'): Date {
  const now = new Date();
  
  if (assetType === 'stock') {
    // Stock: Next Friday at 16:00 ET
    const nyTime = toZonedTime(now, 'America/New_York');
    const nyDate = startOfDay(nyTime);
    const dayOfWeek = getDay(nyTime); // 0 = Sunday, 1 = Monday, ..., 5 = Friday, 6 = Saturday
    
    let targetFriday: Date;
    if (dayOfWeek === 5) {
      // Today is Friday - check if we've passed 16:00 ET
      const todayClose = setMinutes(setHours(nyDate, 16), 0);
      const todayCloseUtc = fromZonedTime(todayClose, 'America/New_York');
      if (now >= todayCloseUtc) {
        // Already passed today's close, get next Friday
        targetFriday = nextFriday(nyDate);
      } else {
        // Use today's close
        targetFriday = nyDate;
      }
    } else {
      // Get next Friday
      targetFriday = nextFriday(nyDate);
    }
    
    const fridayClose = setMinutes(setHours(startOfDay(targetFriday), 16), 0);
    return fromZonedTime(fridayClose, 'America/New_York');
  } else if (assetType === 'forex') {
    // Forex: Next Friday at 17:00 ET
    const nyTime = toZonedTime(now, 'America/New_York');
    const nyDate = startOfDay(nyTime);
    const dayOfWeek = getDay(nyTime);
    
    let targetFriday: Date;
    if (dayOfWeek === 5) {
      // Today is Friday - check if we've passed 17:00 ET
      const todayClose = setMinutes(setHours(nyDate, 17), 0);
      const todayCloseUtc = fromZonedTime(todayClose, 'America/New_York');
      if (now >= todayCloseUtc) {
        // Already passed today's close, get next Friday
        targetFriday = nextFriday(nyDate);
      } else {
        // Use today's close
        targetFriday = nyDate;
      }
    } else {
      // Get next Friday
      targetFriday = nextFriday(nyDate);
    }
    
    const fridayClose = setMinutes(setHours(startOfDay(targetFriday), 17), 0);
    return fromZonedTime(fridayClose, 'America/New_York');
  } else {
    // Crypto: Next Sunday at 23:59:59 UTC
    const utcNow = toZonedTime(now, 'UTC');
    const dayOfWeek = getDay(utcNow);
    
    let targetSunday: Date;
    if (dayOfWeek === 0) {
      // Today is Sunday - check if we've passed 23:59:59
      const todayEnd = setSeconds(
        setMinutes(setHours(startOfDay(utcNow), 23), 59),
        59
      );
      const todayEndUtc = fromZonedTime(todayEnd, 'UTC');
      if (now >= todayEndUtc) {
        // Already passed today's end, get next Sunday
        targetSunday = nextSunday(addDays(utcNow, 1));
      } else {
        // Use today
        targetSunday = startOfDay(utcNow);
      }
    } else {
      // Get next Sunday
      targetSunday = startOfDay(nextSunday(utcNow));
    }
    
    const sundayEnd = setSeconds(
      setMinutes(setHours(targetSunday, 23), 59),
      59
    );
    return fromZonedTime(sundayEnd, 'UTC');
  }
}

/**
 * Get the next monthly close (asset-specific)
 * - crypto: Last day of month at 23:59:59 UTC
 * - stock: Last business day of month at 16:00 ET (America/New_York)
 * - forex: Last business day of month at 17:00 ET (America/New_York)
 */
export function getNextMonthlyClose(assetType: AssetType = 'crypto'): Date {
  const now = new Date();
  
  if (assetType === 'stock') {
    // Stock: Last business day of month at 16:00 ET
    const nyTime = toZonedTime(now, 'America/New_York');
    const nyDate = startOfDay(nyTime);
    
    // Get end of current month in NY timezone
    const monthEnd = endOfMonth(nyDate);
    const monthEndDay = getDay(monthEnd); // 0 = Sunday, 6 = Saturday
    
    // Find last business day (Friday = 5)
    let lastBusinessDay: Date;
    if (monthEndDay === 0) {
      // Month ends on Sunday, go back 2 days to Friday
      lastBusinessDay = addDays(monthEnd, -2);
    } else if (monthEndDay === 6) {
      // Month ends on Saturday, go back 1 day to Friday
      lastBusinessDay = addDays(monthEnd, -1);
    } else {
      // Month ends on a weekday, use that day
      lastBusinessDay = monthEnd;
    }
    
    const monthlyClose = setMinutes(setHours(startOfDay(lastBusinessDay), 16), 0);
    const monthlyCloseUtc = fromZonedTime(monthlyClose, 'America/New_York');
    
    // If we've passed this month's close, get next month's last business day
    if (now >= monthlyCloseUtc) {
      const nextMonth = addDays(monthEnd, 1);
      const nextMonthEnd = endOfMonth(nextMonth);
      const nextMonthEndDay = getDay(nextMonthEnd);
      
      let nextLastBusinessDay: Date;
      if (nextMonthEndDay === 0) {
        nextLastBusinessDay = addDays(nextMonthEnd, -2);
      } else if (nextMonthEndDay === 6) {
        nextLastBusinessDay = addDays(nextMonthEnd, -1);
      } else {
        nextLastBusinessDay = nextMonthEnd;
      }
      
      const nextMonthlyClose = setMinutes(setHours(startOfDay(nextLastBusinessDay), 16), 0);
      return fromZonedTime(nextMonthlyClose, 'America/New_York');
    }
    
    return monthlyCloseUtc;
  } else if (assetType === 'forex') {
    // Forex: Last business day of month at 17:00 ET
    const nyTime = toZonedTime(now, 'America/New_York');
    const nyDate = startOfDay(nyTime);
    
    // Get end of current month in NY timezone
    const monthEnd = endOfMonth(nyDate);
    const monthEndDay = getDay(monthEnd);
    
    // Find last business day (Friday = 5)
    let lastBusinessDay: Date;
    if (monthEndDay === 0) {
      // Month ends on Sunday, go back 2 days to Friday
      lastBusinessDay = addDays(monthEnd, -2);
    } else if (monthEndDay === 6) {
      // Month ends on Saturday, go back 1 day to Friday
      lastBusinessDay = addDays(monthEnd, -1);
    } else {
      // Month ends on a weekday, use that day
      lastBusinessDay = monthEnd;
    }
    
    const monthlyClose = setMinutes(setHours(startOfDay(lastBusinessDay), 17), 0);
    const monthlyCloseUtc = fromZonedTime(monthlyClose, 'America/New_York');
    
    // If we've passed this month's close, get next month's last business day
    if (now >= monthlyCloseUtc) {
      const nextMonth = addDays(monthEnd, 1);
      const nextMonthEnd = endOfMonth(nextMonth);
      const nextMonthEndDay = getDay(nextMonthEnd);
      
      let nextLastBusinessDay: Date;
      if (nextMonthEndDay === 0) {
        nextLastBusinessDay = addDays(nextMonthEnd, -2);
      } else if (nextMonthEndDay === 6) {
        nextLastBusinessDay = addDays(nextMonthEnd, -1);
      } else {
        nextLastBusinessDay = nextMonthEnd;
      }
      
      const nextMonthlyClose = setMinutes(setHours(startOfDay(nextLastBusinessDay), 17), 0);
      return fromZonedTime(nextMonthlyClose, 'America/New_York');
    }
    
    return monthlyCloseUtc;
  } else {
    // Crypto: Last day of month at 23:59:59 UTC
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
}

/**
 * Market status result
 */
export interface MarketStatus {
  status: 'OPEN' | 'CLOSED';
  label: string;
  target: Date;
}

/**
 * Get market status for stock (SPY/NYSE) or DXY
 * Time zone: America/New_York (ET)
 */
export function getMarketStatus(type: 'stock' | 'dxy'): MarketStatus {
  const now = new Date();
  const nyTime = toZonedTime(now, 'America/New_York');
  const nyDate = startOfDay(nyTime);
  const dayOfWeek = getDay(nyTime); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

  if (type === 'stock') {
    // STOCK (SPY / NYSE regular session)
    // Open window: Mon-Fri, 09:30 ET to 16:00 ET
    const todayOpen = setMinutes(setHours(nyDate, 9), 30);
    const todayClose = setMinutes(setHours(nyDate, 16), 0);
    
    const todayOpenUtc = fromZonedTime(todayOpen, 'America/New_York');
    const todayCloseUtc = fromZonedTime(todayClose, 'America/New_York');
    
    // Check if market is open (Mon-Fri, between 09:30 and 16:00 ET)
    const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5; // Monday = 1, Friday = 5
    const isDuringHours = now >= todayOpenUtc && now < todayCloseUtc;
    
    if (isWeekday && isDuringHours) {
      // Market is OPEN
      return {
        status: 'OPEN',
        label: 'Time until Close',
        target: todayCloseUtc,
      };
    } else {
      // Market is CLOSED - find next open
      let nextOpen: Date;
      
      if (isWeekday && now < todayOpenUtc) {
        // Weekday before 09:30 -> today 09:30
        nextOpen = todayOpenUtc;
      } else {
        // After 16:00 or weekend -> next business day 09:30
        let nextDay = addDays(nyDate, 1);
        while (isWeekend(nextDay)) {
          nextDay = addDays(nextDay, 1);
        }
        const nextOpenDate = setMinutes(setHours(startOfDay(nextDay), 9), 30);
        nextOpen = fromZonedTime(nextOpenDate, 'America/New_York');
      }
      
      return {
        status: 'CLOSED',
        label: 'Time until Open',
        target: nextOpen,
      };
    }
  } else {
    // DXY session (FX-style weekly session)
    // Opens: Sunday 17:00 ET
    // Closes: Friday 17:00 ET
    
    // Find the most recent Sunday 17:00 ET
    let sessionStart = nyDate;
    while (getDay(sessionStart) !== 0) {
      sessionStart = addDays(sessionStart, -1);
    }
    const sessionStartTime = fromZonedTime(
      setMinutes(setHours(sessionStart, 17), 0),
      'America/New_York'
    );
    
    // Find the Friday 17:00 ET for this week's session
    let sessionEnd = sessionStart;
    while (getDay(sessionEnd) !== 5) {
      sessionEnd = addDays(sessionEnd, 1);
    }
    const sessionEndTime = fromZonedTime(
      setMinutes(setHours(sessionEnd, 17), 0),
      'America/New_York'
    );
    
    // Check if we're in the current session window
    const isInSession = now >= sessionStartTime && now < sessionEndTime;
    
    if (isInSession) {
      // Market is OPEN - target this week's Friday close
      return {
        status: 'OPEN',
        label: 'Time until Close',
        target: sessionEndTime,
      };
    } else {
      // Market is CLOSED - find next Sunday 17:00 ET
      let nextSunday = nyDate;
      if (dayOfWeek === 0) {
        // Today is Sunday
        const todaySundayOpen = fromZonedTime(
          setMinutes(setHours(nyDate, 17), 0),
          'America/New_York'
        );
        if (now >= todaySundayOpen) {
          // Already passed today's open, get next Sunday
          nextSunday = addDays(nyDate, 7);
        }
        // else: use today's open (before 17:00)
      } else {
        // Find next Sunday
        while (getDay(nextSunday) !== 0) {
          nextSunday = addDays(nextSunday, 1);
        }
      }
      
      const nextSundayOpen = fromZonedTime(
        setMinutes(setHours(nextSunday, 17), 0),
        'America/New_York'
      );
      
      return {
        status: 'CLOSED',
        label: 'Time until Open',
        target: nextSundayOpen,
      };
    }
  }
}

