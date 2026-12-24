use poker::Rng;

#[test]
fn deterministic() {
    let mut a = Rng::new(7);
    let mut b = Rng::new(7);
    let seq_a: Vec<u64> = (0..8).map(|_| a.next_u64()).collect();
    let seq_b: Vec<u64> = (0..8).map(|_| b.next_u64()).collect();
    assert_eq!(seq_a, seq_b);
}
