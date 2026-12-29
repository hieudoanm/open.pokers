import {
  playground_action,
  playground_available_actions,
  playground_config,
  playground_create,
  playground_machine_action,
  playground_next_hand,
  playground_pot_total,
} from '@open-pokers/wasm';

import { parseWasm } from '@/lib/wasm';

export type Street = 'preflop' | 'flop' | 'turn' | 'river' | 'complete';
export type PlayerAction = 'fold' | 'check' | 'call' | 'bet' | 'raise';

export interface Player {
  id: number;
  name: string;
  isHuman: boolean;
  holeCards: string[];
  stack: number;
  streetBet: number;
  committed: number;
  folded: boolean;
  acted: boolean;
  lastAction: string;
}

export interface Winner {
  playerId: number;
  amount: number;
  category: string;
  uncontested: boolean;
}

export interface GameState {
  players: Player[];
  deck: string[];
  board: string[];
  street: Street;
  dealerIndex: number;
  actingIndex: number;
  currentBet: number;
  betsThisStreet: number;
  pot: number;
  handNumber: number;
  log: string[];
  winners: Winner[];
  rngState: string;
}

export interface AvailableActions {
  canAct: boolean;
  canFold: boolean;
  canCheck: boolean;
  canBet: boolean;
  canRaise: boolean;
  callAmount: number;
  betAmount: number;
  raiseTo: number;
  raiseCost: number;
}

export interface PlaygroundConfig {
  minComputerPlayers: number;
  maxComputerPlayers: number;
  startingStack: number;
  smallBlind: number;
  bigBlind: number;
  maxBetsPerStreet: number;
  maxPlayers: number;
}

interface WirePlayer {
  id: number;
  name: string;
  is_human: boolean;
  hole_cards: string[];
  stack: number;
  street_bet: number;
  committed: number;
  folded: boolean;
  acted: boolean;
  last_action: string;
}

interface WireWinner {
  player_id: number;
  amount: number;
  category: string;
  uncontested: boolean;
}

interface WireGameState {
  players: WirePlayer[];
  deck: string[];
  board: string[];
  street: Street;
  dealer_index: number;
  acting_index: number;
  current_bet: number;
  bets_this_street: number;
  pot: number;
  hand_number: number;
  log: string[];
  winners: WireWinner[];
  rng_state: string;
}

interface WireAvailableActions {
  can_act: boolean;
  can_fold: boolean;
  can_check: boolean;
  can_bet: boolean;
  can_raise: boolean;
  call_amount: number;
  bet_amount: number;
  raise_to: number;
  raise_cost: number;
}

interface WirePlaygroundConfig {
  min_computer_players: number;
  max_computer_players: number;
  starting_stack: number;
  small_blind: number;
  big_blind: number;
  max_bets_per_street: number;
  max_players: number;
}

const playerFromWire = (player: WirePlayer): Player => ({
  id: player.id,
  name: player.name,
  isHuman: player.is_human,
  holeCards: [...player.hole_cards],
  stack: player.stack,
  streetBet: player.street_bet,
  committed: player.committed,
  folded: player.folded,
  acted: player.acted,
  lastAction: player.last_action,
});

const playerToWire = (player: Player): WirePlayer => ({
  id: player.id,
  name: player.name,
  is_human: player.isHuman,
  hole_cards: [...player.holeCards],
  stack: player.stack,
  street_bet: player.streetBet,
  committed: player.committed,
  folded: player.folded,
  acted: player.acted,
  last_action: player.lastAction,
});

const winnerFromWire = (winner: WireWinner): Winner => ({
  playerId: winner.player_id,
  amount: winner.amount,
  category: winner.category,
  uncontested: winner.uncontested,
});

const winnerToWire = (winner: Winner): WireWinner => ({
  player_id: winner.playerId,
  amount: winner.amount,
  category: winner.category,
  uncontested: winner.uncontested,
});

const stateFromWire = (state: WireGameState): GameState => ({
  players: state.players.map(playerFromWire),
  deck: [...state.deck],
  board: [...state.board],
  street: state.street,
  dealerIndex: state.dealer_index,
  actingIndex: state.acting_index,
  currentBet: state.current_bet,
  betsThisStreet: state.bets_this_street,
  pot: state.pot,
  handNumber: state.hand_number,
  log: [...state.log],
  winners: state.winners.map(winnerFromWire),
  rngState: state.rng_state,
});

const stateToWire = (state: GameState): WireGameState => ({
  players: state.players.map(playerToWire),
  deck: [...state.deck],
  board: [...state.board],
  street: state.street,
  dealer_index: state.dealerIndex,
  acting_index: state.actingIndex,
  current_bet: state.currentBet,
  bets_this_street: state.betsThisStreet,
  pot: state.pot,
  hand_number: state.handNumber,
  log: [...state.log],
  winners: state.winners.map(winnerToWire),
  rng_state: state.rngState,
});

const actionsFromWire = (actions: WireAvailableActions): AvailableActions => ({
  canAct: actions.can_act,
  canFold: actions.can_fold,
  canCheck: actions.can_check,
  canBet: actions.can_bet,
  canRaise: actions.can_raise,
  callAmount: actions.call_amount,
  betAmount: actions.bet_amount,
  raiseTo: actions.raise_to,
  raiseCost: actions.raise_cost,
});

const configFromWire = (config: WirePlaygroundConfig): PlaygroundConfig => ({
  minComputerPlayers: config.min_computer_players,
  maxComputerPlayers: config.max_computer_players,
  startingStack: config.starting_stack,
  smallBlind: config.small_blind,
  bigBlind: config.big_blind,
  maxBetsPerStreet: config.max_bets_per_street,
  maxPlayers: config.max_players,
});

const parseRequired = <T>(raw: unknown, message: string): T => {
  const parsed = parseWasm<T>(raw);
  if (!parsed) throw new Error(message);
  return parsed;
};

const stateJson = (state: GameState): string =>
  JSON.stringify(stateToWire(state));

export const playgroundConfig = (): PlaygroundConfig =>
  configFromWire(
    parseRequired<WirePlaygroundConfig>(
      playground_config(),
      'Could not read the playground configuration.'
    )
  );

export const createPlaygroundGame = (
  computerPlayers: number,
  seed = -1
): GameState =>
  stateFromWire(
    parseRequired<WireGameState>(
      playground_create(computerPlayers, BigInt(seed)),
      'Could not create the playground table.'
    )
  );

export const startHand = (state: GameState): GameState =>
  stateFromWire(
    parseRequired<WireGameState>(
      playground_next_hand(stateJson(state)),
      'Could not start the next hand.'
    )
  );

export const availableActions = (
  state: GameState,
  playerIndex: number
): AvailableActions =>
  actionsFromWire(
    parseRequired<WireAvailableActions>(
      playground_available_actions(stateJson(state), playerIndex),
      'Could not read the available actions.'
    )
  );

export const performAction = (
  state: GameState,
  playerIndex: number,
  action: PlayerAction
): GameState =>
  stateFromWire(
    parseRequired<WireGameState>(
      playground_action(stateJson(state), playerIndex, action),
      'Could not apply that action.'
    )
  );

export const performMachineAction = (state: GameState): GameState =>
  stateFromWire(
    parseRequired<WireGameState>(
      playground_machine_action(stateJson(state)),
      'Could not apply the computer action.'
    )
  );

export const potTotal = (state: GameState): number =>
  parseRequired<number>(
    playground_pot_total(stateJson(state)),
    'Could not read the pot total.'
  );
