import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { WasmGate } from '@/components/WasmGate';

const ensureWasmMock = vi.fn();

vi.mock('@/lib/wasm', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/wasm')>();
  return { ...actual, ensureWasm: () => ensureWasmMock() };
});

describe('WasmGate', () => {
  it('shows a loading state then renders children', async () => {
    ensureWasmMock.mockResolvedValue(undefined);
    render(
      <WasmGate>
        <div>tool content</div>
      </WasmGate>
    );
    expect(screen.getByText(/Loading WebAssembly engine/)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText('tool content')).toBeInTheDocument()
    );
  });

  it('shows an error when wasm init fails', async () => {
    ensureWasmMock.mockRejectedValue(new Error('boom'));
    render(
      <WasmGate>
        <div>tool content</div>
      </WasmGate>
    );
    await waitFor(() =>
      expect(screen.getByText(/Failed to load the WebAssembly engine/)).toBeInTheDocument()
    );
    expect(screen.getByText(/boom/)).toBeInTheDocument();
    expect(screen.queryByText('tool content')).not.toBeInTheDocument();
  });
});
