'use client';

import { useEffect, useState } from 'react';
import type { FC } from 'react';
import {
  PiCards,
  PiCoin,
  PiCpu,
  PiPlay,
  PiPlusCircle,
  PiUser,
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
import type {
  GameState,
  Player,
  PlayerAction,
  PlaygroundConfig,
} from '@/lib/playground';
import { categoryLabel } from '@/lib/wasm';

const computerOptions = (config: PlaygroundConfig) =>
  Array.from(
    { length: config.maxComputerPlayers - config.minComputerPlayers + 1 },
    (_, index) => config.minComputerPlayers + index
  );

const streetLabel = (game: GameState): string =>
  game.street === 'complete'
    ? 'Hand complete'
    : `${game.street[0].toUpperCase()}${game.street.slice(1)}`;

const CardBack: FC = () => (
  <div className="border-primary/40 bg-primary text-primary-content flex h-14 w-10 items-center justify-center rounded-md border text-lg font-bold shadow-sm">
    ♠
  </div>
);

const EmptyBoardCard: FC = () => (
  <div className="border-base-300 text-base-content/30 flex h-16 w-11 items-center justify-center rounded-md border border-dashed text-xs font-bold">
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
          className="border-base-300 h-14 w-auto rounded-md border shadow-sm"
        />
      ))}
    </div>
  );
};

