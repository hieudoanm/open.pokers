use std::process::{Command, Output};

fn pokers(args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_pokers"))
        .args(args)
        .output()
        .expect("run pokers")
}

#[test]
fn help_succeeds() {
    let output = pokers(&["--help"]);
    assert!(output.status.success());
    let stdout = String::from_utf8_lossy(&output.stdout);
    assert!(stdout.contains("equity"));
    assert!(stdout.contains("evaluate"));
}

#[test]
fn equity_human_output() {
    let output = pokers(&[
        "equity",
        "--hero",
        "As,Ah",
        "--opponents",
        "1",
        "--iterations",
        "100",
        "--seed",
        "7",
    ]);
    assert!(
        output.status.success(),
        "{}",
        String::from_utf8_lossy(&output.stderr)
    );
    let stdout = String::from_utf8_lossy(&output.stdout);
    assert!(stdout.contains("Hero      : As Ah"));
    assert!(stdout.contains("Equity    :"));
    assert!(stdout.contains("Iterations: 100"));
}

#[test]
fn equity_json_output() {
    let output = pokers(&[
        "equity",
        "--hero",
        "As,Ah",
        "--iterations",
        "100",
        "--seed",
        "7",
        "--json",
    ]);
    assert!(output.status.success());
    let stdout = String::from_utf8_lossy(&output.stdout);
    assert!(stdout.contains("\"iterations\": 100"));
    assert!(stdout.contains("\"equity\":"));
    assert!(stdout.contains("\"hand_categories\":"));
}

#[test]
fn evaluate_output() {
    let output = pokers(&["evaluate", "As Ks Qs Js Ts 9c 8d"]);
    assert!(output.status.success());
    let stdout = String::from_utf8_lossy(&output.stdout);
    assert!(stdout.contains("Category  : straight flush"));
}

#[test]
fn duplicate_cards_fail() {
    let output = pokers(&["equity", "--hero", "As,As", "--iterations", "10"]);
    assert!(!output.status.success());
    assert!(String::from_utf8_lossy(&output.stderr).contains("duplicate card"));
}
