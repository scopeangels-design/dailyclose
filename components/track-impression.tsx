'use client';

import { useEffect, useRef } from 'react';
import { sendGAEvent } from '@next/third-parties/google';

interface TrackImpressionProps {
  event: string;
  section: string;
  item: string;
  children: React.ReactNode;
}

/** Sends a GA event once, the first time at least half of the children are visible on screen. */
export function TrackImpression({ event, section, item, children }: TrackImpressionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          sendGAEvent('event', event, { section, item });
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [event, section, item]);

  return <div ref={ref}>{children}</div>;
}
