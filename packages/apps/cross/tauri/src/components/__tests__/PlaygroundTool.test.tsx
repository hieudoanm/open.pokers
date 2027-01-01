import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { initSync } from '@open-pokers/wasm';

import { PlaygroundTool } from '@/components/PlaygroundTool';

initSync({
  module: readFileSync(
    join(
      process.cwd(),
      'node_modules/@open-pokers/wasm/pkg/pokers_wasm_bg.wasm'
    )
  ),
});

const removeComputer = () =>
  fireEvent.click(
    screen.getByRole('button', { name: 'Remove computer player' })
  );

const addComputer = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Add computer player' }));

const openTableInfo = () =>
  fireEvent.click(
    screen.getByRole('button', { name: 'Open table information' })
  );

const closeTableInfo = () =>
  fireEvent.click(
    screen.getByRole('button', { name: 'Close table information' })
  );

describe('PlaygroundTool', () => {
  it('renders a four-player table by default with ten fixed seats', () => {
    render(<PlaygroundTool seed={2} />);

    expect(
      screen.getByRole('button', { name: 'Remove computer player' })
    ).toBeEnabled();
    expect(
      screen.getByRole('button', { name: 'Add computer player' })
    ).toBeEnabled();
    expect(screen.getByText('4/10 players')).toBeInTheDocument();
    expect(screen.getByText('Computer 1')).toBeInTheDocument();
    expect(screen.getByText('Computer 3')).toBeInTheDocument();
    expect(screen.getAllByText('Empty seat')).toHaveLength(6);
    expect(
      screen.getByText('Waiting for the computer players.')
    ).toBeInTheDocument();

    openTableInfo();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Fixed limit')).toBeInTheDocument();
    expect(screen.getByText('10/20')).toBeInTheDocument();
    expect(screen.getByText('Hand log')).toBeInTheDocument();
  });

  it('adds computers one seat at a time up to a ten-player table', () => {
    render(<PlaygroundTool seed={2} />);

    for (let index = 0; index < 6; index += 1) addComputer();

    expect(screen.getByText('10/10 players')).toBeInTheDocument();
    expect(screen.getByText('Computer 9')).toBeInTheDocument();
    expect(screen.queryByText('Empty seat')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add computer player' })
    ).toBeDisabled();
  });

  it('removes computers one seat at a time and lets the user call heads-up', () => {
    render(<PlaygroundTool seed={2} />);

    removeComputer();
    removeComputer();
    expect(screen.getByText('2/10 players')).toBeInTheDocument();
    expect(screen.getAllByText('Empty seat')).toHaveLength(8);
    expect(
      screen.getByRole('button', { name: 'Remove computer player' })
    ).toBeDisabled();

    const call = screen.getByRole('button', { name: 'Call 10' });
    expect(call).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Raise to 40' })).toBeEnabled();
    fireEvent.click(call);

    openTableInfo();
    expect(screen.getAllByText('You call 10.').length).toBeGreaterThan(0);
    closeTableInfo();
    expect(
      screen.getByText('Waiting for the computer players.')
    ).toBeInTheDocument();
  });

  it('lets the user fold and then deal the next hand', () => {
    render(<PlaygroundTool seed={2} />);

    removeComputer();
    removeComputer();
    fireEvent.click(screen.getByRole('button', { name: 'Fold' }));

    openTableInfo();
    expect(screen.getAllByText(/Computer 1 wins 30/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/uncontested/)[0]).toBeInTheDocument();
    closeTableInfo();

    fireEvent.click(screen.getByRole('button', { name: /Deal next hand/ }));
    expect(screen.getByText('hand 2')).toBeInTheDocument();
    expect(
      screen.getByText('Waiting for the computer players.')
    ).toBeInTheDocument();
  });
});
