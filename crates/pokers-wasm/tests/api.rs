use pokers_wasm::{
    equity_result, evaluate_result, playground_action_result, playground_available_actions_result,
    playground_config_result, playground_create_result, playground_machine_action_result,
    playground_pot_total_result,
};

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

#[test]
fn playground_exports_round_trip_state() {
    let state = playground_create_result(1, 7).unwrap();
    assert_eq!(state.hand_number, 1);
    let state_json = serde_json::to_string(&state).unwrap();

    let actions = playground_available_actions_result(&state_json, 0).unwrap();
    assert!(actions.can_act);

    let next = playground_action_result(&state_json, 0, "call").unwrap();
    assert_eq!(next.acting_index, 1);
    let next_json = serde_json::to_string(&next).unwrap();

    let machine = playground_machine_action_result(&next_json).unwrap();
    assert!(machine.log.len() >= next.log.len());
}

#[test]
fn playground_rejects_invalid_input() {
    assert!(playground_create_result(10, 7).is_err());
    assert!(playground_action_result("not json", 0, "call").is_err());
    assert!(playground_action_result("{}", 0, "shove").is_err());
}

#[test]
fn playground_pot_total_export_matches_street_contributions() {
    let state = playground_create_result(1, 7).unwrap();
    let state_json = serde_json::to_string(&state).unwrap();
    assert_eq!(playground_pot_total_result(&state_json).unwrap(), 30);
}

#[test]
fn playground_config_exposes_core_rules() {
    let config = playground_config_result();
    assert_eq!(config.min_computer_players, 1);
    assert_eq!(config.max_computer_players, 9);
    assert_eq!(config.max_players, 10);
    assert_eq!(config.small_blind, 10);
    assert_eq!(config.big_blind, 20);
}
