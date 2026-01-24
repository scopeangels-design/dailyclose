import Link from 'next/link';

export function Footer() {
  return (
    <footer className="py-8 border-t border-neutral-800 mt-12 text-center">
      <p className="text-neutral-500 text-sm mb-2">
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> DailyClose. All rights reserved.
      </p>
      <div className="text-neutral-500 text-sm">
        <Link
          href="/methodology"
          className="hover:text-white transition-colors"
        >
          Methodology
        </Link>
        {' · '}
        <Link
          href="https://t.me/DailyCloseBot"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-white transition-colors"
        >
          Telegram
        </Link>
        {' · '}
        <Link
          href="mailto:admin@dailyclose.com"
          className="hover:text-white transition-colors"
        >
          Contact
        </Link>
      </div>
    </footer>
  );
}

