import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from '../page';
import AppPage from '../app/page';
import EquityPage from '../app/equity/page';

describe('pages', () => {
  it('renders the marketing home page', () => {
    render(<HomePage />);
    expect(
      screen.getByRole('heading', {
        name: 'Poker equity, simulated locally.'
      })
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /Open simulator/ }).length
    ).toBeGreaterThan(0);
    expect(screen.getByText('10k')).toBeInTheDocument();
  });

  it('renders the app index with the equity tool card', () => {
    render(<AppPage />);
    expect(
      screen.getByRole('heading', { name: 'Poker tools in the browser.' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Equity simulator/ })
    ).toHaveAttribute('href', '/app/equity');
  });

  it('renders the equity tool shell', () => {
    render(<EquityPage />);
    expect(
      screen.getByRole('heading', { name: 'Equity simulator' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /All tools/ })).toHaveAttribute(
      'href',
      '/app'
    );
  });
});
