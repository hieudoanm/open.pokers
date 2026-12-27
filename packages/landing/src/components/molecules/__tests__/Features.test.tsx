import { render, screen } from '@testing-library/react';
import { PiTerminal } from 'react-icons/pi';
import { describe, expect, it } from 'vitest';
import Features from '../Features';

const features = [
  { title: 'Fast', body: 'Written in Rust.', icon: PiTerminal },
  { title: 'Local', body: 'No cloud.', icon: PiTerminal },
];

describe('Features', () => {
  it('renders the heading, description and feature cards', () => {
    render(
      <Features title="Why pokers" description="Because." features={features} />
    );
    expect(screen.getByText('Why pokers')).toBeInTheDocument();
    expect(screen.getByText('Because.')).toBeInTheDocument();
    expect(screen.getByText('Fast')).toBeInTheDocument();
    expect(screen.getByText('Written in Rust.')).toBeInTheDocument();
    expect(screen.getByText('Local')).toBeInTheDocument();
  });
});
