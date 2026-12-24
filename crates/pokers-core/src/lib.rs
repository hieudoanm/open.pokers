//! `pokers-core` — poker cards, hand evaluation and Monte Carlo equity.
//!
//! The crate has no CLI or browser concerns: it evaluates Texas hold'em
//! hands and simulates showdown equities with a deterministic PRNG.

mod card;
mod evaluate;
mod game;
mod rng;
mod simulation;

pub use card::{Card, Suit, card, cards, deck, ensure_unique};
pub use evaluate::{HandCategory, HandValue, evaluate_best, evaluate_five};
pub use game::{
    AvailableActions, GameConfig, GameState, Player, PlayerAction, Street, Winner,
    available_actions, create_game, game_config, machine_strength, next_hand, perform_action,
    perform_machine_action, pot_total,
};
pub use rng::Rng;
pub use simulation::{EquityResult, HandCategoryCount, simulate_equity};
