use crate::card::{Card, ensure_unique};
use serde::Serialize;

/// Poker hand category, ordered weakest to strongest.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum HandCategory {
    HighCard = 0,
    OnePair = 1,
    TwoPair = 2,
    ThreeOfAKind = 3,
    Straight = 4,
    Flush = 5,
    FullHouse = 6,
    FourOfAKind = 7,
    StraightFlush = 8,
}

impl HandCategory {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::HighCard => "high card",
            Self::OnePair => "one pair",
            Self::TwoPair => "two pair",
            Self::ThreeOfAKind => "three of a kind",
            Self::Straight => "straight",
            Self::Flush => "flush",
            Self::FullHouse => "full house",
            Self::FourOfAKind => "four of a kind",
            Self::StraightFlush => "straight flush",
        }
    }

    pub fn as_key(self) -> &'static str {
        match self {
            Self::HighCard => "high_card",
            Self::OnePair => "one_pair",
            Self::TwoPair => "two_pair",
            Self::ThreeOfAKind => "three_of_a_kind",
            Self::Straight => "straight",
            Self::Flush => "flush",
            Self::FullHouse => "full_house",
            Self::FourOfAKind => "four_of_a_kind",
            Self::StraightFlush => "straight_flush",
        }
    }

    pub fn index(self) -> usize {
        self as usize
    }

    pub const ALL: [Self; 9] = [
        Self::HighCard,
        Self::OnePair,
        Self::TwoPair,
        Self::ThreeOfAKind,
        Self::Straight,
        Self::Flush,
        Self::FullHouse,
        Self::FourOfAKind,
        Self::StraightFlush,
    ];
}

/// Comparable value of a five-card poker hand.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct HandValue {
    pub category: HandCategory,
    /// Category-specific ranks in tie-break order.
    pub tiebreakers: Vec<u8>,
    /// Base-15 encoded score; larger is stronger.
    pub score: u64,
}

impl PartialOrd for HandValue {
    fn partial_cmp(&self, other: &Self) -> Option<std::cmp::Ordering> {
        Some(self.cmp(other))
    }
}

impl Ord for HandValue {
    fn cmp(&self, other: &Self) -> std::cmp::Ordering {
        self.score.cmp(&other.score)
    }
}

fn encode(category: HandCategory, tiebreakers: &[u8]) -> u64 {
    let mut score = category as u64;
    for index in 0..5 {
        score *= 15;
        score += u64::from(tiebreakers.get(index).copied().unwrap_or(0));
    }
    score
}

fn straight_high(ranks_desc: &[u8]) -> Option<u8> {
    if ranks_desc.len() != 5 {
        return None;
    }
    if ranks_desc[0] == 14 && ranks_desc[1..] == [5, 4, 3, 2] {
        return Some(5);
    }
    if ranks_desc[0] - ranks_desc[4] == 4 {
        return Some(ranks_desc[0]);
    }
    None
}

/// Evaluate exactly five cards.
pub fn evaluate_five(cards: &[Card]) -> Result<HandValue, String> {
    ensure_unique(cards)?;
    evaluate_five_unchecked(cards)
}

fn evaluate_five_unchecked(cards: &[Card]) -> Result<HandValue, String> {
    if cards.len() != 5 {
        return Err(format!("expected exactly 5 cards, got {}", cards.len()));
    }

    let mut rank_counts = [0u8; 15];
    let mut suit_counts = [0u8; 4];
    for card in cards {
        rank_counts[card.rank as usize] += 1;
        suit_counts[card.suit as usize] += 1;
    }

    let flush = suit_counts.contains(&5);
    let ranks_desc: Vec<u8> = (2..=14u8)
        .rev()
        .filter(|rank| rank_counts[*rank as usize] > 0)
        .collect();
    let straight = straight_high(&ranks_desc);

    let mut groups: Vec<(u8, u8)> = (2..=14u8)
        .filter_map(|rank| {
            let count = rank_counts[rank as usize];
            (count > 0).then_some((count, rank))
        })
        .collect();
    groups.sort_by(|a, b| b.0.cmp(&a.0).then_with(|| b.1.cmp(&a.1)));
    let grouped_ranks: Vec<u8> = groups.iter().map(|(_, rank)| *rank).collect();

    let (category, tiebreakers) = if let Some(high) = straight {
        if flush {
            (HandCategory::StraightFlush, vec![high])
        } else {
            (HandCategory::Straight, vec![high])
        }
    } else if groups[0].0 == 4 {
        (HandCategory::FourOfAKind, grouped_ranks)
    } else if groups[0].0 == 3 && groups.get(1).is_some_and(|group| group.0 == 2) {
        (HandCategory::FullHouse, grouped_ranks)
    } else if flush {
        (HandCategory::Flush, ranks_desc)
    } else if groups[0].0 == 3 {
        (HandCategory::ThreeOfAKind, grouped_ranks)
    } else if groups[0].0 == 2 && groups.get(1).is_some_and(|group| group.0 == 2) {
        (HandCategory::TwoPair, grouped_ranks)
    } else if groups[0].0 == 2 {
        (HandCategory::OnePair, grouped_ranks)
    } else {
        (HandCategory::HighCard, ranks_desc)
    };

    Ok(HandValue {
        category,
        score: encode(category, &tiebreakers),
        tiebreakers,
    })
}

/// Evaluate the best five-card hand out of five, six or seven cards.
pub fn evaluate_best(cards: &[Card]) -> Result<HandValue, String> {
    if !(5..=7).contains(&cards.len()) {
        return Err(format!("expected 5–7 cards, got {}", cards.len()));
    }
    ensure_unique(cards)?;
    let n = cards.len();
    let mut best: Option<HandValue> = None;
    for a in 0..n {
        for b in (a + 1)..n {
            for c in (b + 1)..n {
                for d in (c + 1)..n {
                    for e in (d + 1)..n {
                        let hand = [cards[a], cards[b], cards[c], cards[d], cards[e]];
                        let value = evaluate_five_unchecked(&hand)?;
                        if best
                            .as_ref()
                            .is_none_or(|current| value.score > current.score)
                        {
                            best = Some(value);
                        }
                    }
                }
            }
        }
    }
    best.ok_or_else(|| "no five-card combination found".to_string())
}
