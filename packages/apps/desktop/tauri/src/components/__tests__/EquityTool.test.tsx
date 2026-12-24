import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EquityTool } from '@/components/EquityTool';

const equityMock = vi.fn();

vi.mock('@open-pokers/wasm', () => ({
  default: vi.fn(),
  equity: (...args: unknown[]) => equityMock(...args)
}));

const RESULT = {
  iterations: 10000,
  opponents: 1,
  seed: 7,
  hero: ['As', 'Ah'],
  board: [],
  wins: 4500,
  ties: 100,
  losses: 5400,
  win_rate: 45,
  tie_rate: 1,
  loss_rate: 54,
  equity: 46,
  hand_categories: [{ category: 'pair', count: 3000, rate: 30 }]
};

describe('EquityTool', () => {
  beforeEach(() => {
    equityMock.mockReset();
    equityMock.mockReturnValue(JSON.stringify(RESULT));
  });

  it('renders the input form with default hero cards', () => {
    render(<EquityTool />);
    expect(screen.getByText('Simulation input')).toBeInTheDocument();
    expect(screen.getByText('Hero cards')).toBeInTheDocument();
    expect(screen.getByText('Board')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Run 10,000 simulations/ })
    ).toBeEnabled();
  });

  it('runs a simulation and shows the equity result', async () => {
    render(<EquityTool />);
    fireEvent.click(
      screen.getByRole('button', { name: /Run 10,000 simulations/ })
    );
    await waitFor(() => expect(screen.getByText('46.00%')).toBeInTheDocument());
    expect(equityMock).toHaveBeenCalledTimes(1);
    expect(equityMock.mock.calls[0]).toEqual(['As Ah', '', 1, 10000, 7n]);
    expect(screen.getAllByText('pair').length).toBeGreaterThan(0);
    expect(screen.getByText(/Expected pot share/)).toBeInTheDocument();
  });

  it('deals flop/turn/river board cards', () => {
    render(<EquityTool />);
    fireEvent.click(screen.getByRole('button', { name: 'Deal flop' }));
    fireEvent.click(screen.getByRole('button', { name: 'Deal turn' }));
    fireEvent.click(screen.getByRole('button', { name: 'Deal river' }));
    // all five board slots now have rank+suit selected
    const rankSelects = screen.getAllByLabelText(/rank$/);
    const boardRanks = rankSelects.slice(2);
    boardRanks.forEach((select) =>
      expect((select as HTMLSelectElement).value).not.toBe('')
    );
  });

  it('builds random hero cards', () => {
    render(<EquityTool />);
    fireEvent.click(screen.getByRole('button', { name: /Build hero/ }));
    const heroRankSelects = screen
      .getAllByLabelText(/rank$/)
      .slice(0, 2) as HTMLSelectElement[];
    heroRankSelects.forEach((select) => expect(select.value).not.toBe(''));
  });

  it('shows an error for invalid wasm output', async () => {
    equityMock.mockReturnValue(null);
    render(<EquityTool />);
    fireEvent.click(
      screen.getByRole('button', { name: /Run 10,000 simulations/ })
    );
    await waitFor(() =>
      expect(
        screen.getByText('Invalid simulation input. Choose unique hero and board cards.')
      ).toBeInTheDocument()
    );
  });

  it('rejects duplicate hero cards', async () => {
    render(<EquityTool />);
    // hero defaults to As + Ah; set hero card 2 suit to spades -> duplicate As
    const suitSelects = screen.getAllByLabelText(/suit$/);
    fireEvent.change(suitSelects[1], { target: { value: 's' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Run 10,000 simulations/ })
    );
    await waitFor(() =>
      expect(
        screen.getByText('Hero and board cards must be unique.')
      ).toBeInTheDocument()
    );
    expect(equityMock).not.toHaveBeenCalled();
  });

  it('rejects partially selected board cards', async () => {
    render(<EquityTool />);
    const boardRankSelects = screen.getAllByLabelText(/rank$/).slice(2);
    fireEvent.change(boardRankSelects[0], { target: { value: 'K' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Run 10,000 simulations/ })
    );
    await waitFor(() =>
      expect(screen.getByText(/Complete both rank and suit/)).toBeInTheDocument()
    );
    expect(equityMock).not.toHaveBeenCalled();
  });
});
