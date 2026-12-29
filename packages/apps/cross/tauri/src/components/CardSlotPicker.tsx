'use client';

import type { FC } from 'react';

import { CardImage } from '@/components/CardImage';
import { cardFromSlot, RANKS, SUITS } from '@/lib/cards';
import type { CardSlot } from '@/lib/cards';

export const CardSlotPicker: FC<{
  label: string;
  slot: CardSlot;
  optional?: boolean;
  onChange: (patch: Partial<CardSlot>) => void;
}> = ({ label, slot, optional = false, onChange }) => {
  const card = cardFromSlot(slot);
  return (
    <div className="border-base-300 bg-base-200/40 rounded-xl border p-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-base-content/70 text-xs font-bold">{label}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-base-content/50 mb-1 block text-[10px] font-semibold tracking-wide uppercase">
                Rank
              </span>
              <select
                value={slot.rank}
                onChange={(event) => onChange({ rank: event.target.value })}
                className="select select-bordered select-sm w-full font-mono"
                aria-label={`${label} rank`}
              >
                {optional && <option value="">None</option>}
                {RANKS.map((rank) => (
                  <option key={rank} value={rank}>
                    {rank}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-base-content/50 mb-1 block text-[10px] font-semibold tracking-wide uppercase">
                Suit
              </span>
              <select
                value={slot.suit}
                onChange={(event) => onChange({ suit: event.target.value })}
                className="select select-bordered select-sm w-full"
                aria-label={`${label} suit`}
              >
                {optional && <option value="">None</option>}
                {SUITS.map((suit) => (
                  <option key={suit.value} value={suit.value}>
                    {suit.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {card ? (
          <CardImage
            card={card}
            className="border-base-300 h-16 w-auto rounded-md border shadow-sm"
          />
        ) : (
          <div className="border-base-300 text-base-content/30 flex h-16 w-11 shrink-0 items-center justify-center rounded-md border border-dashed text-xs font-bold">
            —
          </div>
        )}
      </div>
    </div>
  );
};
