//! `pokers-core` — poker cards, hand evaluation and Monte Carlo equity.
//!
//! The crate has no CLI or browser concerns: it evaluates Texas hold'em
//! hands and simulates showdown equities with a deterministic PRNG.

mod card;
mod evaluate;
mod rng;
mod simulation;

pub use card::{Card, Suit, card, cards, deck, ensure_unique};
pub use evaluate::{HandCategory, HandValue, evaluate_best, evaluate_five};
pub use rng::Rng;
pub use simulation::{EquityResult, HandCategoryCount, simulate_equity};
