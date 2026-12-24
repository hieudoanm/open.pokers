use poker::{Card, cards, simulate_equity};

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
