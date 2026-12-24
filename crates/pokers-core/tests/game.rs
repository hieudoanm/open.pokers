use poker::{
    PlayerAction, Street, available_actions, create_game, perform_action, perform_machine_action,
    pot_total,
};

fn heads_up() -> poker::GameState {
    create_game(1, 7).unwrap()
}

#[test]
fn creates_a_ten_seat_table() {
    let game = create_game(9, 7).unwrap();
    assert_eq!(game.players.len(), 10);
    assert_eq!(game.players[0].name, "You");
    assert_eq!(game.players[9].name, "Computer 9");
    assert!(
        game.players
            .iter()
            .all(|player| player.hole_cards.len() == 2)
    );
    let mut cards: Vec<_> = game
        .players
        .iter()
        .flat_map(|player| player.hole_cards.iter())
        .collect();
    cards.sort();
    cards.dedup();
    assert_eq!(cards.len(), 20);
    assert_eq!(game.deck.len(), 32);
    assert_eq!(pot_total(&game), 30);
}

#[test]
fn seeded_tables_are_deterministic() {
    assert_eq!(create_game(3, 7).unwrap(), create_game(3, 7).unwrap());
    assert!(create_game(0, 7).is_err());
    assert!(create_game(10, 7).is_err());
}

#[test]
fn heads_up_preflop_call_and_check_deals_flop() {
    let game = heads_up();
    assert_eq!(game.acting_index, 0);
    let game = perform_action(&game, 0, PlayerAction::Call).unwrap();
    assert_eq!(game.acting_index, 1);
    let game = perform_action(&game, 1, PlayerAction::Check).unwrap();
    assert_eq!(game.street, Street::Flop);
    assert_eq!(game.board.len(), 3);
    assert_eq!(game.pot, 40);
}

#[test]
fn fixed_limit_raises_are_capped() {
    let mut game = heads_up();
    game = perform_action(&game, 0, PlayerAction::Raise).unwrap();
    game = perform_action(&game, 1, PlayerAction::Raise).unwrap();
    game = perform_action(&game, 0, PlayerAction::Raise).unwrap();
    assert_eq!(game.current_bet, 80);
    assert_eq!(game.bets_this_street, 4);
    assert!(!available_actions(&game, 1).can_raise);
    assert!(perform_action(&game, 1, PlayerAction::Raise).is_err());
}

#[test]
fn uncontested_fold_awards_pot() {
    let game = perform_action(&heads_up(), 0, PlayerAction::Fold).unwrap();
    assert_eq!(game.street, Street::Complete);
    assert_eq!(game.winners.len(), 1);
    assert_eq!(game.winners[0].player_id, 1);
    assert_eq!(game.winners[0].amount, 30);
    assert_eq!(pot_total(&game), 30);
    assert!(game.players.iter().all(|player| player.street_bet == 0));
}

#[test]
fn machine_multiway_hand_reaches_completion() {
    let mut game = create_game(3, 11).unwrap();
    for _ in 0..500 {
        if game.street == Street::Complete {
            break;
        }
        if game.acting_index == 0 {
            let actions = available_actions(&game, 0);
            let action = if actions.call_amount > 0 {
                PlayerAction::Call
            } else {
                PlayerAction::Check
            };
            game = perform_action(&game, 0, action).unwrap();
        } else {
            game = perform_machine_action(&game).unwrap();
        }
    }
    assert_eq!(game.street, Street::Complete);
    assert!(!game.winners.is_empty());
}

#[test]
fn showdown_uses_core_evaluation_and_awards_the_pot() {
    let base = heads_up();
    let mut game = poker::GameState {
        players: base
            .players
            .iter()
            .enumerate()
            .map(|(index, player)| poker::Player {
                hole_cards: if index == 0 {
                    vec!["Ts".to_string(), "9s".to_string()]
                } else {
                    vec!["Ac".to_string(), "Ad".to_string()]
                },
                street_bet: 0,
                committed: 0,
                folded: false,
                acted: false,
                ..player.clone()
            })
            .collect(),
        board: ["Ks", "Qs", "Js", "2c", "3d"]
            .iter()
            .map(ToString::to_string)
            .collect(),
        street: Street::River,
        acting_index: 0,
        current_bet: 0,
        bets_this_street: 0,
        pot: 100,
        winners: Vec::new(),
        ..base
    };

    game = perform_action(&game, 0, PlayerAction::Check).unwrap();
    game = perform_action(&game, 1, PlayerAction::Check).unwrap();

    assert_eq!(game.street, Street::Complete);
    assert_eq!(game.winners.len(), 1);
    assert_eq!(game.winners[0].player_id, 0);
    assert_eq!(game.winners[0].amount, 100);
    assert_eq!(game.winners[0].category, "straight_flush");
    assert_eq!(game.players[0].stack, 1_090);
    assert_eq!(pot_total(&game), 100);
    assert!(game.players.iter().all(|player| player.street_bet == 0));
}

#[test]
fn next_hand_rotates_dealer_and_rebuys_short_stacks() {
    let base = heads_up();
    let mut short = base.clone();
    short.players[1].stack = 100;
    let next = poker::next_hand(&short);

    assert_eq!(next.hand_number, base.hand_number + 1);
    assert_eq!(next.dealer_index, 1);
    assert_eq!(next.players[1].stack, 990);
}

#[test]
fn rng_state_serializes_as_a_decimal_string_without_precision_loss() {
    let mut game = heads_up();
    game.rng_state = u64::MAX;
    let json = serde_json::to_string(&game).unwrap();
    assert!(json.contains("\"rng_state\":\"18446744073709551615\""));
    let round_tripped: poker::GameState = serde_json::from_str(&json).unwrap();
    assert_eq!(round_tripped.rng_state, u64::MAX);
}

#[test]
fn folding_is_legal_even_when_no_bet_is_callable() {
    let mut game = heads_up();
    game = perform_action(&game, 0, PlayerAction::Call).unwrap();
    game = perform_action(&game, 1, PlayerAction::Check).unwrap();
    assert_eq!(game.street, Street::Flop);
    assert_eq!(available_actions(&game, game.acting_index).call_amount, 0);
    assert!(available_actions(&game, game.acting_index).can_fold);
}

#[test]
fn button_grammar_is_correct_for_the_human() {
    let game = heads_up();
    assert!(game.log[0].contains("You have the button"));
}
