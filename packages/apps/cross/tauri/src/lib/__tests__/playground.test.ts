import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import { initSync } from '@open-pokers/wasm';

import {
  availableActions,
  createPlaygroundGame,
  performAction,
  performMachineAction,
  potTotal,
  startHand,
} from '@/lib/playground';
import type { GameState } from '@/lib/playground';

initSync({
  module: readFileSync(
    join(process.cwd(), 'node_modules/@open-pokers/wasm/pkg/pokers_wasm_bg.wasm')
  ),
});

describe('playground engine', () => {
  it('creates a ten-seat table with one human and nine computers', () => {
    const game = createPlaygroundGame(9, 7);

    expect(game.players).toHaveLength(10);
    expect(game.players[0].isHuman).toBe(true);
    expect(game.players[9].name).toBe('Computer 9');
    expect(game.players.every((player) => player.holeCards.length === 2)).toBe(
      true
    );
    const dealt = game.players.flatMap((player) => player.holeCards);
    expect(new Set(dealt).size).toBe(20);
    expect(game.deck).toHaveLength(32);
    expect(game.street).toBe('preflop');
    expect(game.currentBet).toBe(20);
    expect(potTotal(game)).toBe(30);
    expect(game.rngState).toMatch(/^\d+$/);
  });

  it('is deterministic for an explicit seed', () => {
    expect(createPlaygroundGame(3, 42)).toEqual(createPlaygroundGame(3, 42));
  });

  it('rejects computer counts outside one to nine', () => {
    expect(() => createPlaygroundGame(0, 7)).toThrow(
      /Could not create the playground table/
    );
    expect(() => createPlaygroundGame(10, 7)).toThrow(
      /Could not create the playground table/
    );
  });

  it('completes a heads-up preflop round and deals the flop', () => {
    let game = createPlaygroundGame(1, 2);
    expect(game.dealerIndex).toBe(0);
    expect(game.actingIndex).toBe(0);

    game = performAction(game, 0, 'call');
    expect(game.actingIndex).toBe(1);
    expect(game.players[0].streetBet).toBe(20);

    game = performAction(game, 1, 'check');
    expect(game.street).toBe('flop');
    expect(game.board).toHaveLength(3);
    expect(game.pot).toBe(40);
    expect(game.players.every((player) => player.streetBet === 0)).toBe(true);
    expect(game.log.at(-1)).toMatch(/^Flop: /);
  });

  it('caps fixed-limit betting at four bets on a street', () => {
    let game = createPlaygroundGame(1, 2);

    game = performAction(game, 0, 'raise');
    expect(game.currentBet).toBe(40);
    game = performAction(game, 1, 'raise');
    expect(game.currentBet).toBe(60);
    game = performAction(game, 0, 'raise');
    expect(game.currentBet).toBe(80);
    expect(game.betsThisStreet).toBe(4);

    expect(availableActions(game, 1).canRaise).toBe(false);
    expect(() => performAction(game, 1, 'raise')).toThrow(
      /Could not apply that action/
    );
  });

  it('awards the pot uncontested when everyone else folds', () => {
    let game = createPlaygroundGame(1, 2);
    game = performAction(game, 0, 'fold');

    expect(game.street).toBe('complete');
    expect(game.winners).toEqual([
      { playerId: 1, amount: 30, category: 'uncontested', uncontested: true },
    ]);
    expect(game.players[1].stack).toBe(1_010);
    expect(potTotal(game)).toBe(30);
    expect(game.players.every((player) => player.streetBet === 0)).toBe(true);
  });

  it('settles a showdown through pokers-core evaluation', () => {
    const base = createPlaygroundGame(1, 2);
    let game: GameState = {
      ...base,
      players: base.players.map((player, index) => ({
        ...player,
        holeCards: index === 0 ? ['Ts', '9s'] : ['Ac', 'Ad'],
        streetBet: 0,
        committed: 0,
        folded: false,
        acted: false,
      })),
      board: ['Ks', 'Qs', 'Js', '2c', '3d'],
      street: 'river',
      actingIndex: 0,
      currentBet: 0,
      betsThisStreet: 0,
      pot: 100,
      winners: [],
    };

    game = performAction(game, 0, 'check');
    game = performAction(game, 1, 'check');

    expect(game.street).toBe('complete');
    expect(game.winners).toEqual([
      {
        playerId: 0,
        amount: 100,
        category: 'straight_flush',
        uncontested: false,
      },
    ]);
    expect(game.players[0].stack).toBe(1_090);
    expect(potTotal(game)).toBe(100);
    expect(game.players.every((player) => player.streetBet === 0)).toBe(true);
    expect(game.log.at(-1)).toContain('You win 100');
  });

  it('rotates the dealer and rebuys very short stacks on the next hand', () => {
    const base = createPlaygroundGame(1, 2);
    const short = {
      ...base,
      players: base.players.map((player, index) => ({
        ...player,
        stack: index === 1 ? 100 : player.stack,
      })),
    };
    const next = startHand(short);

    expect(next.handNumber).toBe(base.handNumber + 1);
    expect(next.dealerIndex).toBe(1);
    expect(next.players[1].stack).toBe(990);
  });

  it('preserves full precision in the serialized RNG state', () => {
    const base = createPlaygroundGame(1, 2);
    const next = startHand({
      ...base,
      rngState: '18446744073709551615',
    });

    expect(next.handNumber).toBe(2);
    expect(next.rngState).toMatch(/^\d+$/);
  });

  it('auto-plays a multiway hand to completion without deadlocking', () => {
    let game = createPlaygroundGame(3, 2);
    let steps = 0;

    while (game.street !== 'complete' && steps < 500) {
      if (game.actingIndex === 0) {
        const actions = availableActions(game, 0);
        game = performAction(
          game,
          0,
          actions.callAmount > 0 ? 'call' : 'check'
        );
      } else {
        game = performMachineAction(game);
      }
      steps += 1;
    }

    expect(game.street).toBe('complete');
    expect(steps).toBeLessThan(500);
    expect(game.winners.length).toBeGreaterThan(0);
    expect(potTotal(game)).toBeGreaterThan(0);
  });

  it('rejects invalid serialized states and unknown actions', () => {
    const game = createPlaygroundGame(1, 2);

    expect(() =>
      performAction({ ...game, rngState: 'not-a-number' }, 0, 'call')
    ).toThrow(/Could not apply that action/);
    expect(() => performAction(game, 0, 'shove' as never)).toThrow(
      /Could not apply that action/
    );
  });
});
