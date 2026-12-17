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
fn equity_result(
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
fn evaluate_result(cards: &str) -> Result<poker::HandValue, String> {
    let hand = poker::cards(cards)?;
    poker::evaluate_best(&hand)
}

#[wasm_bindgen]
pub fn evaluate(cards: &str) -> JsValue {
    or_null(evaluate_result(cards))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn seeded_equity_is_deterministic() {
        let a = equity_result("As,Ah", "", 1, 100, 7).unwrap();
        let b = equity_result("As,Ah", "", 1, 100, 7).unwrap();
        assert_eq!(a.wins, b.wins);
        assert_eq!(a.equity, b.equity);
        let json = serde_json::to_string(&a).unwrap();
        assert!(json.contains("\"iterations\":100"));
        assert!(json.contains("\"equity\":"));
    }

    #[test]
    fn invalid_input_errors() {
        assert!(equity_result("As,As", "", 1, 100, 7).is_err());
        assert!(evaluate_result("As Ks").is_err());
    }

    #[test]
    fn evaluate_serializes() {
        let value = evaluate_result("As Ks Qs Js Ts").unwrap();
        let json = serde_json::to_string(&value).unwrap();
        assert!(json.contains("straight_flush"));
    }
}
