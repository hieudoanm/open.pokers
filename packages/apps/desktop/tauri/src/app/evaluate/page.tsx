import type { Metadata } from 'next';
import type { FC } from 'react';

import { AppHeader } from '@/components/AppHeader';
import { EvaluateTool } from '@/components/EvaluateTool';
import { WasmGate } from '@/components/WasmGate';

export const metadata: Metadata = {
  title: 'Hand evaluator',
  description:
    'Evaluate the best five-card Texas hold’em hand from 5–7 cards locally in your browser.'
};

const Page: FC = () => (
  <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-8">
    <AppHeader />

    <div className="mb-6">
      <h2 className="text-base-content m-0 text-2xl font-bold tracking-tight text-balance md:text-3xl">
        Hand evaluator
      </h2>
      <p className="text-base-content/60 mt-2 max-w-2xl">
        Pick 5–7 cards and get the best five-card hand with full tie-breakers —
        straights, flushes, full houses, kickers. The same{' '}
        <code>pokers-core</code> Rust engine that powers the CLI runs here as
        WebAssembly — nothing is uploaded.
      </p>
    </div>

    <WasmGate>
      <EvaluateTool />
    </WasmGate>
  </main>
);

export default Page;
