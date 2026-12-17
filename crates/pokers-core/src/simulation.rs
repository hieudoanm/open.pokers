use crate::card::{Card, deck, ensure_unique};
use crate::evaluate::{HandCategory, evaluate_best};
use crate::rng::Rng;
use serde::Serialize;

/// Count of final hero hand categories observed during a simulation.
#[derive(Debug, Clone, Serialize)]
pub struct HandCategoryCount {
    pub category: HandCategory,
    pub count: u32,
    pub rate: f64,
}

/// Monte Carlo equity simulation result. Rates are percentages 0–100;
/// `equity` is the expected share of the pot, counting tied pots
/// fractionally.
#[derive(Debug, Clone, Serialize)]
pub struct EquityResult {
    pub iterations: u32,
    pub opponents: usize,
    pub seed: u64,
    pub hero: Vec<String>,
    pub board: Vec<String>,
    pub wins: u32,
    pub ties: u32,
    pub losses: u32,
    pub win_rate: f64,
    pub tie_rate: f64,
    pub loss_rate: f64,
    pub equity: f64,
    pub hand_categories: Vec<HandCategoryCount>,
}

fn validate(
    hero: &[Card],
    board: &[Card],
    opponents: usize,
    iterations: u32,
) -> Result<(), String> {
    if hero.len() != 2 {
        return Err(format!(
            "hero must have exactly 2 hole cards, got {}",
            hero.len()
        ));
    }
    if board.len() > 5 {
        return Err(format!(
            "board may have at most 5 cards, got {}",
            board.len()
        ));
    }
    if !(1..=9).contains(&opponents) {
        return Err(format!("opponents must be 1–9, got {opponents}"));
    }
    if iterations == 0 {
        return Err("iterations must be greater than zero".to_string());
    }
    let mut known = hero.to_vec();
    known.extend_from_slice(board);
    ensure_unique(&known)
}

/// Monte Carlo Texas hold'em equity for `hero` against `opponents` random
/// hands. `board` may contain zero, three, four or five known community
/// cards. Missing opponent hole cards and community cards are sampled
/// without replacement from the remaining deck.
pub fn simulate_equity(
    hero: &[Card],
    board: &[Card],
    opponents: usize,
    iterations: u32,
    seed: u64,
) -> Result<EquityResult, String> {
    validate(hero, board, opponents, iterations)?;

    let known: Vec<Card> = hero.iter().copied().chain(board.iter().copied()).collect();
    let base_deck: Vec<Card> = deck()
        .into_iter()
        .filter(|card| !known.contains(card))
        .collect();
    let missing_board = 5 - board.len();
    let cards_needed = opponents * 2 + missing_board;
    if cards_needed > base_deck.len() {
        return Err("not enough cards remaining for this simulation".to_string());
    }

    let mut rng = Rng::new(seed);
    let mut wins = 0u32;
    let mut ties = 0u32;
    let mut losses = 0u32;
    let mut equity_total = 0.0f64;
    let mut category_counts = [0u32; 9];

    for _ in 0..iterations {
        let mut shuffled = base_deck.clone();
        for index in 0..cards_needed {
            let swap = index + rng.below(shuffled.len() - index);
            shuffled.swap(index, swap);
        }

        let mut cursor = 0usize;
        let mut opponent_holes = Vec::with_capacity(opponents);
        for _ in 0..opponents {
            opponent_holes.push([shuffled[cursor], shuffled[cursor + 1]]);
            cursor += 2;
        }
        let mut community = board.to_vec();
        community.extend_from_slice(&shuffled[cursor..cursor + missing_board]);

        let hero_cards: Vec<Card> = hero
            .iter()
            .copied()
            .chain(community.iter().copied())
            .collect();
        let hero_value = evaluate_best(&hero_cards)?;
        category_counts[hero_value.category.index()] += 1;

        let mut best = hero_value.score;
        let mut best_count = 1usize;
        let mut hero_best = true;
        for hole in opponent_holes {
            let cards: Vec<Card> = hole
                .iter()
                .copied()
                .chain(community.iter().copied())
                .collect();
            let score = evaluate_best(&cards)?.score;
            if score > best {
                best = score;
                best_count = 1;
                hero_best = false;
            } else if score == best {
                best_count += 1;
            }
        }

        if hero_best && best_count == 1 {
            wins += 1;
            equity_total += 1.0;
        } else if hero_best {
            ties += 1;
            equity_total += 1.0 / best_count as f64;
        } else {
            losses += 1;
        }
    }

    let n = iterations as f64;
    let hand_categories = HandCategory::ALL
        .iter()
        .map(|category| HandCategoryCount {
            category: *category,
            count: category_counts[category.index()],
            rate: category_counts[category.index()] as f64 * 100.0 / n,
        })
        .collect();

    Ok(EquityResult {
        iterations,
        opponents,
        seed,
        hero: hero.iter().map(ToString::to_string).collect(),
        board: board.iter().map(ToString::to_string).collect(),
        wins,
        ties,
        losses,
        win_rate: wins as f64 * 100.0 / n,
        tie_rate: ties as f64 * 100.0 / n,
        loss_rate: losses as f64 * 100.0 / n,
        equity: equity_total * 100.0 / n,
        hand_categories,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::card::cards;

    fn parsed(input: &str) -> Vec<Card> {
        cards(input).unwrap()
    }

    #[test]
    fn deterministic_seeded_simulation() {
        let hero = parsed("As Ah");
        let a = simulate_equity(&hero, &[], 1, 1_000, 42).unwrap();
        let b = simulate_equity(&hero, &[], 1, 1_000, 42).unwrap();
        assert_eq!(a.wins, b.wins);
        assert_eq!(a.ties, b.ties);
        assert_eq!(a.equity, b.equity);
    }

    #[test]
    fn aces_are_strong_preflop() {
        let result = simulate_equity(&parsed("As Ah"), &[], 1, 10_000, 7).unwrap();
        assert!(
            result.equity > 75.0 && result.equity < 95.0,
            "{}",
            result.equity
        );
        assert_eq!(result.wins + result.ties + result.losses, result.iterations);
        assert!((result.win_rate + result.tie_rate + result.loss_rate - 100.0).abs() < 0.001);
    }

    #[test]
    fn weak_hand_is_weaker_preflop() {
        let result = simulate_equity(&parsed("7c 2d"), &[], 1, 10_000, 7).unwrap();
        assert!(
            result.equity > 20.0 && result.equity < 50.0,
            "{}",
            result.equity
        );
    }

    #[test]
    fn complete_board_can_tie() {
        let board = parsed("As Ks Qs Js Ts");
        let result = simulate_equity(&parsed("2c 3d"), &board, 1, 100, 1).unwrap();
        assert_eq!(result.wins, 0);
        assert_eq!(result.ties, 100);
        assert_eq!(result.equity, 50.0);
    }

    #[test]
    fn validation() {
        assert!(simulate_equity(&parsed("As"), &[], 1, 10, 1).is_err());
        assert!(simulate_equity(&parsed("As As"), &[], 1, 10, 1).is_err());
        assert!(simulate_equity(&parsed("As Ah"), &[], 0, 10, 1).is_err());
        assert!(simulate_equity(&parsed("As Ah"), &[], 1, 0, 1).is_err());
        assert!(simulate_equity(&parsed("As Ah"), &parsed("As Kc Qd"), 1, 10, 1).is_err());
    }
}
