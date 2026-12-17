import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { equity } from '@pokers/wasm';

import type { EquityResult } from '@/app/app/shared';
import { EquityTool } from '../equity';

vi.mock('@pokers/wasm', () => ({
  default: vi.fn(),
  equity: vi.fn(),
  evaluate: vi.fn()
}));

const equityMock = vi.mocked(equity);

const RESULT: EquityResult = {
  iterations: 10_000,
  opponents: 1,
  seed: 7,
  hero: ['As', 'Ah'],
  board: [],
  wins: 8_479,
  ties: 5,
  losses: 1_516,
  win_rate: 84.79,
  tie_rate: 0.05,
  loss_rate: 15.16,
  equity: 84.795,
  hand_categories: [
    { category: 'high_card', count: 2_923, rate: 29.23 },
    { category: 'one_pair', count: 4_106, rate: 41.06 },
    { category: 'straight_flush', count: 0, rate: 0 }
  ]
};

const submit = () => {
  fireEvent.click(
    screen.getByRole('button', { name: /Run 10,000 simulations/ })
  );
};

describe('EquityTool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    equityMock.mockReturnValue(JSON.stringify(RESULT));
  });

  it('renders rank and suit select pairs, card images and the empty state', () => {
    render(<EquityTool />);

    expect(screen.getByLabelText('Hero card 1 rank')).toHaveValue('A');
    expect(screen.getByLabelText('Hero card 1 suit')).toHaveValue('s');
    expect(screen.getByLabelText('Hero card 2 rank')).toHaveValue('A');
    expect(screen.getByLabelText('Hero card 2 suit')).toHaveValue('h');
    expect(screen.getByLabelText('Flop 1 rank')).toHaveValue('');
    expect(screen.getByLabelText('River suit')).toHaveValue('');
    expect(screen.getByLabelText('Opponents')).toHaveValue('1');
    expect(screen.getByLabelText('Iterations')).toHaveValue('10000');
    expect(screen.getByLabelText('Seed')).toHaveValue('7');
    expect(screen.getAllByAltText('As').length).toBeGreaterThan(0);
    expect(screen.getAllByAltText('Ah').length).toBeGreaterThan(0);
    expect(
      screen.getByText(/Choose hero cards and run the simulation/)
    ).toBeInTheDocument();
  });

  it('runs a simulation and renders equity, outcome meters and hand categories', async () => {
    render(<EquityTool />);

    submit();

    expect(
      await screen.findByText('10,000 iterations · seed 7')
    ).toBeInTheDocument();
    expect(screen.getByText('84.80%')).toBeInTheDocument();
    expect(screen.getByText('Win')).toBeInTheDocument();
    expect(screen.getByText('Tie')).toBeInTheDocument();
    expect(screen.getByText('Loss')).toBeInTheDocument();
    expect(screen.getByText('one pair')).toBeInTheDocument();
    expect(screen.getByText('41.06% (4106)')).toBeInTheDocument();
    expect(screen.queryByText('straight flush')).not.toBeInTheDocument();
    expect(screen.getByText('Raw JSON')).toBeInTheDocument();
    expect(equityMock).toHaveBeenCalledWith('As Ah', '', 1, 10_000, BigInt(7));
  });

  it('passes selected cards, opponent count, iterations and a random seed to wasm', async () => {
    render(<EquityTool />);

    fireEvent.change(screen.getByLabelText('Hero card 1 rank'), {
      target: { value: 'K' }
    });
    fireEvent.change(screen.getByLabelText('Hero card 1 suit'), {
      target: { value: 'h' }
    });
    fireEvent.change(screen.getByLabelText('Flop 1 rank'), {
      target: { value: 'Q' }
    });
    fireEvent.change(screen.getByLabelText('Flop 1 suit'), {
      target: { value: 'h' }
    });
    fireEvent.change(screen.getByLabelText('Flop 2 rank'), {
      target: { value: 'J' }
    });
    fireEvent.change(screen.getByLabelText('Flop 2 suit'), {
      target: { value: 'h' }
    });
    fireEvent.change(screen.getByLabelText('Flop 3 rank'), {
      target: { value: '2' }
    });
    fireEvent.change(screen.getByLabelText('Flop 3 suit'), {
      target: { value: 'c' }
    });
    fireEvent.change(screen.getByLabelText('Opponents'), {
      target: { value: '3' }
    });
    fireEvent.change(screen.getByLabelText('Iterations'), {
      target: { value: '1000' }
    });
    fireEvent.change(screen.getByLabelText('Seed'), { target: { value: '' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Run 1,000 simulations/ })
    );

    await waitFor(() => expect(equityMock).toHaveBeenCalled());
    expect(equityMock).toHaveBeenCalledWith(
      'Kh Ah',
      'Qh Jh 2c',
      3,
      1_000,
      BigInt(-1)
    );
    expect(screen.getAllByAltText('Kh').length).toBeGreaterThan(0);
    expect(screen.getAllByAltText('Qh').length).toBeGreaterThan(0);
  });

  it('maps ten cards to the zero-prefixed PNG filenames', () => {
    render(<EquityTool />);

    fireEvent.change(screen.getByLabelText('Turn rank'), {
      target: { value: '10' }
    });
    fireEvent.change(screen.getByLabelText('Turn suit'), {
      target: { value: 's' }
    });

    const image = screen.getAllByAltText('10s')[0];
    expect(image.getAttribute('src')).toContain('/cards/S/0S.png');
  });

  it('rejects partially selected board cards before calling wasm', async () => {
    render(<EquityTool />);

    fireEvent.change(screen.getByLabelText('Flop 1 rank'), {
      target: { value: 'Q' }
    });
    submit();

    expect(
      await screen.findByText(/Complete both rank and suit/)
    ).toBeInTheDocument();
    expect(equityMock).not.toHaveBeenCalled();
  });

  it('rejects duplicate hero and board cards before calling wasm', async () => {
    render(<EquityTool />);

    fireEvent.change(screen.getByLabelText('Hero card 2 suit'), {
      target: { value: 's' }
    });
    submit();

    expect(
      await screen.findByText('Hero and board cards must be unique.')
    ).toBeInTheDocument();
    expect(equityMock).not.toHaveBeenCalled();
  });

  it('deals unique hero, flop, turn and river cards with the action buttons', () => {
    render(<EquityTool />);

    fireEvent.click(screen.getByRole('button', { name: /Build hero/ }));
    fireEvent.click(screen.getByRole('button', { name: /Deal flop/ }));
    fireEvent.click(screen.getByRole('button', { name: /Deal turn/ }));
    fireEvent.click(screen.getByRole('button', { name: /Deal river/ }));

    const value = (label: string) =>
      (screen.getByLabelText(label) as HTMLSelectElement).value;
    const card = (label: string) =>
      `${value(`${label} rank`)}${value(`${label} suit`)}`;
    const cards = [
      card('Hero card 1'),
      card('Hero card 2'),
      card('Flop 1'),
      card('Flop 2'),
      card('Flop 3'),
      card('Turn'),
      card('River')
    ];

    expect(cards.every((selected) => selected.length >= 2)).toBe(true);
    expect(new Set(cards).size).toBe(cards.length);
  });

  it('shows the invalid-input message when wasm returns null', async () => {
    equityMock.mockReturnValue(null);
    render(<EquityTool />);

    submit();

    expect(
      await screen.findByText(/Invalid simulation input/)
    ).toBeInTheDocument();
    expect(screen.queryByText('Raw JSON')).not.toBeInTheDocument();
  });

  it('shows thrown wasm errors', async () => {
    equityMock.mockImplementation(() => {
      throw new Error('wasm exploded');
    });
    render(<EquityTool />);

    submit();

    expect(await screen.findByText('wasm exploded')).toBeInTheDocument();
  });

  it('disables the submit button while a run is pending', async () => {
    render(<EquityTool />);
    const button = screen.getByRole('button', {
      name: /Run 10,000 simulations/
    });

    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(
      await screen.findByText('10,000 iterations · seed 7')
    ).toBeInTheDocument();
    expect(button).not.toBeDisabled();
  });
});
