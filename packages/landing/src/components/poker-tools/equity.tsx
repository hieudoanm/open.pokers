'use client';

import { equity } from '@pokers/wasm';
import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { PiCards, PiPlay, PiShuffle } from 'react-icons/pi';

import type { EquityResult } from '@/app/app/shared';
import {
  categoryLabel,
  errorMessage,
  formatPercent,
  parseWasm
} from '@/app/app/shared';

const ITERATION_OPTIONS = [1_000, 10_000, 50_000];
const ASSET_BASE = process.env.NODE_ENV === 'production' ? '/pokers' : '';

const RANKS = [
  'A',
  'K',
  'Q',
  'J',
  '10',
  '9',
  '8',
  '7',
  '6',
  '5',
  '4',
  '3',
  '2'
];
const SUITS = [
  { value: 's', label: '♠ Spades' },
  { value: 'h', label: '♥ Hearts' },
  { value: 'd', label: '♦ Diamonds' },
  { value: 'c', label: '♣ Clubs' }
];
const BOARD_LABELS = ['Flop 1', 'Flop 2', 'Flop 3', 'Turn', 'River'];

interface CardSlot {
  rank: string;
  suit: string;
}

const emptyBoardSlots = (): CardSlot[] =>
  Array.from({ length: BOARD_LABELS.length }, () => ({ rank: '', suit: '' }));

const cardFromSlot = (slot: CardSlot): string =>
  slot.rank && slot.suit ? `${slot.rank}${slot.suit}` : '';

const CARD_DECK: CardSlot[] = SUITS.flatMap((suit) =>
  RANKS.map((rank) => ({ rank, suit: suit.value }))
);

const drawRandomSlots = (count: number, excluded: Set<string>): CardSlot[] => {
  const available = CARD_DECK.filter(
    (slot) => !excluded.has(cardFromSlot(slot))
  );
  const drawn: CardSlot[] = [];
  for (let index = 0; index < count && available.length > 0; index += 1) {
    const drawIndex = Math.floor(Math.random() * available.length);
    const [card] = available.splice(drawIndex, 1);
    drawn.push(card);
  }
  return drawn;
};

const updateSlot = (
  slots: CardSlot[],
  index: number,
  patch: Partial<CardSlot>
): CardSlot[] =>
  slots.map((slot, slotIndex) =>
    slotIndex === index ? { ...slot, ...patch } : slot
  );

const cardImageSrc = (card: string): string => {
  const suit = card.at(-1)?.toUpperCase() ?? 'S';
  const rank = card.slice(0, -1).toUpperCase();
  const fileRank = rank === '10' || rank === 'T' ? '0' : rank;
  return `${ASSET_BASE}/cards/${suit}/${fileRank}${suit}.png`;
};

