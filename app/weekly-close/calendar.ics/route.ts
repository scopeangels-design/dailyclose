import { buildWeeklyCloseIcs } from '@/lib/calendar';
import { getNextCryptoClose } from '@/lib/timer';

// Pre-rendered and refreshed weekly, so downloads cost no function time. The event repeats weekly from its
// first date, so a file built a few days earlier is still correct.
export const dynamic = 'force-static';
export const revalidate = 604800;

export function GET() {
  return new Response(buildWeeklyCloseIcs(getNextCryptoClose('weekly')), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="bitcoin-weekly-close.ics"',
      'X-Robots-Tag': 'noindex',
    },
  });
}
