use poker::{HandCategory, cards, evaluate_best, evaluate_five};

fn eval(input: &str) -> poker::HandValue {
    evaluate_best(&cards(input).unwrap()).unwrap()
}

#[test]
fn categories() {
    assert_eq!(eval("As Ks Qs Js Ts").category, HandCategory::StraightFlush);
    assert_eq!(eval("9c 9d 9h 9s 2c").category, HandCategory::FourOfAKind);
    assert_eq!(eval("9c 9d 9h 2s 2c").category, HandCategory::FullHouse);
    assert_eq!(eval("As Qs 9s 5s 2s").category, HandCategory::Flush);
    assert_eq!(eval("9c 8d 7h 6s 5c").category, HandCategory::Straight);
    assert_eq!(eval("9c 9d 9h 5s 2c").category, HandCategory::ThreeOfAKind);
    assert_eq!(eval("9c 9d 7h 7s 2c").category, HandCategory::TwoPair);
    assert_eq!(eval("9c 9d 7h 5s 2c").category, HandCategory::OnePair);
    assert_eq!(eval("Ac 9d 7h 5s 2c").category, HandCategory::HighCard);
}

#[test]
fn wheel_straight() {
    let value = eval("As 2d 3h 4s 5c");
    assert_eq!(value.category, HandCategory::Straight);
    assert_eq!(value.tiebreakers, vec![5]);
}

#[test]
fn ordering() {
    assert!(eval("As Ks Qs Js Ts") > eval("9c 9d 9h 9s 2c"));
    assert!(eval("Ac Ad Kh Qs 2c") > eval("Kc Kd Ah Qs 2c"));
    assert!(eval("Ac Ad Kh Qs 9c") > eval("Ac Ad Kh Qs 8c"));
    assert!(eval("Ac Ad Ah Ks Kc") > eval("2c 2d 2h 3s 3c"));
}

#[test]
fn best_of_seven() {
    assert_eq!(
        eval("As Ks Qs Js 2c 3d Ts").category,
        HandCategory::StraightFlush
    );
    assert_eq!(
        eval("Ac Ad Ah Ks Kc 2d 3h").category,
        HandCategory::FullHouse
    );
}

#[test]
fn invalid_count() {
    assert!(evaluate_best(&cards("As Ks Qs Js").unwrap()).is_err());
    assert!(evaluate_five(&cards("As Ks Qs Js Ts 9c").unwrap()).is_err());
}

#[test]
fn duplicate_cards_are_rejected() {
    assert!(evaluate_best(&cards("As As Qs Js Ts").unwrap()).is_err());
}
