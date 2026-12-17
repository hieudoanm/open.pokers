'use client';

import { useEffect, useState } from 'react';
import type { FC, ReactNode } from 'react';

import { ensureWasm, errorMessage } from '@/app/app/shared';

export const WasmGate: FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    ensureWasm()
      .then(() => setState('ready'))
      .catch((e) => {
        setError(errorMessage(e));
        setState('error');
      });
  }, []);

  if (state === 'error') {
    return (
      <div className="alert alert-error text-sm">
        Failed to load the WebAssembly engine: {error}
      </div>
    );
  }
  if (state !== 'ready') {
    return (
      <div className="flex items-center gap-3 text-sm">
        <span className="loading loading-spinner loading-sm" />
        Loading WebAssembly engine…
      </div>
    );
  }
  return <>{children}</>;
};
