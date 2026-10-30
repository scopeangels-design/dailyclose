import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

// Daily refresh of every cached page and the sitemap, run by the Vercel cron in vercel.json at ~3 AM ET.
// Keeps titles that include ET times correct after daylight saving time changes, and the sitemap current.
// If CRON_SECRET is set in Vercel, Vercel's cron sends it and other callers are refused.
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorized = secret
    ? request.headers.get('authorization') === `Bearer ${secret}`
    : (request.headers.get('user-agent') ?? '').startsWith('vercel-cron');

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  revalidatePath('/', 'layout');
  revalidatePath('/sitemap.xml');
  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}
