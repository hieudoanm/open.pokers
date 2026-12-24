use poker::{Card, cards, deck, ensure_unique};

#[test]
fn parse_cards() {
    assert_eq!(Card::parse("As").unwrap().rank, 14);
    assert_eq!(Card::parse("kh").unwrap().rank, 13);
    assert_eq!(Card::parse("Td").unwrap().rank, 10);
    assert_eq!(Card::parse("10c").unwrap().rank, 10);
    assert_eq!(Card::parse("2s").unwrap().to_string(), "2s");
}

#[test]
fn reject_bad_cards() {
    assert!(Card::parse("1s").is_err());
    assert!(Card::parse("Ax").is_err());
    assert!(Card::parse("").is_err());
    assert!(Card::parse("é").is_err());
}

#[test]
fn parse_card_list() {
    let cs = cards("As,Kh Qd\nJc").unwrap();
    assert_eq!(cs.len(), 4);
    assert!(ensure_unique(&cs).is_ok());
    assert!(ensure_unique(&cards("As As").unwrap()).is_err());
}

#[test]
fn full_deck() {
    let d = deck();
    assert_eq!(d.len(), 52);
    assert!(ensure_unique(&d).is_ok());
}
