'use client';

import { useEffect, useState } from 'react';
import type { FC } from 'react';
import {
  PiCards,
  PiCoin,
  PiCpu,
  PiInfo,
  PiMinus,
  PiPlay,
  PiPlus,
  PiPlusCircle,
  PiUser,
  PiX,
} from 'react-icons/pi';

import { CardImage } from '@/components/CardImage';
import {
  availableActions,
  createPlaygroundGame,
  performAction,
  performMachineAction,
  playgroundConfig,
  potTotal,
  startHand,
} from '@/lib/playground';
import type { GameState, Player, PlayerAction } from '@/lib/playground';
import { categoryLabel } from '@/lib/wasm';

const TABLE_SEATS = [
  { key: 'top-left', left: '29%', top: '8%', zIndex: 10 },
  { key: 'top-center', left: '50%', top: '8%', zIndex: 10 },
  { key: 'top-right', left: '71%', top: '8%', zIndex: 10 },
  {
    key: 'right-upper',
    left: 'min(90%, calc(100% - 4.5rem))',
    top: '33%',
    zIndex: 20,
  },
  {
    key: 'right-lower',
    left: 'min(90%, calc(100% - 4.5rem))',
    top: '67%',
    zIndex: 20,
  },
  { key: 'bottom-right', left: '71%', top: '88%', zIndex: 30 },
  { key: 'bottom-center', left: '50%', top: '88%', zIndex: 40 },
  { key: 'bottom-left', left: '29%', top: '88%', zIndex: 30 },
  { key: 'left-lower', left: 'max(10%, 4.5rem)', top: '67%', zIndex: 20 },
  { key: 'left-upper', left: 'max(10%, 4.5rem)', top: '33%', zIndex: 20 },
] as const;

type SeatKey = (typeof TABLE_SEATS)[number]['key'];

const SEAT_FILL_ORDER: SeatKey[] = [
  'bottom-center',
  'top-center',
  'right-lower',
  'left-upper',
  'left-lower',
  'right-upper',
  'top-right',
  'top-left',
  'bottom-right',
  'bottom-left',
];

const streetLabel = (game: GameState): string =>
  game.street === 'complete'
    ? 'Hand complete'
    : `${game.street[0].toUpperCase()}${game.street.slice(1)}`;

const CardBack: FC = () => (
  <div className="border-primary/40 bg-primary text-primary-content flex h-8 w-6 items-center justify-center rounded-md border text-xs font-bold shadow-sm sm:h-12 sm:w-9 sm:text-sm">
    ♠
  </div>
);

const EmptyBoardCard: FC = () => (
  <div className="border-base-300 text-base-content/30 flex h-10 w-7 items-center justify-center rounded-md border border-dashed text-xs font-bold sm:h-16 sm:w-11">
    —
  </div>
);

const HoleCards: FC<{ cards: string[]; hidden: boolean }> = ({
  cards,
  hidden,
}) => {
  if (hidden) {
    return (
      <div className="flex gap-1">
        <CardBack />
        <CardBack />
      </div>
    );
  }
  return (
    <div className="flex gap-1">
      {cards.map((card, index) => (
        <CardImage
          key={`${card}-${index}`}
          card={card}
          className="border-base-300 h-8 w-auto rounded-md border shadow-sm sm:h-12"
        />
      ))}
    </div>
  );
};