const PlayerPanel: FC<{
  player: Player;
  isActing: boolean;
  isDealer: boolean;
  revealCards: boolean;
}> = ({ player, isActing, isDealer, revealCards }) => (
  <article
    className={`rounded-xl border p-3 transition-colors ${
      isActing ? 'border-primary bg-primary/10' : 'border-base-300 bg-base-100'
    } ${player.folded ? 'opacity-55' : ''}`}>
    <div className="mb-2 flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          {player.isHuman ? (
            <PiUser className="text-primary h-4 w-4" />
          ) : (
            <PiCpu className="text-base-content/50 h-4 w-4" />
          )}
          <h3 className="m-0 truncate text-sm font-bold">{player.name}</h3>
          {isDealer && (
            <span
              className="badge badge-neutral badge-xs"
              title="Dealer button">
              D
            </span>
          )}
        </div>
        <p className="text-base-content/55 m-0 mt-0.5 text-xs">
          Stack {player.stack.toLocaleString()}
          {player.streetBet > 0 && ` · bet ${player.streetBet}`}
        </p>
      </div>
      {player.folded ? (
        <span className="badge badge-ghost badge-sm">folded</span>
      ) : isActing ? (
        <span className="badge badge-primary badge-sm">acting</span>
      ) : player.lastAction ? (
        <span className="badge badge-outline badge-sm">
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

export const PlaygroundTool: FC<{ seed?: number }> = ({ seed }) => {
  const [computerPlayers, setComputerPlayers] = useState(3);
  const [game, setGame] = useState<GameState>(() =>
    createPlaygroundGame(3, seed)
  );
  const config = playgroundConfig();

  useEffect(() => {
    const actor = game.players[game.actingIndex];
    if (!actor || actor.isHuman || game.street === 'complete') return;
    const timeout = window.setTimeout(() => {
      setGame((current) => performMachineAction(current));
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [game]);

  const hero = game.players[0];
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

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <section className="space-y-4">
        <div className="card border-base-300 bg-base-100 border">
          <div className="card-body gap-4 p-4 md:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <label className="form-control w-full max-w-52">
                <span className="label-text mb-1 text-xs font-semibold">
                  Computer players
                </span>
                <select
                  value={computerPlayers}
                  onChange={(event) => resetTable(Number(event.target.value))}
                  className="select select-bordered select-sm"
                  aria-label="Computer players">
                  {computerOptions(config).map((count) => (
                    <option key={count} value={count}>
                      {count} computer{count === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="badge badge-outline">
                  {computerPlayers + 1}/{config.maxPlayers} players
                </span>
                <span className="badge badge-outline">
                  fixed limit {config.smallBlind}/{config.bigBlind}
                </span>
                <span className="badge badge-outline">
                  hand {game.handNumber}
                </span>
              </div>
            </div>
            <p className="text-base-content/55 m-0 text-xs">
              Practice fixed-limit Texas hold’em against{' '}
              {config.minComputerPlayers}–{config.maxComputerPlayers} computer
              players. The table never exceeds {config.maxPlayers} players
              including you.
            </p>
          </div>
        </div>

        <div className="card border-success/30 bg-success/10 overflow-hidden border">
          <div className="card-body gap-5 p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base-content/55 m-0 text-xs font-semibold tracking-wide uppercase">
                  {streetLabel(game)}
                </p>
                <h2 className="m-0 mt-1 text-2xl font-bold">
                  Pot {potTotal(game).toLocaleString()}
                </h2>
              </div>
              <div className="text-right text-xs">
                <p className="m-0 font-semibold">
                  Current bet {game.currentBet}
                </p>
                <p className="text-base-content/55 m-0 mt-0.5">
                  Blinds {config.smallBlind}/{config.bigBlind} · cap{' '}
                  {config.maxBetsPerStreet} bets
                </p>
              </div>
            </div>

            <div>
              <p className="text-base-content/55 mb-2 text-xs font-semibold tracking-wide uppercase">
                Community cards
              </p>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 5 }, (_, index) => {
                  const card = game.board[index];
                  return card ? (
                    <CardImage
                      key={`${card}-${index}`}
                      card={card}
                      className="border-base-300 h-20 w-auto rounded-md border shadow-sm"
                    />
                  ) : (
                    <EmptyBoardCard key={`empty-${index}`} />
                  );
                })}
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {game.players.map((player, index) => (
                <PlayerPanel
                  key={player.id}
                  player={player}
                  isActing={game.actingIndex === index}
                  isDealer={game.dealerIndex === index}
                  revealCards={player.isHuman || revealCards}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="card border-base-300 bg-base-100 border">
          <div className="card-body gap-4 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="m-0 text-lg font-bold">Your action</h2>
                <p className="text-base-content/55 m-0 mt-1 text-xs">
                  {heroTurn
                    ? actions.callAmount > 0
                      ? `${actions.callAmount} to call.`
                      : 'You can check or open the betting.'
                    : game.street === 'complete'
                      ? 'The hand is complete.'
                      : 'Waiting for the computer players.'}
                </p>
              </div>
              <div className="text-right">
                <p className="m-0 text-xs font-semibold">Your cards</p>
                <div className="mt-1 flex justify-end">
                  <HoleCards cards={hero.holeCards} hidden={false} />
                </div>
              </div>
            </div>

            {game.street === 'complete' ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGame((current) => startHand(current))}
                  className="btn btn-primary btn-sm">
                  <PiPlay className="h-4 w-4" />
                  Deal next hand
                </button>
                <button
                  type="button"
                  onClick={() => resetTable(computerPlayers)}
                  className="btn btn-outline btn-sm">
                  <PiPlusCircle className="h-4 w-4" />
                  Restart table
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => act('fold')}
                  disabled={!heroTurn}
                  className="btn btn-outline btn-error btn-sm">
                  Fold
                </button>
                <button
                  type="button"
                  onClick={() => act(actions.callAmount > 0 ? 'call' : 'check')}
                  disabled={!heroTurn}
                  className="btn btn-primary btn-sm">
                  {actions.callAmount > 0
                    ? `Call ${actions.callAmount}`
                    : 'Check'}
                </button>
                <button
                  type="button"
                  onClick={() => act(game.currentBet === 0 ? 'bet' : 'raise')}
                  disabled={
                    !heroTurn ||
                    (game.currentBet === 0
                      ? !actions.canBet
                      : !actions.canRaise)
                  }
                  className="btn btn-secondary btn-sm">
                  {game.currentBet === 0
                    ? `Bet ${actions.betAmount}`
                    : `Raise to ${actions.raiseTo}`}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <div className="card border-base-300 bg-base-100 border">
          <div className="card-body gap-3 p-4 md:p-5">
            <h2 className="m-0 flex items-center gap-2 text-lg font-bold">
              <PiCoin className="text-primary h-5 w-5" />
              Result
            </h2>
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
                No winner yet. Play through the streets or fold every opponent
                out of the hand.
              </p>
            )}
          </div>
        </div>

        <div className="card border-base-300 bg-base-100 border">
          <div className="card-body gap-3 p-4 md:p-5">
            <h2 className="m-0 flex items-center gap-2 text-lg font-bold">
              <PiCards className="text-primary h-5 w-5" />
              Hand log
            </h2>
            <ol className="m-0 max-h-[520px] list-none space-y-2 overflow-y-auto p-0">
              {game.log.map((entry, index) => (
                <li
                  key={`${index}-${entry}`}
                  className="border-base-300 bg-base-200/50 rounded-lg border px-3 py-2 text-xs">
                  {entry}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </aside>
    </div>
  );
};
