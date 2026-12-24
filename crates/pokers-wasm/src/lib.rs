//! `pokers-wasm` — WebAssembly bindings for the `poker` core crate.
//!
//! Exports return `JsValue` strings holding serialized JSON, matching the
//! conventions used by the other hieudoanm Rust/WASM projects.

#[cfg(target_arch = "wasm32")]
use std::sync::atomic::{AtomicU64, Ordering};
use wasm_bindgen::prelude::*;

#[cfg(target_arch = "wasm32")]
static SEED_COUNTER: AtomicU64 = AtomicU64::new(0);

fn entropy_seed() -> u64 {
    #[cfg(target_arch = "wasm32")]
    {
        let now = js_sys::Date::now() as u64;
        now.wrapping_mul(0x9E37_79B9_7F4A_7C15)
            .wrapping_add(SEED_COUNTER.fetch_add(1, Ordering::Relaxed))
    }
    #[cfg(not(target_arch = "wasm32"))]
    {
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|duration| duration.as_nanos() as u64)
            .unwrap_or(0xACE1)
    }
}

fn to_js<T: serde::Serialize>(value: &T) -> JsValue {
    match serde_json::to_string(value) {
        Ok(json) => JsValue::from_str(&json),
        Err(_) => JsValue::NULL,
    }
}

fn or_null<T: serde::Serialize>(value: Result<T, String>) -> JsValue {
    match value {
        Ok(value) => to_js(&value),
        Err(_) => JsValue::NULL,
    }
}

fn seed_or_entropy(seed: i64) -> u64 {
    if seed >= 0 {
        seed as u64
    } else {
        entropy_seed()
    }
}

/// Monte Carlo Texas hold'em equity. `hero` must contain two cards; `board`
/// may be empty or contain up to five cards. Cards are comma/space separated
/// (`"As,Kh"`). Pass `seed` -1 for time-based entropy. Returns a JSON string
/// or `null` on invalid input.
pub fn equity_result(
    hero: &str,
    board: &str,
    opponents: usize,
    iterations: u32,
    seed: i64,
) -> Result<poker::EquityResult, String> {
    let hero_cards = poker::cards(hero)?;
    let board_cards = poker::cards(board)?;
    poker::simulate_equity(
        &hero_cards,
        &board_cards,
        opponents,
        iterations,
        seed_or_entropy(seed),
    )
}

#[wasm_bindgen]
pub fn equity(hero: &str, board: &str, opponents: usize, iterations: u32, seed: i64) -> JsValue {
    or_null(equity_result(hero, board, opponents, iterations, seed))
}

/// Evaluate the best five-card hand in five to seven comma/space-separated
/// cards. Returns a JSON string or `null` on invalid input.
pub fn evaluate_result(cards: &str) -> Result<poker::HandValue, String> {
    let hand = poker::cards(cards)?;
    poker::evaluate_best(&hand)
}

#[wasm_bindgen]
pub fn evaluate(cards: &str) -> JsValue {
    or_null(evaluate_result(cards))
}

fn parse_game_state(state: &str) -> Result<poker::GameState, String> {
    serde_json::from_str(state).map_err(|error| format!("invalid game state: {error}"))
}

fn parse_player_action(action: &str) -> Result<poker::PlayerAction, String> {
    match action {
        "fold" => Ok(poker::PlayerAction::Fold),
        "check" => Ok(poker::PlayerAction::Check),
        "call" => Ok(poker::PlayerAction::Call),
        "bet" => Ok(poker::PlayerAction::Bet),
        "raise" => Ok(poker::PlayerAction::Raise),
        other => Err(format!("unknown player action '{other}'")),
    }
}

pub fn playground_config_result() -> poker::GameConfig {
    poker::game_config()
}

/// Return the fixed-limit playground rule configuration.
#[wasm_bindgen]
pub fn playground_config() -> JsValue {
    to_js(&playground_config_result())
}

pub fn playground_create_result(
    computer_players: usize,
    seed: i64,
) -> Result<poker::GameState, String> {
    poker::create_game(computer_players, seed_or_entropy(seed))
}

/// Create a fixed-limit hold'em playground table with 1–9 computer players.
/// Returns a JSON game-state string or `null` for invalid input. Pass seed -1
/// for time-based entropy.
#[wasm_bindgen]
pub fn playground_create(computer_players: usize, seed: i64) -> JsValue {
    or_null(playground_create_result(computer_players, seed))
}

pub fn playground_next_hand_result(state: &str) -> Result<poker::GameState, String> {
    parse_game_state(state).map(|state| poker::next_hand(&state))
}

/// Start the next hand for a serialized playground state.
#[wasm_bindgen]
pub fn playground_next_hand(state: &str) -> JsValue {
    or_null(playground_next_hand_result(state))
}

pub fn playground_available_actions_result(
    state: &str,
    player_index: usize,
) -> Result<poker::AvailableActions, String> {
    parse_game_state(state).map(|state| poker::available_actions(&state, player_index))
}

/// Return the legal action envelope for one player in a serialized state.
#[wasm_bindgen]
pub fn playground_available_actions(state: &str, player_index: usize) -> JsValue {
    or_null(playground_available_actions_result(state, player_index))
}

pub fn playground_action_result(
    state: &str,
    player_index: usize,
    action: &str,
) -> Result<poker::GameState, String> {
    parse_game_state(state).and_then(|state| {
        parse_player_action(action)
            .and_then(|action| poker::perform_action(&state, player_index, action))
    })
}

/// Apply fold/check/call/bet/raise for a player in a serialized state.
#[wasm_bindgen]
pub fn playground_action(state: &str, player_index: usize, action: &str) -> JsValue {
    or_null(playground_action_result(state, player_index, action))
}

pub fn playground_machine_action_result(state: &str) -> Result<poker::GameState, String> {
    parse_game_state(state).and_then(|state| poker::perform_machine_action(&state))
}

/// Choose and apply the acting computer player's action.
#[wasm_bindgen]
pub fn playground_machine_action(state: &str) -> JsValue {
    or_null(playground_machine_action_result(state))
}
pub fn playground_pot_total_result(state: &str) -> Result<u32, String> {
    parse_game_state(state).map(|state| poker::pot_total(&state))
}

/// Return the pot plus all outstanding street bets for a serialized state.
#[wasm_bindgen]
pub fn playground_pot_total(state: &str) -> JsValue {
    or_null(playground_pot_total_result(state))
}
