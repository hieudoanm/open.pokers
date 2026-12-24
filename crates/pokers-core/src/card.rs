use std::fmt;

/// Card suit.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum Suit {
    Clubs,
    Diamonds,
    Hearts,
    Spades,
}

impl Suit {
    pub const ALL: [Self; 4] = [Self::Clubs, Self::Diamonds, Self::Hearts, Self::Spades];

    pub fn parse(c: char) -> Result<Self, String> {
        match c.to_ascii_lowercase() {
            'c' => Ok(Self::Clubs),
            'd' => Ok(Self::Diamonds),
            'h' => Ok(Self::Hearts),
            's' => Ok(Self::Spades),
            other => Err(format!("unknown suit '{other}' (c, d, h, s)")),
        }
    }

    pub fn as_char(self) -> char {
        match self {
            Self::Clubs => 'c',
            Self::Diamonds => 'd',
            Self::Hearts => 'h',
            Self::Spades => 's',
        }
    }
}

/// A playing card. Ranks are 2–14, where 11=J, 12=Q, 13=K and 14=A.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct Card {
    pub rank: u8,
    pub suit: Suit,
}

impl Card {
    pub fn new(rank: u8, suit: Suit) -> Result<Self, String> {
        if (2..=14).contains(&rank) {
            Ok(Self { rank, suit })
        } else {
            Err(format!("rank must be 2–14, got {rank}"))
        }
    }

    /// Parse cards such as `As`, `kh`, `Td` or `10c`.
    pub fn parse(input: &str) -> Result<Self, String> {
        let input = input.trim();
        if !input.is_ascii() || input.len() < 2 || input.len() > 3 {
            return Err(format!("invalid card '{input}'"));
        }
        let (rank_text, suit_text) = input.split_at(input.len() - 1);
        let suit = Suit::parse(suit_text.chars().next().unwrap())?;
        let rank = match rank_text.to_ascii_uppercase().as_str() {
            "2" => 2,
            "3" => 3,
            "4" => 4,
            "5" => 5,
            "6" => 6,
            "7" => 7,
            "8" => 8,
            "9" => 9,
            "10" | "T" => 10,
            "J" => 11,
            "Q" => 12,
            "K" => 13,
            "A" => 14,
            other => return Err(format!("unknown rank '{other}'")),
        };
        Self::new(rank, suit)
    }

    pub fn rank_char(self) -> char {
        match self.rank {
            2..=9 => char::from(b'0' + self.rank),
            10 => 'T',
            11 => 'J',
            12 => 'Q',
            13 => 'K',
            14 => 'A',
            _ => '?',
        }
    }
}

impl fmt::Display for Card {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}{}", self.rank_char(), self.suit.as_char())
    }
}

/// Parse one card or return a context-rich error.
pub fn card(input: &str) -> Result<Card, String> {
    Card::parse(input)
}

/// Parse comma- and/or whitespace-separated cards.
pub fn cards(input: &str) -> Result<Vec<Card>, String> {
    let parsed: Result<Vec<_>, _> = input
        .split(|c: char| c == ',' || c.is_whitespace())
        .filter(|part| !part.is_empty())
        .map(Card::parse)
        .collect();
    parsed
}

/// A fresh ordered 52-card deck.
pub fn deck() -> Vec<Card> {
    Suit::ALL
        .iter()
        .flat_map(|suit| (2..=14).map(move |rank| Card { rank, suit: *suit }))
        .collect()
}

/// Reject duplicate cards in a list.
pub fn ensure_unique(cards: &[Card]) -> Result<(), String> {
    for i in 0..cards.len() {
        for j in (i + 1)..cards.len() {
            if cards[i] == cards[j] {
                return Err(format!("duplicate card {}", cards[i]));
            }
        }
    }
    Ok(())
}
