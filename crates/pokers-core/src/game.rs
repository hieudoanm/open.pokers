//! Fixed-limit Texas hold'em table engine used by the desktop playground.
//!
//! The engine intentionally uses fixed-limit betting with a four-bet cap. That
//! keeps every hand free of side pots while preserving the real betting-round
//! structure: blinds, preflop/flop/turn/river action, folds, bets, raises and
//! showdown evaluation through `evaluate_best`.

use crate::card::{Card, deck};
use crate::evaluate::{HandCategory, evaluate_best};
use crate::rng::Rng;
use serde::{Deserialize, Serialize};

mod u64_string {
    use serde::{Deserializer, Serializer, de};

    pub fn serialize<S>(value: &u64, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: Serializer,
    {
        serializer.collect_str(value)
    }

    pub fn deserialize<'de, D>(deserializer: D) -> Result<u64, D::Error>
    where
        D: Deserializer<'de>,
    {
        struct Visitor;

        impl de::Visitor<'_> for Visitor {
            type Value = u64;

            fn expecting(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
                formatter.write_str("a u64 encoded as a decimal string")
            }

            fn visit_str<E>(self, value: &str) -> Result<u64, E>
            where
                E: de::Error,
            {
                value.parse().map_err(E::custom)
            }

            fn visit_u64<E>(self, value: u64) -> Result<u64, E> {
                Ok(value)
            }
        }

        deserializer.deserialize_any(Visitor)
    }
}