const PlayerSeat: FC<{
  player?: Player;
  isActing: boolean;
  isDealer: boolean;
  revealCards: boolean;
}> = ({ player, isActing, isDealer, revealCards }) => {
  if (!player) {
    return (
      <div className="border-base-content/20 bg-base-100/45 text-base-content/40 flex h-10 w-24 items-center justify-center rounded-full border border-dashed text-[10px] font-semibold tracking-widest uppercase shadow-sm backdrop-blur sm:w-36 xl:w-40">
        Empty seat
      </div>
    );
  }

  return (
    <article
      aria-label={`${player.name} seat`}
      className={`w-24 rounded-2xl border p-2 shadow-xl backdrop-blur transition-colors sm:w-36 xl:w-40 ${
        isActing
          ? 'border-primary bg-primary/15 ring-primary/40 ring-2'
          : 'border-base-300 bg-base-100/90'
      } ${player.folded ? 'opacity-55' : ''}`}>
      <div className="mb-1 flex items-start justify-between gap-1">
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            {player.isHuman ? (
              <PiUser className="text-primary h-3.5 w-3.5 shrink-0" />
            ) : (
              <PiCpu className="text-base-content/50 h-3.5 w-3.5 shrink-0" />
            )}
            <h3 className="m-0 truncate text-xs font-bold sm:text-sm">
              {player.name}
            </h3>
            {isDealer && (
              <span
                className="badge badge-neutral badge-xs"
                title="Dealer button">
                D
              </span>
            )}
          </div>
          <p className="text-base-content/55 m-0 mt-0.5 text-[10px] sm:text-xs">
            Stack {player.stack.toLocaleString()}
            {player.streetBet > 0 && ` · bet ${player.streetBet}`}
          </p>
        </div>
        {player.folded ? (
          <span className="badge badge-ghost badge-xs">folded</span>
        ) : isActing ? (
          <span className="badge badge-primary badge-xs">acting</span>
        ) : player.lastAction ? (
          <span className="badge badge-outline badge-xs">
            {player.lastAction}
          </span>
        ) : null}
      </div>
      <HoleCards
        cards={player.holeCards}
        hidden={!player.isHuman && !revealCards}
      />
    </article>
  );
};

