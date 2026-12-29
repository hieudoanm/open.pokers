import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import ThemeToggle from '@/components/ThemeToggle';

describe('ThemeToggle', () => {
  it('toggles the document theme and persists it', () => {
    document.documentElement.setAttribute('data-theme', 'pokers-light');
    render(<ThemeToggle />);
    const button = screen.getByRole('button', { name: /Toggle dark mode/ });
    fireEvent.click(button);
    expect(document.documentElement.getAttribute('data-theme')).toBe(
      'pokers-dark'
    );
    expect(localStorage.getItem('pokers-theme')).toBe('pokers-dark');
    fireEvent.click(button);
    expect(document.documentElement.getAttribute('data-theme')).toBe(
      'pokers-light'
    );
  });
});
