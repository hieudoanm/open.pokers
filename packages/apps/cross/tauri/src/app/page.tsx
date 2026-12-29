import type { Metadata } from 'next';
import type { FC } from 'react';

import { AppHeader } from '@/components/AppHeader';
import { EquityTool } from '@/components/EquityTool';
import { WasmGate } from '@/components/WasmGate';

export const metadata: Metadata = {
  title: 'Equity simulator',
  description:
    'Run a seeded Monte Carlo Texas hold’em equity simulation locally in your browser.'
};

const Page: FC = () => (
  <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-8">
    <AppHeader />

    <div className="mb-6">
      <h2 className="text-base-content m-0 text-2xl font-bold tracking-tight text-balance md:text-3xl">
        Equity simulator
      </h2>
      <p className="text-base-content/60 mt-2 max-w-2xl">
        Monte Carlo Texas hold’em equity for hero cards, optional board cards
        and one to nine opponents. The same{' '}
        <code>pokers-core</code> Rust engine that powers the CLI runs here as
        WebAssembly — nothing is uploaded.
      </p>
    </div>

    <WasmGate>
      <EquityTool />
    </WasmGate>
  </main>
);

export default Page;
