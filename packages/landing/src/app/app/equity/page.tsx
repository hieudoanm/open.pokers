import type { Metadata } from 'next';
import type { FC } from 'react';
import Link from 'next/link';
import { PiArrowLeft } from 'react-icons/pi';

import { POKER_TOOLS } from '@/components/poker-tools';
import { WasmGate } from '@/components/poker-tools/shared';

const tool = POKER_TOOLS.find((t) => t.slug === 'equity')!;

export const metadata: Metadata = {
  title: 'Equity simulator',
  description:
    'Run a seeded 10,000-iteration Monte Carlo Texas hold’em equity simulation locally in your browser.',
  alternates: { canonical: '/app/equity/' }
};

const { Component } = tool;

const Page: FC = () => (
  <main className="mx-auto w-full max-w-6xl px-5 py-12">
    <Link
      href="/app/"
      className="text-primary mb-6 inline-flex items-center gap-1.5 text-sm font-semibold"
    >
      <PiArrowLeft className="h-4 w-4" />
      All tools
    </Link>
    <div className="mb-8">
      <h1 className="text-base-content m-0 text-3xl font-bold tracking-tight text-balance md:text-4xl">
        {tool.title}
      </h1>
      <p className="text-base-content/60 mt-3 max-w-2xl">
        {tool.description} The default seed makes the featured 10,000-run
        simulation reproducible.
      </p>
    </div>
    <WasmGate>
      <Component />
    </WasmGate>
  </main>
);

export default Page;
