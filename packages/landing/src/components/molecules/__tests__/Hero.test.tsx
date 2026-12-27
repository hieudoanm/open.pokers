import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Hero from '../Hero';

const base = {
  title: 'Simulate poker equity',
  description: 'Locally in WebAssembly.',
  primary: { label: 'Simulate', href: '/app/' },
  stats: [
    { value: '10k', label: 'iterations' },
    { value: '1', label: 'binary' },
  ],
};

describe('Hero', () => {
  it('renders title, description, CTA and stats', () => {
    render(<Hero {...base} />);
    expect(screen.getByText('Simulate poker equity')).toBeInTheDocument();
    expect(screen.getByText('Locally in WebAssembly.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Simulate' })).toHaveAttribute(
      'href',
      '/app'
    );
    expect(screen.getByText('10k')).toBeInTheDocument();
    expect(screen.getByText('iterations')).toBeInTheDocument();
  });

  it('renders children and the secondary link', () => {
    render(
      <Hero {...base} secondary={{ label: 'Docs', href: '/docs/' }}>
        <div>terminal</div>
      </Hero>
    );
    expect(screen.getByText('terminal')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Docs' })).toBeInTheDocument();
  });
});
