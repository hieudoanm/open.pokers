import { render, screen } from '@testing-library/react';
import HomePage from '@/app/page';
import { describe, expect, it } from 'vitest';

describe('home page', () => {
  it('renders the hero and feature content', () => {
    render(<HomePage />);
    expect(
      screen.getByText('Poker equity, simulated locally.')
    ).toBeInTheDocument();
    expect(screen.getByText('10,000-run Monte Carlo')).toBeInTheDocument();
    expect(screen.getAllByText('Install the CLI').length).toBeGreaterThan(0);
  });
});
