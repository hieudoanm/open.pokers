import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Footer from '../Footer';

describe('Footer', () => {
  it('renders name, tagline, year and links', () => {
    render(
      <Footer
        name="pokers"
        tagline="Monte Carlo poker equity"
        githubUrl="https://github.com/hieudoanm/open.pokers"
      />
    );
    expect(
      screen.getByText(`© ${new Date().getFullYear()} pokers`)
    ).toBeInTheDocument();
    expect(screen.getByText('Monte Carlo poker equity')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/hieudoanm/open.pokers'
    );
    expect(screen.getByRole('link', { name: 'README' })).toHaveAttribute(
      'href',
      'https://github.com/hieudoanm/open.pokers#readme'
    );
  });
});
