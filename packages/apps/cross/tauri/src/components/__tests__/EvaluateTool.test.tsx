import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EvaluateTool } from '@/components/EvaluateTool';

const evaluateMock = vi.fn();

vi.mock('@open-pokers/wasm', () => ({
  default: vi.fn(),
  evaluate: (...args: unknown[]) => evaluateMock(...args)
}));

describe('EvaluateTool', () => {
  beforeEach(() => {
    evaluateMock.mockReset();
    evaluateMock.mockReturnValue(
      JSON.stringify({
        category: 'pair',
        tiebreakers: [14, 13, 12, 11, 10],
        score: 12345
      })
    );
  });

  it('renders the empty state before evaluation', () => {
    render(<EvaluateTool />);
    expect(screen.getByText('Cards')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Evaluate hand/ })).toBeEnabled();
  });

  it('rejects fewer than 5 cards without calling wasm', async () => {
    render(<EvaluateTool />);
    fireEvent.click(screen.getByRole('button', { name: /Evaluate hand/ }));
    await waitFor(() =>
      expect(
        screen.getByText('Choose between 5 and 7 cards to evaluate.')
      ).toBeInTheDocument()
    );
    expect(evaluateMock).not.toHaveBeenCalled();
  });

  it('deals a random 7-card hand and evaluates it', async () => {
    render(<EvaluateTool />);
    fireEvent.click(screen.getByRole('button', { name: /Deal random hand/ }));
    fireEvent.click(screen.getByRole('button', { name: /Evaluate hand/ }));
    await waitFor(() => expect(screen.getByText('pair')).toBeInTheDocument());
    expect(evaluateMock).toHaveBeenCalledTimes(1);
    expect(evaluateMock.mock.calls[0][0].split(' ')).toHaveLength(7);
    expect(screen.getByText('12345')).toBeInTheDocument();
  });

  it('shows an error when evaluate returns null', async () => {
    evaluateMock.mockReturnValue(null);
    render(<EvaluateTool />);
    fireEvent.click(screen.getByRole('button', { name: /Deal random hand/ }));
    fireEvent.click(screen.getByRole('button', { name: /Evaluate hand/ }));
    await waitFor(() =>
      expect(
        screen.getByText('Invalid input. Choose 5–7 unique cards.')
      ).toBeInTheDocument()
    );
  });

  it('rejects partially selected cards', async () => {
    render(<EvaluateTool />);
    // card 3 has no suit by default; give it a rank only -> incomplete slot
    const rankSelects = screen.getAllByLabelText(/rank$/);
    fireEvent.change(rankSelects[2], { target: { value: 'A' } });
    fireEvent.click(screen.getByRole('button', { name: /Evaluate hand/ }));
    await waitFor(() =>
      expect(screen.getByText(/Complete both rank and suit/)).toBeInTheDocument()
    );
    expect(evaluateMock).not.toHaveBeenCalled();
  });
});
