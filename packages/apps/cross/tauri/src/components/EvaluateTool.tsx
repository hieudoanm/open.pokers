'use client';

import { evaluate } from '@open-pokers/wasm';
import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { PiCards, PiPlay, PiShuffle, PiStarFour } from 'react-icons/pi';

import { CardBadge } from '@/components/CardImage';
import { CardSlotPicker } from '@/components/CardSlotPicker';
import type { EvaluationResult } from '@/lib/wasm';
import {
  categoryLabel,
  errorMessage,
  parseWasm
} from '@/lib/wasm';
import {
  drawRandomSlots,
  emptySlots,
  hasIncompleteSlot,
  slotCards,
  updateSlot
} from '@/lib/cards';
import type { CardSlot } from '@/lib/cards';

const CARD_COUNT = 7;
const SLOT_LABELS = [
  'Card 1',
  'Card 2',
  'Card 3',
  'Card 4',
  'Card 5',
  'Card 6 (optional)',
  'Card 7 (optional)'
];

export const EvaluateTool: FC = () => {
  const [slots, setSlots] = useState<CardSlot[]>(() => {
    const initial = emptySlots(CARD_COUNT);
    return initial.map((slot, index) =>
      index < 2 ? { rank: 'A', suit: index === 0 ? 's' : 'h' } : slot
    );
  });
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const cards = slotCards(slots);
  const incomplete = hasIncompleteSlot(slots);

  const dealRandom = () => {
    const drawn = drawRandomSlots(CARD_COUNT, new Set());
    setSlots(drawn);
    setResult(null);
    setError('');
  };

  const runEvaluation = (event?: FormEvent) => {
    event?.preventDefault();
    setPending(true);
    setError('');
    window.setTimeout(() => {
      try {
        if (incomplete) {
          setResult(null);
          setError(
            'Complete both rank and suit for every partially selected card, or reset both to None.'
          );
          return;
        }
        if (cards.length < 5 || cards.length > 7) {
          setResult(null);
          setError('Choose between 5 and 7 cards to evaluate.');
          return;
        }
        if (new Set(cards).size !== cards.length) {
          setResult(null);
          setError('Cards must be unique.');
          return;
        }
        const parsed = parseWasm<EvaluationResult>(evaluate(cards.join(' ')));
        if (!parsed) {
          setResult(null);
          setError('Invalid input. Choose 5–7 unique cards.');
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
        onSubmit={runEvaluation}
        className="card border-base-300 bg-base-100 h-fit border"
      >
        <div className="card-body gap-5">
          <div>
            <h2 className="card-title text-base">Cards</h2>
            <p className="text-base-content/60 mt-1 text-sm">
              Pick 5–7 cards. The evaluator returns the best five-card hand
              with full tie-breakers. Leave unused slots set to{' '}
              <em>None</em>.
            </p>
          </div>

          <div className="mb-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={dealRandom}
              className="btn btn-outline btn-xs"
            >
              <PiShuffle className="h-3.5 w-3.5" />
              Deal random hand
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {slots.map((slot, index) => (
              <CardSlotPicker
                key={SLOT_LABELS[index]}
                label={SLOT_LABELS[index]}
                slot={slot}
                optional={index >= 5}
                onChange={(patch) =>
                  setSlots((current) => updateSlot(current, index, patch))
                }
              />
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {cards.map((card, index) => (
              <CardBadge key={`${card}-${index}`} card={card} />
            ))}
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
            Evaluate hand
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
                Choose 5–7 cards and evaluate. The Rust engine ranks the best
                five-card hand locally in WebAssembly.
              </p>
            </div>
          </div>
        )}

        {result && (
          <>
            <div className="card border-base-300 bg-base-100 border">
              <div className="card-body gap-4">
                <div className="flex items-center gap-3">
                  <PiStarFour className="text-primary h-8 w-8" />
                  <div>
                    <p className="text-base-content/50 text-xs font-semibold tracking-wide uppercase">
                      Best hand
                    </p>
                    <p className="text-primary text-3xl font-bold tracking-tight">
                      {categoryLabel(result.category)}
                    </p>
                  </div>
                </div>
                <div className="stats stats-vertical border-base-300 w-full border sm:stats-horizontal">
                  <div className="stat">
                    <div className="stat-title">Score</div>
                    <div className="stat-value text-lg tabular-nums">
                      {result.score}
                    </div>
                  </div>
                  <div className="stat">
                    <div className="stat-title">Tiebreakers</div>
                    <div className="stat-value text-lg tabular-nums">
                      {result.tiebreakers.length}
                    </div>
                  </div>
                </div>
                {result.tiebreakers.length > 0 && (
                  <div>
                    <p className="text-base-content/50 mb-2 text-xs font-semibold tracking-wide uppercase">
                      Tiebreaker ranks
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.tiebreakers.map((rank, index) => (
                        <span
                          key={index}
                          className="badge badge-outline font-mono"
                        >
                          {rank}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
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
