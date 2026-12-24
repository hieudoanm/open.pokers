'use client';

import { equity } from '@open-pokers/wasm';
import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { PiCards, PiPlay, PiShuffle } from 'react-icons/pi';

import { CardBadge } from '@/components/CardImage';
import { CardSlotPicker } from '@/components/CardSlotPicker';
import { Meter } from '@/components/Meter';
import {
  cardFromSlot,
  drawRandomSlots,
  emptySlots,
  hasIncompleteSlot,
  slotCards,
  updateSlot
} from '@/lib/cards';
import type { CardSlot } from '@/lib/cards';
import type { EquityResult } from '@/lib/wasm';
import {
  categoryLabel,
  errorMessage,
  formatPercent,
  parseWasm
} from '@/lib/wasm';

const ITERATION_OPTIONS = [1_000, 10_000, 50_000];

const BOARD_LABELS = ['Flop 1', 'Flop 2', 'Flop 3', 'Turn', 'River'];

const emptyBoardSlots = (): CardSlot[] => emptySlots(BOARD_LABELS.length);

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

  const heroCards = slotCards(heroSlots);
  const boardCards = slotCards(boardSlots);
  const hasIncompleteBoardSlot = hasIncompleteSlot(boardSlots);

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