const CardImage: FC<{ card: string; className?: string }> = ({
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

const CardBadge: FC<{ card: string }> = ({ card }) => (
  <span className="border-base-300 inline-flex overflow-hidden rounded-md border shadow-sm">
    <CardImage card={card} className="h-16 w-auto" />
  </span>
);

const CardSlotPicker: FC<{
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

const Meter: FC<{ label: string; value: number; className: string }> = ({
  label,
  value,
  className
}) => (
  <div>
    <div className="mb-1 flex items-center justify-between text-xs">
      <span className="text-base-content/60 font-semibold">{label}</span>
      <span className="font-mono font-semibold">{formatPercent(value)}</span>
    </div>
    <div className="bg-base-300 h-2 overflow-hidden rounded-full">
      <div
        className={`h-full rounded-full ${className}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);

export const EquityTool: FC = () => {
  const [heroSlots, setHeroSlots] = useState<CardSlot[]>([
    { rank: 'A', suit: 's' },
    { rank: 'A', suit: 'h' }
  ]);
  const [boardSlots, setBoardSlots] = useState<CardSlot[]>(emptyBoardSlots);
  const [opponents, setOpponents] = useState(1);
  const [iterations, setIterations] = useState(10_000);
  const [seed, setSeed] = useState('7');
  const [result, setResult] = useState<EquityResult | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const heroCards = heroSlots.map(cardFromSlot).filter(Boolean);
  const boardCards = boardSlots.map(cardFromSlot).filter(Boolean);
  const hasIncompleteBoardSlot = boardSlots.some(
    (slot) => Boolean(slot.rank) !== Boolean(slot.suit)
  );

  const buildHeroCards = () => {
    setHeroSlots(drawRandomSlots(2, new Set(boardCards)));
  };

  const dealBoardSlots = (targetIndexes: number[]) => {
    setBoardSlots((current) => {
      const targets = new Set(targetIndexes);
      const keptBoardCards = current.flatMap((slot, index) => {
        const card = cardFromSlot(slot);
        return targets.has(index) || !card ? [] : [card];
      });
      const drawn = drawRandomSlots(
        targetIndexes.length,
        new Set([...heroCards, ...keptBoardCards])
      );
      let cursor = 0;
      return current.map((slot, index) =>
        targets.has(index) ? drawn[cursor++] : slot
      );
    });
  };

  const runSimulation = (event?: FormEvent) => {
    event?.preventDefault();
    setPending(true);
    setError('');
    window.setTimeout(() => {
      try {
        if (hasIncompleteBoardSlot) {
          setResult(null);
          setError(
            'Complete both rank and suit for every partially selected board card, or reset both to None.'
          );
          return;
        }
        const selectedCards = [...heroCards, ...boardCards];
        if (new Set(selectedCards).size !== selectedCards.length) {
          setResult(null);
          setError('Hero and board cards must be unique.');
          return;
        }

        const trimmedSeed = seed.trim();
        const seedValue = trimmedSeed ? BigInt(trimmedSeed) : BigInt(-1);
        const parsed = parseWasm<EquityResult>(
          equity(
            heroCards.join(' '),
            boardCards.join(' '),
            opponents,
            iterations,
            seedValue
          )
        );
        if (!parsed) {
          setResult(null);
          setError(
            'Invalid simulation input. Choose unique hero and board cards.'
          );
        } else {
          setResult(parsed);
        }
      } catch (e) {
        setResult(null);
        setError(errorMessage(e));
      } finally {
        setPending(false);
      }
    }, 25);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <form
        onSubmit={runSimulation}
        className="card border-base-300 bg-base-100 h-fit border"
      >
        <div className="card-body gap-5">
          <div>
            <h2 className="card-title text-base">Simulation input</h2>
            <p className="text-base-content/60 mt-1 text-sm">
              Choose each card by rank and suit. Board cards are optional; leave
              unused positions set to <em>None</em>.
            </p>
          </div>

          <fieldset>
            <legend className="label-text mb-2 font-semibold">
              Hero cards
            </legend>
            <div className="mb-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={buildHeroCards}
                className="btn btn-outline btn-xs"
              >
                <PiShuffle className="h-3.5 w-3.5" />
                Build hero
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {heroSlots.map((slot, index) => (
                <CardSlotPicker
                  key={`hero-${index}`}
                  label={`Hero card ${index + 1}`}
                  slot={slot}
                  onChange={(patch) =>
                    setHeroSlots((current) => updateSlot(current, index, patch))
                  }
                />
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="label-text mb-2 font-semibold">
              Board <span className="text-base-content/50">(optional)</span>
            </legend>
            <div className="mb-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => dealBoardSlots([0, 1, 2])}
                className="btn btn-outline btn-xs"
              >
                <PiShuffle className="h-3.5 w-3.5" />
                Deal flop
              </button>
              <button
                type="button"
                onClick={() => dealBoardSlots([3])}
                className="btn btn-outline btn-xs"
              >
                <PiShuffle className="h-3.5 w-3.5" />
                Deal turn
              </button>
              <button
                type="button"
                onClick={() => dealBoardSlots([4])}
                className="btn btn-outline btn-xs"
              >
                <PiShuffle className="h-3.5 w-3.5" />
                Deal river
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {boardSlots.map((slot, index) => (
                <CardSlotPicker
                  key={BOARD_LABELS[index]}
                  label={BOARD_LABELS[index]}
                  slot={slot}
                  optional
                  onChange={(patch) =>
                    setBoardSlots((current) =>
                      updateSlot(current, index, patch)
                    )
                  }
                />
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="form-control">
              <span className="label-text mb-1 font-semibold">Opponents</span>
              <select
                value={opponents}
                onChange={(event) => setOpponents(Number(event.target.value))}
                className="select select-bordered"
                aria-label="Opponents"
              >
                {Array.from({ length: 9 }, (_, index) => index + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-control">
              <span className="label-text mb-1 font-semibold">Iterations</span>
              <select
                value={iterations}
                onChange={(event) => setIterations(Number(event.target.value))}
                className="select select-bordered"
                aria-label="Iterations"
              >
                {ITERATION_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n.toLocaleString()}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-control">
              <span className="label-text mb-1 font-semibold">Seed</span>
              <input
                value={seed}
                onChange={(event) => setSeed(event.target.value)}
                className="input input-bordered font-mono"
                placeholder="random"
                spellCheck={false}
                aria-label="Seed"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {(heroCards.length > 0 || boardCards.length > 0) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {heroCards.map((card, index) => (
                  <CardBadge key={`hero-${card}-${index}`} card={card} />
                ))}
                {boardCards.length > 0 && (
                  <span className="text-base-content/40 mx-1 text-xs font-bold">
                    |
                  </span>
                )}
                {boardCards.map((card, index) => (
                  <CardBadge key={`board-${card}-${index}`} card={card} />
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={pending}
            onClick={() => undefined}
          >
            {pending ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <PiPlay className="h-4 w-4" />
            )}
            Run {iterations.toLocaleString()} simulations
          </button>
        </div>
      </form>

      <div className="space-y-5">
        {error && <div className="alert alert-error text-sm">{error}</div>}
        {!result && !error && (
          <div className="card border-base-300 bg-base-100 border border-dashed">
            <div className="card-body items-center py-14 text-center">
              <PiCards className="text-base-content/30 h-10 w-10" />
              <p className="text-base-content/60 max-w-md text-sm">
                Choose hero cards and run the simulation. The Rust engine
                samples {iterations.toLocaleString()} showdowns locally in
                WebAssembly.
              </p>
            </div>
          </div>
        )}

        {result && (
          <>
            <div className="card border-base-300 bg-base-100 border">
              <div className="card-body gap-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-base-content/50 text-xs font-semibold tracking-wide uppercase">
                      Expected pot share
                    </p>
                    <p className="text-primary text-5xl font-bold tabular-nums">
                      {formatPercent(result.equity)}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-base-content/60">
                      {result.iterations.toLocaleString()} iterations · seed{' '}
                      {result.seed}
                    </p>
                    <p className="text-base-content/60">
                      {result.opponents} opponent
                      {result.opponents === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>
                <div className="grid gap-4">
                  <Meter
                    label="Win"
                    value={result.win_rate}
                    className="bg-success"
                  />
                  <Meter
                    label="Tie"
                    value={result.tie_rate}
                    className="bg-warning"
                  />
                  <Meter
                    label="Loss"
                    value={result.loss_rate}
                    className="bg-error"
                  />
                </div>
                <p className="text-base-content/50 text-xs">
                  Equity counts tied pots fractionally; win/tie/loss rates count
                  each showdown once.
                </p>
              </div>
            </div>

            <div className="card border-base-300 bg-base-100 border">
              <div className="card-body">
                <h3 className="card-title text-base">Made-hand distribution</h3>
                <div className="mt-3 space-y-2">
                  {result.hand_categories
                    .filter((hand) => hand.count > 0)
                    .slice()
                    .reverse()
                    .map((hand) => (
                      <div key={hand.category}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-semibold">
                            {categoryLabel(hand.category)}
                          </span>
                          <span className="font-mono">
                            {formatPercent(hand.rate)} ({hand.count})
                          </span>
                        </div>
                        <div className="bg-base-300 h-1.5 overflow-hidden rounded-full">
                          <div
                            className="bg-primary h-full rounded-full"
                            style={{ width: `${Math.min(100, hand.rate)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <details className="collapse-arrow border-base-300 bg-base-100 collapse border">
              <summary className="collapse-title text-sm font-semibold">
                Raw JSON
              </summary>
              <div className="collapse-content">
                <pre className="bg-base-300 overflow-auto rounded-lg p-4 text-xs">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            </details>
          </>
        )}
      </div>
    </div>
  );
};
