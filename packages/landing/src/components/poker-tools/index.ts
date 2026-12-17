import type { FC } from 'react';
import { PiDiceFive } from 'react-icons/pi';

import { EquityTool } from './equity';

export interface PokerTool {
  slug: string;
  title: string;
  description: string;
  icon: typeof PiDiceFive;
  Component: FC;
}

export const POKER_TOOLS: PokerTool[] = [
  {
    slug: 'equity',
    title: 'Equity simulator',
    description:
      'Monte Carlo Texas hold’em equity for hero cards, optional board cards and one to nine opponents.',
    icon: PiDiceFive,
    Component: EquityTool
  }
];
