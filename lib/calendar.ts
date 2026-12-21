// Recurring "Bitcoin weekly close" calendar event, as an .ics file and a Google Calendar link.
// Pinned to UTC, so calendars show it at 7 PM ET in winter and 8 PM ET in summer, like the real close.

const PAGE_URL = 'https://dailyclose.com/weekly-close';
const TITLE = 'Bitcoin weekly close (00:00 UTC)';
const DETAILS = `The Bitcoin and crypto weekly candle closes at 00:00 UTC Monday. Countdown, last week's close and this week so far: ${PAGE_URL}`;
const EVENT_MINUTES = 15;
const REMINDER_MINUTES = 15;

// 20261228T000000Z
function icsTime(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

// RFC 5545 text escaping
function escapeText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

// RFC 5545 lines are at most 75 octets; longer ones continue on lines starting with a space.
function fold(line: string): string {
  const parts: string[] = [];
  let rest = line;
  while (rest.length > 75) {
    parts.push(rest.slice(0, 75));
    rest = ` ${rest.slice(75)}`;
  }
  parts.push(rest);
  return parts.join('\r\n');
}

/** .ics calendar with one weekly event starting at `firstClose` (a Monday 00:00 UTC). */
export function buildWeeklyCloseIcs(firstClose: Date, now: Date = new Date()): string {
  const end = new Date(firstClose.getTime() + EVENT_MINUTES * 60_000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DailyClose//Weekly Close//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:btc-weekly-close@dailyclose.com',
    `DTSTAMP:${icsTime(now)}`,
    `DTSTART:${icsTime(firstClose)}`,
    `DTEND:${icsTime(end)}`,
    'RRULE:FREQ=WEEKLY',
    `SUMMARY:${escapeText(TITLE)}`,
    `DESCRIPTION:${escapeText(DETAILS)}`,
    `URL:${PAGE_URL}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(`Bitcoin weekly close in ${REMINDER_MINUTES} minutes`)}`,
    `TRIGGER:-PT${REMINDER_MINUTES}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Google Calendar "add event" link for the same weekly event. */
export function googleCalendarUrl(firstClose: Date): string {
  const end = new Date(firstClose.getTime() + EVENT_MINUTES * 60_000);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: TITLE,
    dates: `${icsTime(firstClose)}/${icsTime(end)}`,
    recur: 'RRULE:FREQ=WEEKLY',
    details: DETAILS,
    ctz: 'UTC',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
