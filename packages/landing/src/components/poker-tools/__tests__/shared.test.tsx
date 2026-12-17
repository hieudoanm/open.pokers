import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const wasmMocks = vi.hoisted(() => ({
  init: vi.fn()
}));

vi.mock('@pokers/wasm', () => ({
  default: wasmMocks.init,
  equity: vi.fn(),
  evaluate: vi.fn()
}));

const loadGate = async () => (await import('../shared')).WasmGate;

describe('WasmGate', () => {
  beforeEach(() => {
    vi.resetModules();
    wasmMocks.init.mockReset();
  });

  it('shows a loading state before the engine is ready', () => {
    wasmMocks.init.mockReturnValue(new Promise(() => {}));
    return loadGate().then((WasmGate) => {
      render(
        <WasmGate>
          <p>ready content</p>
        </WasmGate>
      );
      expect(
        screen.getByText('Loading WebAssembly engine…')
      ).toBeInTheDocument();
      expect(screen.queryByText('ready content')).not.toBeInTheDocument();
    });
  });

  it('renders children once the engine initializes', async () => {
    wasmMocks.init.mockResolvedValue(undefined);
    const WasmGate = await loadGate();

    render(
      <WasmGate>
        <p>ready content</p>
      </WasmGate>
    );

    expect(await screen.findByText('ready content')).toBeInTheDocument();
  });

  it('renders initialization failures', async () => {
    wasmMocks.init.mockRejectedValue(new Error('missing wasm'));
    const WasmGate = await loadGate();

    render(
      <WasmGate>
        <p>ready content</p>
      </WasmGate>
    );

    expect(
      await screen.findByText(/Failed to load the WebAssembly engine/)
    ).toHaveTextContent('missing wasm');
    expect(screen.queryByText('ready content')).not.toBeInTheDocument();
  });
});
