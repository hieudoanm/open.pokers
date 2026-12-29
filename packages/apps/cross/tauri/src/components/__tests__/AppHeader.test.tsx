import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AppHeader } from '@/components/AppHeader';

vi.mock('next/navigation', () => ({
  usePathname: () => '/'
}));

describe('AppHeader', () => {
  it('renders the logo, tool nav and theme toggle', () => {
    render(<AppHeader />);
    expect(screen.getByRole('heading', { name: 'pokers' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Equity' })).toHaveAttribute(
      'href',
      '/'
    );
    expect(screen.getByRole('link', { name: 'Evaluate' })).toHaveAttribute(
      'href',
      '/evaluate'
    );
    expect(
      screen.getByRole('button', { name: /Toggle dark mode/ })
    ).toBeInTheDocument();
  });
});