pub const MIN_COMPUTER_PLAYERS: usize = 1;
pub const MAX_COMPUTER_PLAYERS: usize = 9;
pub const STARTING_STACK: u32 = 1_000;
pub const SMALL_BLIND: u32 = 10;
pub const BIG_BLIND: u32 = 20;
pub const MAX_BETS_PER_STREET: u32 = 4;
const MINIMUM_BANKROLL: u32 = 500;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Street {
    Preflop,
    Flop,
    Turn,
    River,
    Complete,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PlayerAction {
    Fold,
    Check,
    Call,
    Bet,
    Raise,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Player {
    pub id: usize,
    pub name: String,
    pub is_human: bool,
    pub hole_cards: Vec<String>,
    pub stack: u32,
    pub street_bet: u32,
    pub committed: u32,
    pub folded: bool,
    pub acted: bool,
    pub last_action: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Winner {
    pub player_id: usize,
    pub amount: u32,
    pub category: String,
    pub uncontested: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct GameState {
    pub players: Vec<Player>,
    pub deck: Vec<String>,
    pub board: Vec<String>,
    pub street: Street,
    pub dealer_index: usize,
    pub acting_index: usize,
    pub current_bet: u32,
    pub bets_this_street: u32,
    pub pot: u32,
    pub hand_number: u32,
    pub log: Vec<String>,
    pub winners: Vec<Winner>,
    #[serde(with = "u64_string")]
    pub rng_state: u64,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct AvailableActions {
    pub can_act: bool,
    pub can_fold: bool,
    pub can_check: bool,
    pub can_bet: bool,
    pub can_raise: bool,
    pub call_amount: u32,
    pub bet_amount: u32,
    pub raise_to: u32,
    pub raise_cost: u32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct GameConfig {
    pub min_computer_players: usize,
    pub max_computer_players: usize,
    pub starting_stack: u32,
    pub small_blind: u32,
    pub big_blind: u32,
    pub max_bets_per_street: u32,
    pub max_players: usize,
}

pub fn game_config() -> GameConfig {
    GameConfig {
        min_computer_players: MIN_COMPUTER_PLAYERS,
        max_computer_players: MAX_COMPUTER_PLAYERS,
        starting_stack: STARTING_STACK,
        small_blind: SMALL_BLIND,
        big_blind: BIG_BLIND,
        max_bets_per_street: MAX_BETS_PER_STREET,
        max_players: MAX_COMPUTER_PLAYERS + 1,
    }
}

fn bet_size_for(street: Street) -> u32 {
    match street {
        Street::Preflop | Street::Flop => BIG_BLIND,
        Street::Turn | Street::River => BIG_BLIND * 2,
        Street::Complete => 0,
    }
}

fn active_indices(players: &[Player]) -> Vec<usize> {
    players
        .iter()
        .enumerate()
        .filter_map(|(index, player)| (!player.folded).then_some(index))
        .collect()
}

fn next_active_index(players: &[Player], from_index: usize) -> Option<usize> {
    (1..=players.len())
        .map(|step| (from_index + step) % players.len())
        .find(|index| !players[*index].folded)
}

fn pay_chips(player: &mut Player, amount: u32) -> u32 {
    let paid = amount.min(player.stack);
    player.stack -= paid;
    player.street_bet += paid;
    player.committed += paid;
    paid
}

fn make_players(computer_players: usize) -> Vec<Player> {
    let mut players = vec![Player {
        id: 0,
        name: "You".to_string(),
        is_human: true,
        hole_cards: Vec::new(),
        stack: STARTING_STACK,
        street_bet: 0,
        committed: 0,
        folded: false,
        acted: false,
        last_action: String::new(),
    }];
    players.extend((1..=computer_players).map(|id| Player {
        id,
        name: format!("Computer {id}"),
        is_human: false,
        hole_cards: Vec::new(),
        stack: STARTING_STACK,
        street_bet: 0,
        committed: 0,
        folded: false,
        acted: false,
        last_action: String::new(),
    }));
    players
}

fn empty_game(computer_players: usize, seed: u64) -> GameState {
    let player_count = computer_players + 1;
    GameState {
        players: make_players(computer_players),
        deck: Vec::new(),
        board: Vec::new(),
        street: Street::Preflop,
        dealer_index: player_count - 1,
        acting_index: 0,
        current_bet: 0,
        bets_this_street: 0,
        pot: 0,
        hand_number: 0,
        log: Vec::new(),
        winners: Vec::new(),
        rng_state: seed,
    }
}

fn shuffled_deck(rng: &mut Rng) -> Vec<String> {
    let mut cards: Vec<String> = deck().iter().map(ToString::to_string).collect();
    for index in (1..cards.len()).rev() {
        let swap_index = rng.below(index + 1);
        cards.swap(index, swap_index);
    }
    cards
}

fn start_hand_with_rng(state: &GameState, rng: &mut Rng) -> GameState {
    let hand_number = state.hand_number + 1;
    let dealer_index = (state.dealer_index + 1) % state.players.len();
    let shuffled = shuffled_deck(rng);
    let mut cursor = 0;
    let mut players: Vec<Player> = state
        .players
        .iter()
        .map(|player| Player {
            hole_cards: Vec::new(),
            stack: if player.stack < MINIMUM_BANKROLL {
                STARTING_STACK
            } else {
                player.stack
            },
            street_bet: 0,
            committed: 0,
            folded: false,
            acted: false,
            last_action: String::new(),
            ..player.clone()
        })
        .collect();

    for _round in 0..2 {
        for player in &mut players {
            player.hole_cards.push(shuffled[cursor].clone());
            cursor += 1;
        }
    }

    let small_blind_index = if players.len() == 2 {
        dealer_index
    } else {
        next_active_index(&players, dealer_index).expect("players are active at hand start")
    };
    let big_blind_index =
        next_active_index(&players, small_blind_index).expect("players are active at hand start");
    pay_chips(&mut players[small_blind_index], SMALL_BLIND);
    pay_chips(&mut players[big_blind_index], BIG_BLIND);

    let acting_index =
        next_active_index(&players, big_blind_index).expect("players are active at hand start");
    let dealer_name = players[dealer_index].name.clone();
    let dealer_verb = if players[dealer_index].is_human {
        "have"
    } else {
        "has"
    };

    GameState {
        players,
        deck: shuffled[cursor..].to_vec(),
        board: Vec::new(),
        street: Street::Preflop,
        dealer_index,
        acting_index,
        current_bet: BIG_BLIND,
        bets_this_street: 1,
        pot: 0,
        hand_number,
        log: vec![format!(
            "Hand {}: {} {} the button. Blinds {SMALL_BLIND}/{BIG_BLIND}.",
            hand_number, dealer_name, dealer_verb
        )],
        winners: Vec::new(),
        rng_state: state.rng_state,
    }
}

pub fn create_game(computer_players: usize, seed: u64) -> Result<GameState, String> {
    if !(MIN_COMPUTER_PLAYERS..=MAX_COMPUTER_PLAYERS).contains(&computer_players) {
        return Err(format!(
            "computer players must be {MIN_COMPUTER_PLAYERS}–{MAX_COMPUTER_PLAYERS}"
        ));
    }
    let state = empty_game(computer_players, seed);
    let mut rng = Rng::new(seed);
    let mut game = start_hand_with_rng(&state, &mut rng);
    game.rng_state = rng.state();
    Ok(game)
}

pub fn next_hand(state: &GameState) -> GameState {
    let mut rng = Rng::new(state.rng_state);
    let mut game = start_hand_with_rng(state, &mut rng);
    game.rng_state = rng.state();
    game
}

pub fn available_actions(state: &GameState, player_index: usize) -> AvailableActions {
    let Some(player) = state.players.get(player_index) else {
        return AvailableActions {
            can_act: false,
            can_fold: false,
            can_check: false,
            can_bet: false,
            can_raise: false,
            call_amount: 0,
            bet_amount: 0,
            raise_to: 0,
            raise_cost: 0,
        };
    };
    let can_act =
        state.street != Street::Complete && state.acting_index == player_index && !player.folded;
    let call_amount = if can_act {
        state.current_bet.saturating_sub(player.street_bet)
    } else {
        0
    };
    let bet_amount = bet_size_for(state.street);
    let raise_to = state.current_bet.saturating_add(bet_amount);
    let raise_cost = if can_act {
        raise_to.saturating_sub(player.street_bet)
    } else {
        0
    };
    let can_open = can_act && state.bets_this_street < MAX_BETS_PER_STREET;
    AvailableActions {
        can_act,
        can_fold: can_act,
        can_check: can_act && call_amount == 0,
        can_bet: can_act && state.current_bet == 0 && can_open && player.stack >= bet_amount,
        can_raise: can_act && state.current_bet > 0 && can_open && player.stack >= raise_cost,
        call_amount,
        bet_amount,
        raise_to,
        raise_cost,
    }
}

fn round_complete(players: &[Player], current_bet: u32) -> bool {
    active_indices(players)
        .into_iter()
        .all(|index| players[index].acted && players[index].street_bet == current_bet)
}

fn settle_uncontested(mut state: GameState) -> GameState {
    let final_pot = state.pot
        + state
            .players
            .iter()
            .map(|player| player.street_bet)
            .sum::<u32>();
    for player in &mut state.players {
        player.street_bet = 0;
    }
    let winner_index = active_indices(&state.players)[0];
    state.players[winner_index].stack += final_pot;
    let winner = state.players[winner_index].clone();
    state.street = Street::Complete;
    state.acting_index = state.players.len();
    state.pot = final_pot;
    state.winners = vec![Winner {
        player_id: winner.id,
        amount: final_pot,
        category: "uncontested".to_string(),
        uncontested: true,
    }];
    state
        .log
        .push(format!("{} wins {final_pot} uncontested.", winner.name));
    state
}

fn parse_cards(cards: &[String]) -> Result<Vec<Card>, String> {
    cards.iter().map(|card| Card::parse(card)).collect()
}

fn settle_showdown(mut state: GameState) -> Result<GameState, String> {
    let final_pot = state.pot
        + state
            .players
            .iter()
            .map(|player| player.street_bet)
            .sum::<u32>();
    for player in &mut state.players {
        player.street_bet = 0;
    }
    let mut evaluations = Vec::new();
    for index in active_indices(&state.players) {
        let player = &state.players[index];
        let cards = parse_cards(
            &player
                .hole_cards
                .iter()
                .chain(state.board.iter())
                .cloned()
                .collect::<Vec<_>>(),
        )?;
        let evaluation = evaluate_best(&cards)?;
        evaluations.push((index, evaluation));
    }
    let best_score = evaluations
        .iter()
        .map(|(_, evaluation)| evaluation.score)
        .max()
        .ok_or_else(|| "no active players at showdown".to_string())?;
    let winning_evaluations: Vec<_> = evaluations
        .into_iter()
        .filter(|(_, evaluation)| evaluation.score == best_score)
        .collect();
    let share = final_pot / winning_evaluations.len() as u32;
    let remainder = final_pot % winning_evaluations.len() as u32;
    let mut winners = Vec::new();
    for (position, (player_index, evaluation)) in winning_evaluations.iter().enumerate() {
        let amount = share + u32::from(position == 0) * remainder;
        state.players[*player_index].stack += amount;
        winners.push(Winner {
            player_id: state.players[*player_index].id,
            amount,
            category: evaluation.category.as_key().to_string(),
            uncontested: false,
        });
    }
    let winner_text = winners
        .iter()
        .map(|winner| {
            let player = &state.players[winner.player_id];
            format!(
                "{} {} {} with {}",
                player.name,
                if player.is_human { "win" } else { "wins" },
                winner.amount,
                winner.category.replace('_', " ")
            )
        })
        .collect::<Vec<_>>()
        .join("; ");
    state.street = Street::Complete;
    state.acting_index = state.players.len();
    state.pot = final_pot;
    state.winners = winners;
    state.log.push(winner_text);
    Ok(state)
}

fn advance_street(mut state: GameState) -> Result<GameState, String> {
    let street_contributions = state
        .players
        .iter()
        .map(|player| player.street_bet)
        .sum::<u32>();
    for player in &mut state.players {
        player.street_bet = 0;
        player.acted = false;
    }
    state.pot += street_contributions;
    state.current_bet = 0;
    state.bets_this_street = 0;
    state.acting_index = state.players.len();

    if state.street == Street::River {
        return settle_showdown(state);
    }

    let card_count = if state.street == Street::Preflop {
        3
    } else {
        1
    };
    for _ in 0..card_count {
        if let Some(card) = state.deck.first().cloned() {
            state.deck.remove(0);
            state.board.push(card);
        }
    }
    state.street = match state.street {
        Street::Preflop => Street::Flop,
        Street::Flop => Street::Turn,
        _ => Street::River,
    };
    state.acting_index = next_active_index(&state.players, state.dealer_index)
        .ok_or_else(|| "no active player can act".to_string())?;
    let label = match state.street {
        Street::Flop => "Flop",
        Street::Turn => "Turn",
        _ => "River",
    };
    state
        .log
        .push(format!("{label}: {}", state.board.join(" ")));
    Ok(state)
}

fn after_action(mut state: GameState) -> Result<GameState, String> {
    if active_indices(&state.players).len() == 1 {
        return Ok(settle_uncontested(state));
    }
    if round_complete(&state.players, state.current_bet) {
        return advance_street(state);
    }
    state.acting_index = next_active_index(&state.players, state.acting_index)
        .ok_or_else(|| "no active player can act".to_string())?;
    Ok(state)
}

fn action_verb(player: &Player, verb: &str) -> String {
    if player.is_human {
        verb.to_string()
    } else {
        format!("{verb}s")
    }
}

pub fn perform_action(
    state: &GameState,
    player_index: usize,
    action: PlayerAction,
) -> Result<GameState, String> {
    let actions = available_actions(state, player_index);
    let valid = match action {
        PlayerAction::Fold => actions.can_act,
        PlayerAction::Check => actions.can_check,
        PlayerAction::Call => actions.can_act && actions.call_amount > 0,
        PlayerAction::Bet => actions.can_bet,
        PlayerAction::Raise => actions.can_raise,
    };
    if !valid {
        return Err(format!(
            "invalid {action:?} action for player {player_index}"
        ));
    }

    let mut next = state.clone();
    let bet_size = bet_size_for(state.street);
    let player_id = next.players[player_index].id;
    let action_text = {
        let player = &mut next.players[player_index];
        let text = match action {
            PlayerAction::Fold => {
                player.folded = true;
                format!("{} {}.", player.name, action_verb(player, "fold"))
            }
            PlayerAction::Check => {
                format!("{} {}.", player.name, action_verb(player, "check"))
            }
            PlayerAction::Call => {
                let paid = pay_chips(player, actions.call_amount);
                format!("{} {} {paid}.", player.name, action_verb(player, "call"))
            }
            PlayerAction::Bet => {
                let paid = pay_chips(player, bet_size.saturating_sub(player.street_bet));
                format!("{} {} {paid}.", player.name, action_verb(player, "bet"))
            }
            PlayerAction::Raise => {
                pay_chips(player, actions.raise_cost);
                format!(
                    "{} {} to {}.",
                    player.name,
                    action_verb(player, "raise"),
                    actions.raise_to
                )
            }
        };
        player.acted = true;
        player.last_action = format!("{action:?}").to_lowercase();
        text
    };
    if matches!(action, PlayerAction::Bet | PlayerAction::Raise) {
        next.current_bet = if action == PlayerAction::Bet {
            bet_size
        } else {
            actions.raise_to
        };
        next.bets_this_street += 1;
        for other in &mut next.players {
            if other.id != player_id && !other.folded {
                other.acted = false;
            }
        }
    }
    next.log.push(action_text);
    after_action(next)
}

fn category_strength(category: HandCategory) -> f64 {
    match category {
        HandCategory::HighCard => 0.16,
        HandCategory::OnePair => 0.42,
        HandCategory::TwoPair => 0.62,
        HandCategory::ThreeOfAKind => 0.74,
        HandCategory::Straight => 0.82,
        HandCategory::Flush => 0.86,
        HandCategory::FullHouse => 0.94,
        HandCategory::FourOfAKind => 0.98,
        HandCategory::StraightFlush => 1.0,
    }
}

fn preflop_strength(hole_cards: &[String]) -> Result<f64, String> {
    if hole_cards.len() != 2 {
        return Err("preflop strength requires exactly two hole cards".to_string());
    }
    let first = Card::parse(&hole_cards[0])?;
    let second = Card::parse(&hole_cards[1])?;
    let high = first.rank.max(second.rank) as f64;
    let low = first.rank.min(second.rank) as f64;
    let pair = first.rank == second.rank;
    let suited = first.suit == second.suit;
    let gap = first.rank.abs_diff(second.rank);
    let mut strength = (high / 14.0) * 0.45 + (low / 14.0) * 0.22;
    if pair {
        strength += 0.25 + (high / 14.0) * 0.08;
    }
    if suited {
        strength += 0.06;
    }
    if !pair && gap == 1 {
        strength += 0.06;
    }
    if !pair && gap == 2 {
        strength += 0.04;
    }
    if !pair && gap > 4 {
        strength -= 0.04;
    }
    Ok(strength.clamp(0.0, 0.98))
}

fn postflop_strength(hole_cards: &[String], board: &[String]) -> Result<f64, String> {
    let cards = parse_cards(
        &hole_cards
            .iter()
            .chain(board.iter())
            .cloned()
            .collect::<Vec<_>>(),
    )?;
    let evaluation = evaluate_best(&cards)?;
    let base = category_strength(evaluation.category);
    let kicker = f64::from(evaluation.tiebreakers.first().copied().unwrap_or(2)) / 14.0;
    Ok((base + kicker * 0.04).min(1.0))
}

pub fn machine_strength(state: &GameState, player_index: usize) -> Result<f64, String> {
    let player = state
        .players
        .get(player_index)
        .ok_or_else(|| format!("unknown player {player_index}"))?;
    if state.board.len() >= 3 {
        postflop_strength(&player.hole_cards, &state.board)
    } else {
        preflop_strength(&player.hole_cards)
    }
}

fn choose_machine_action(
    state: &GameState,
    player_index: usize,
    rng: &mut Rng,
) -> Result<PlayerAction, String> {
    let actions = available_actions(state, player_index);
    if !actions.can_act {
        return Err(format!("player {player_index} cannot act"));
    }
    let strength = machine_strength(state, player_index)?;
    let roll = rng.next_f64();
    let aggressive_action = if state.current_bet == 0 {
        PlayerAction::Bet
    } else {
        PlayerAction::Raise
    };
    let can_be_aggressive = if aggressive_action == PlayerAction::Bet {
        actions.can_bet
    } else {
        actions.can_raise
    };

    if actions.call_amount > 0 {
        let fold_threshold = if state.street == Street::Preflop {
            0.24
        } else {
            0.32
        };
        if strength < fold_threshold {
            return Ok(PlayerAction::Fold);
        }
        if strength < fold_threshold + 0.12 && roll < 0.35 {
            return Ok(PlayerAction::Fold);
        }
        if strength > 0.78 && can_be_aggressive && roll < 0.45 {
            return Ok(PlayerAction::Raise);
        }
        return Ok(PlayerAction::Call);
    }

    if strength > 0.74 && can_be_aggressive && roll < 0.65 {
        return Ok(aggressive_action);
    }
    if strength > 0.5 && can_be_aggressive && roll < 0.12 {
        return Ok(aggressive_action);
    }
    Ok(PlayerAction::Check)
}

pub fn perform_machine_action(state: &GameState) -> Result<GameState, String> {
    let player = state
        .players
        .get(state.acting_index)
        .ok_or_else(|| "unknown acting player".to_string())?;
    if player.is_human || state.street == Street::Complete {
        return Ok(state.clone());
    }
    let mut rng = Rng::new(state.rng_state);
    let action = choose_machine_action(state, state.acting_index, &mut rng)?;
    let mut next = perform_action(state, state.acting_index, action)?;
    next.rng_state = rng.state();
    Ok(next)
}

pub fn pot_total(state: &GameState) -> u32 {
    state.pot
        + state
            .players
            .iter()
            .map(|player| player.street_bet)
            .sum::<u32>()
}
