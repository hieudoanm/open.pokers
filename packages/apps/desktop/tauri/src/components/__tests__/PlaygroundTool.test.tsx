import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { initSync } from '@open-pokers/wasm';

import { PlaygroundTool } from '@/components/PlaygroundTool';

initSync({
  module: readFileSync(
    join(process.cwd(), 'node_modules/@open-pokers/wasm/pkg/pokers_wasm_bg.wasm')
  ),
});

describe('PlaygroundTool', () => {
  it('renders a four-player table by default with one to nine computer choices', () => {
    render(<PlaygroundTool seed={2} />);

    const select = screen.getByLabelText(
      'Computer players'
    ) as HTMLSelectElement;
    expect(select.value).toBe('3');
    expect(select.options).toHaveLength(9);
    expect(select.options[0].value).toBe('1');
    expect(select.options[8].value).toBe('9');
    expect(screen.getByText('4/10 players')).toBeInTheDocument();
    expect(screen.getByText('Computer 1')).toBeInTheDocument();
    expect(screen.getByText('Computer 3')).toBeInTheDocument();
    expect(screen.getByText('fixed limit 10/20')).toBeInTheDocument();
    expect(
      screen.getByText('Waiting for the computer players.')
    ).toBeInTheDocument();
  });

  it('supports the maximum table of nine computers plus the user', () => {
    render(<PlaygroundTool seed={2} />);

    fireEvent.change(screen.getByLabelText('Computer players'), {
      target: { value: '9' },
    });

    expect(screen.getByText('10/10 players')).toBeInTheDocument();
    expect(screen.getByText('Computer 9')).toBeInTheDocument();
  });

  it('lets the user call in a heads-up hand', () => {
    render(<PlaygroundTool seed={2} />);

    fireEvent.change(screen.getByLabelText('Computer players'), {
      target: { value: '1' },
    });
    expect(screen.getByText('2/10 players')).toBeInTheDocument();

    const call = screen.getByRole('button', { name: 'Call 10' });
    expect(call).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Raise to 40' })).toBeEnabled();
    fireEvent.click(call);

    expect(screen.getAllByText('You call 10.').length).toBeGreaterThan(0);
    expect(
      screen.getByText('Waiting for the computer players.')
    ).toBeInTheDocument();
  });

  it('lets the user fold and then deal the next hand', () => {
    render(<PlaygroundTool seed={2} />);

    fireEvent.change(screen.getByLabelText('Computer players'), {
      target: { value: '1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Fold' }));

    expect(screen.getAllByText(/Computer 1 wins 30/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/uncontested/)[0]).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Deal next hand/ }));
    expect(screen.getByText('hand 2')).toBeInTheDocument();
    expect(
      screen.getByText('Waiting for the computer players.')
    ).toBeInTheDocument();
  });
});
