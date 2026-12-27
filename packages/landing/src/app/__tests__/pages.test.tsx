import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from '../page';

describe('pages', () => {
  it('renders the marketing home page', () => {
    render(<HomePage />);
    expect(
      screen.getByRole('heading', {
        name: 'Poker equity, simulated locally.',
      })
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /Install the CLI/ }).length
    ).toBeGreaterThan(0);
    expect(screen.getByText('10k')).toBeInTheDocument();
  });
});