export const PlaygroundTool: FC<{ seed?: number }> = ({ seed }) => {
  const [computerPlayers, setComputerPlayers] = useState(3);
  const [game, setGame] = useState<GameState>(() =>
    createPlaygroundGame(3, seed)
  );
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const config = playgroundConfig();

  useEffect(() => {
    const actor = game.players[game.actingIndex];
    if (!actor || actor.isHuman || game.street === 'complete') return;
    const timeout = window.setTimeout(() => {
      setGame((current) => performMachineAction(current));
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [game]);

  useEffect(() => {
    if (!isInfoOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsInfoOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isInfoOpen]);

  const actions = availableActions(game, 0);
  const heroTurn = actions.canAct;
  const revealCards = game.street === 'complete' && game.board.length === 5;

  const act = (action: PlayerAction) => {
    setGame((current) => performAction(current, 0, action));
  };

  const resetTable = (count: number) => {
    setComputerPlayers(count);
    setGame(createPlaygroundGame(count, seed));
  };

  const changeComputerPlayers = (delta: number) => {
    const nextCount = Math.min(
      config.maxComputerPlayers,
      Math.max(config.minComputerPlayers, computerPlayers + delta)
    );
    if (nextCount !== computerPlayers) resetTable(nextCount);
  };

  const playersBySeat = new Map<SeatKey, { player: Player; index: number }>(
    game.players.map(
      (player, index): [SeatKey, { player: Player; index: number }] => [
        SEAT_FILL_ORDER[index],
        { player, index },
      ]
    )
  );

  const actionStatus = heroTurn
    ? actions.callAmount > 0
      ? `${actions.callAmount} to call.`
      : 'You can check or open the betting.'
    : game.street === 'complete'
      ? 'The hand is complete.'
      : 'Waiting for the computer players.';

  const actionControls =
    game.street === 'complete' ? (
      <div className="border-base-300 bg-base-100/95 flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border px-2 py-1 shadow-xl backdrop-blur">
        <span className="text-base-content/60 mr-1 hidden max-w-40 truncate text-[10px] md:inline">
          {actionStatus}
        </span>
        <button
          type="button"
          onClick={() => setGame((current) => startHand(current))}
          className="btn btn-primary btn-xs">
          <PiPlay className="h-3.5 w-3.5" />
          Deal next hand
        </button>
        <button
          type="button"
          onClick={() => resetTable(computerPlayers)}
          className="btn btn-outline btn-xs">
          <PiPlusCircle className="h-3.5 w-3.5" />
          Restart table
        </button>
      </div>
    ) : (
      <div className="border-base-300 bg-base-100/95 flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border px-2 py-1 shadow-xl backdrop-blur">
        <span className="text-base-content/60 mr-1 hidden max-w-40 truncate text-[10px] md:inline">
          {actionStatus}
        </span>
        <button
          type="button"
          onClick={() => act('fold')}
          disabled={!heroTurn}
          className="btn btn-outline btn-error btn-xs">
          Fold
        </button>
        <button
          type="button"
          onClick={() => act(actions.callAmount > 0 ? 'call' : 'check')}
          disabled={!heroTurn}
          className="btn btn-primary btn-xs">
          {actions.callAmount > 0 ? `Call ${actions.callAmount}` : 'Check'}
        </button>
        <button
          type="button"
          onClick={() => act(game.currentBet === 0 ? 'bet' : 'raise')}
          disabled={
            !heroTurn ||
            (game.currentBet === 0 ? !actions.canBet : !actions.canRaise)
          }
          className="btn btn-secondary btn-xs">
          {game.currentBet === 0
            ? `Bet ${actions.betAmount}`
            : `Raise to ${actions.raiseTo}`}
        </button>
      </div>
    );

  return (
    <div className="border-success/30 bg-base-200 relative min-h-0 flex-1 overflow-hidden rounded-3xl border shadow-inner">
      <div className="from-success/10 via-base-200 to-success/20 absolute inset-0 bg-gradient-to-br" />

      <div className="border-success/40 bg-success/25 absolute inset-x-[17%] inset-y-[15%] rounded-[50%] border-[10px] shadow-2xl">
        <div className="border-success-content/20 from-success/35 to-success/15 h-full w-full rounded-[50%] border bg-gradient-to-br shadow-inner" />
      </div>

      <div className="absolute top-1/2 left-1/2 z-10 flex w-full max-w-xl -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 px-4 text-center sm:gap-3">
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] sm:text-xs">
          <span className="badge badge-neutral badge-sm">
            {streetLabel(game)}
          </span>
          <span className="badge badge-outline badge-sm">
            hand {game.handNumber}
          </span>
          <span className="badge badge-outline badge-sm">
            current bet {game.currentBet}
          </span>
        </div>
        <h2 className="m-0 text-xl font-bold sm:text-3xl">
          Pot {potTotal(game).toLocaleString()}
        </h2>
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
          {Array.from({ length: 5 }, (_, index) => {
            const card = game.board[index];
            return card ? (
              <CardImage
                key={`${card}-${index}`}
                card={card}
                className="border-base-300 h-10 w-auto rounded-md border shadow-md sm:h-16 md:h-20"
              />
            ) : (
              <EmptyBoardCard key={`empty-${index}`} />
            );
          })}
        </div>
        <p className="text-base-content/55 m-0 hidden text-xs sm:block">
          Blinds {config.smallBlind}/{config.bigBlind} · cap{' '}
          {config.maxBetsPerStreet} bets
        </p>
      </div>

      <div className="absolute top-3 right-3 z-50 flex flex-col items-end gap-2">
        <div className="border-base-300 bg-base-100/95 flex items-center gap-1 rounded-full border p-1 shadow-lg backdrop-blur">
          <button
            type="button"
            aria-label="Remove computer player"
            onClick={() => changeComputerPlayers(-1)}
            disabled={computerPlayers <= config.minComputerPlayers}
            className="btn btn-circle btn-ghost btn-xs">
            <PiMinus className="h-4 w-4" />
          </button>
          <span className="min-w-16 text-center text-xs font-semibold">
            {computerPlayers + 1}/{config.maxPlayers} players
          </span>
          <button
            type="button"
            aria-label="Add computer player"
            onClick={() => changeComputerPlayers(1)}
            disabled={computerPlayers >= config.maxComputerPlayers}
            className="btn btn-circle btn-ghost btn-xs">
            <PiPlus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setIsInfoOpen(true)}
          className="btn btn-primary btn-xs shadow-lg"
          aria-label="Open table information">
          <PiInfo className="h-4 w-4" />
          Table info
        </button>
      </div>

      <div className="absolute inset-0 z-20">
        {TABLE_SEATS.map((seat) => {
          const seated = playersBySeat.get(seat.key);
          return (
            <div
              key={seat.key}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
              style={{
                left: seat.left,
                top: seat.top,
                zIndex: seat.zIndex,
              }}>
              <PlayerSeat
                player={seated?.player}
                isActing={seated?.index === game.actingIndex}
                isDealer={seated?.index === game.dealerIndex}
                revealCards={Boolean(seated?.player.isHuman) || revealCards}
              />
              {seat.key === 'bottom-center' && actionControls}
            </div>
          );
        })}
      </div>

      {isInfoOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
          onClick={() => setIsInfoOpen(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="playground-info-title"
            className="border-base-300 bg-base-100 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border shadow-2xl"
            onClick={(event) => event.stopPropagation()}>
            <div className="border-base-300 sticky top-0 z-10 flex items-center justify-between gap-3 border-b bg-inherit px-5 py-4">
              <div>
                <h2
                  id="playground-info-title"
                  className="m-0 text-xl font-bold">
                  Table information
                </h2>
                <p className="text-base-content/55 m-0 mt-1 text-xs">
                  Fixed-limit Texas hold’em, evaluated locally in your browser.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close table information"
                onClick={() => setIsInfoOpen(false)}
                className="btn btn-circle btn-ghost btn-sm">
                <PiX className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 px-5 py-5">
              <section>
                <h3 className="m-0 mb-3 text-sm font-bold tracking-wide uppercase">
                  Configuration
                </h3>
                <div className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border-base-300 bg-base-200/50 rounded-xl border p-3">
                    <p className="text-base-content/55 m-0">Players</p>
                    <p className="m-0 mt-1 font-bold">
                      {computerPlayers + 1}/{config.maxPlayers}
                    </p>
                  </div>
                  <div className="border-base-300 bg-base-200/50 rounded-xl border p-3">
                    <p className="text-base-content/55 m-0">Fixed limit</p>
                    <p className="m-0 mt-1 font-bold">
                      {config.smallBlind}/{config.bigBlind}
                    </p>
                  </div>
                  <div className="border-base-300 bg-base-200/50 rounded-xl border p-3">
                    <p className="text-base-content/55 m-0">Starting stack</p>
                    <p className="m-0 mt-1 font-bold">
                      {config.startingStack.toLocaleString()}
                    </p>
                  </div>
                  <div className="border-base-300 bg-base-200/50 rounded-xl border p-3">
                    <p className="text-base-content/55 m-0">Betting cap</p>
                    <p className="m-0 mt-1 font-bold">
                      {config.maxBetsPerStreet} bets
                    </p>
                  </div>
                </div>
                <p className="text-base-content/55 m-0 mt-3 text-sm">
                  Practice fixed-limit Texas hold’em against{' '}
                  {config.minComputerPlayers}–{config.maxComputerPlayers}{' '}
                  computer players. The table never exceeds {config.maxPlayers}{' '}
                  players including you, and nothing is uploaded.
                </p>
              </section>

              <section>
                <h3 className="m-0 mb-3 flex items-center gap-2 text-sm font-bold tracking-wide uppercase">
                  <PiCoin className="text-primary h-4 w-4" />
                  Result
                </h3>
                {game.winners.length > 0 ? (
                  <div className="space-y-2">
                    {game.winners.map((winner) => {
                      const player = game.players[winner.playerId];
                      return (
                        <div
                          key={`${winner.playerId}-${winner.category}`}
                          className="alert alert-success px-3 py-2 text-sm">
                          <span>
                            {player.name} wins {winner.amount}
                            {winner.uncontested
                              ? ' uncontested'
                              : ` with ${categoryLabel(winner.category)}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-base-content/55 m-0 text-sm">
                    No winner yet. Play through the streets or fold every
                    opponent out of the hand.
                  </p>
                )}
              </section>

              <section>
                <h3 className="m-0 mb-3 flex items-center gap-2 text-sm font-bold tracking-wide uppercase">
                  <PiCards className="text-primary h-4 w-4" />
                  Hand log
                </h3>
                <ol className="m-0 max-h-72 list-none space-y-2 overflow-y-auto p-0">
                  {game.log.map((entry, index) => (
                    <li
                      key={`${index}-${entry}`}
                      className="border-base-300 bg-base-200/50 rounded-lg border px-3 py-2 text-xs">
                      {entry}
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
