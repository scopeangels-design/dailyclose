import Link from 'next/link';
import { Clock } from 'lucide-react';

interface LogoProps {
  className?: string;
}

export function Logo({ className = '' }: LogoProps) {
  return (
    <Link href="/" className={`flex items-center gap-2 hover:opacity-80 transition-opacity ${className}`}>
      {/* Icon */}
      <Clock className="w-5 h-5 md:w-6 md:h-6 text-blue-500 flex-shrink-0" />
      
      {/* Wordmark + Sublabel */}
      <div className="flex flex-col">
        <span className="text-xl md:text-2xl font-bold text-white tracking-tight leading-tight">
          DailyClose
        </span>
        <span className="text-xs md:text-sm text-neutral-400 leading-tight">
          Your Source for Crypto and Global Market Closes
        </span>
      </div>
    </Link>
  );
}

