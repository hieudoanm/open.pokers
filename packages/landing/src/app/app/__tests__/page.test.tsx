import { render, screen } from '@testing-library/react';
import AppPage from '@/app/app/page';
import { describe, expect, it } from 'vitest';

describe('app hub', () => {
  it('links to the equity simulator', () => {
    render(<AppPage />);
    expect(screen.getByText('Poker tools in the browser.')).toBeInTheDocument();
    expect(screen.getByText('Equity simulator')).toBeInTheDocument();
  });
});
