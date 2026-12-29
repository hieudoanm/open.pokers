import type { Metadata } from 'next';
import type { FC } from 'react';

import { AppHeader } from '@/components/AppHeader';
import { PlaygroundTool } from '@/components/PlaygroundTool';
import { WasmGate } from '@/components/WasmGate';

export const metadata: Metadata = {
  title: 'Playground',
  description:
    'Play a fixed-limit Texas hold’em hand against computer players — the pokers-core engine evaluates every showdown locally in your browser.',
};

const Page: FC = () => (
  <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-8">
    <AppHeader />

    <div className="mb-6">
      <h2 className="text-base-content m-0 text-2xl font-bold tracking-tight text-balance md:text-3xl">
        Playground
      </h2>
      <p className="text-base-content/60 mt-2 max-w-2xl">
        A fixed-limit 10/20 table against one to nine computer players. The{' '}
        <code>pokers-core</code> Rust engine — compiled to WebAssembly —
        evaluates every showdown locally; nothing is uploaded.
      </p>
    </div>

    <WasmGate>
      <PlaygroundTool />
    </WasmGate>
  </main>
);

export default Page;
