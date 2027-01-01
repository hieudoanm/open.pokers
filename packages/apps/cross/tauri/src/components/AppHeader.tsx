'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { FC } from 'react';

import ThemeToggle from '@/components/ThemeToggle';

const NAV_ITEMS = [
  { href: '/', label: 'Equity' },
  { href: '/evaluate', label: 'Evaluate' },
  { href: '/playground', label: 'Playground' },
];

export const AppHeader: FC<{ className?: string }> = ({
  className = 'mb-8',
}) => {
  const pathname = usePathname();
  return (
    <header
      className={`flex flex-wrap items-center justify-between gap-4 ${className}`}>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- static SVG logo */}
        <img src="/logo.svg" alt="" className="h-8 w-8" />
        <div>
          <h1 className="text-base-content m-0 text-xl font-bold tracking-tight">
            pokers
          </h1>
          <p className="text-base-content/50 m-0 text-xs">
            Monte Carlo equity, locally
          </p>
        </div>
      </div>
      <nav className="flex items-center gap-1" aria-label="Tools">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`btn btn-sm ${
              pathname === item.href
                ? 'btn-primary'
                : 'btn-ghost text-base-content/70'
            }`}>
            {item.label}
          </Link>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
};
