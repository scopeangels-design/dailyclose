import Link from 'next/link';

const footerGroups = [
  {
    title: 'Popular Daily Closes',
    links: [
      { href: '/bitcoin-daily-close', label: 'Bitcoin Daily Close' },
      { href: '/ethereum-daily-close', label: 'Ethereum Daily Close' },
      { href: '/solana-daily-close', label: 'Solana Daily Close' },
      { href: '/link-daily-close', label: 'Chainlink Daily Close' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { href: '/methodology', label: 'Methodology' },
      { href: '/weekly-close', label: 'Weekly Close' },
      { href: '/monthly-close', label: 'Monthly Close' },
      { href: '/news', label: 'Market News' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/disclaimer', label: 'Disclaimer' },
      { href: '/privacy', label: 'Privacy' },
      { href: '/terms', label: 'Terms' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-12 border-t border-neutral-800 py-8" data-track-section="footer">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4">
        {footerGroups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              {group.title}
            </h2>
            <ul className="space-y-2 text-sm text-neutral-500">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto mt-8 flex max-w-5xl flex-col gap-2 border-t border-neutral-900 px-4 pt-6 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Copyright{' '}
          <span suppressHydrationWarning>{new Date().getFullYear()}</span>{' '}
          DailyClose. All rights reserved.
        </p>
        <Link
          href="https://t.me/DailyCloseBot" data-track="telegram_click"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-white transition-colors"
        >
          Telegram
        </Link>
      </div>
    </footer>
  );
}
