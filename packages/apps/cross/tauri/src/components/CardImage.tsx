import type { FC } from 'react';

import { cardImageSrc } from '@/lib/cards';

export const CardImage: FC<{ card: string; className?: string }> = ({
  card,
  className
}) => (
  // eslint-disable-next-line @next/next/no-img-element -- static exported card PNGs
  <img
    src={cardImageSrc(card)}
    alt={card}
    width={226}
    height={314}
    className={className}
  />
);

export const CardBadge: FC<{ card: string }> = ({ card }) => (
  <span className="border-base-300 inline-flex overflow-hidden rounded-md border shadow-sm">
    <CardImage card={card} className="h-16 w-auto" />
  </span>
);
