'use client';

import { sendGAEvent } from '@next/third-parties/google';

interface TrackedAffiliateLinkProps {
  href: string;
  program: string;
  placement: string;
  className?: string;
  children: React.ReactNode;
}

/** Outbound affiliate link that records an `affiliate_click` event in Google Analytics. */
export function TrackedAffiliateLink({ href, program, placement, className, children }: TrackedAffiliateLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={className}
      onClick={() => sendGAEvent('event', 'affiliate_click', { program, placement })}
    >
      {children}
    </a>
  );
}
