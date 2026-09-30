'use client';

import { useEffect } from 'react';
import { sendGAEvent } from '@next/third-parties/google';

/**
 * Site-wide click tracking for Google Analytics, via one document listener:
 * - Elements with data-track="event_name" send that event, with `item` from data-track-item.
 * - Any other internal link sends `internal_link_click` with the link path as `item`.
 * Every event also gets `section` from the nearest data-track-section ancestor.
 * Capture phase so clicks are seen even when a handler stops propagation (e.g. the share button).
 */
export function AnalyticsTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const section = target.closest<HTMLElement>('[data-track-section]')?.dataset.trackSection ?? 'page';
      const tracked = target.closest<HTMLElement>('[data-track]');
      if (tracked?.dataset.track) {
        sendGAEvent('event', tracked.dataset.track, { section, item: tracked.dataset.trackItem ?? '' });
        return;
      }

      const link = target.closest('a[href]');
      if (link instanceof HTMLAnchorElement && link.origin === window.location.origin) {
        sendGAEvent('event', 'internal_link_click', { section, item: `${link.pathname}${link.hash}` });
      }
    };

    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
