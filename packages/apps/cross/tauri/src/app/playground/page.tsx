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
  <main className="flex h-dvh max-h-dvh flex-col overflow-hidden px-4 py-4 md:px-6">
    <AppHeader className="mb-3 shrink-0" />

    <WasmGate>
      <PlaygroundTool />
    </WasmGate>
  </main>
);

export default Page;
