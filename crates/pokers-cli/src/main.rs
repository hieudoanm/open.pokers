//! `pokers` — poker hand evaluation and Monte Carlo equity CLI.
//!
//! All poker logic lives in the `poker` crate (pokers-core); this binary
//! only parses arguments, formats output, and dispatches.

mod figlet;

use clap::{Parser, Subcommand};
use poker::{EquityResult, HandValue, cards, evaluate_best, simulate_equity};
use std::process::ExitCode;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Parser)]
#[command(
    name = "pokers",
    version = concat!(env!("CARGO_PKG_VERSION"), " (build ", env!("BUILD_TIME"), ")"),
    about = "Poker hand evaluation and Monte Carlo equity simulation",
    long_about = "Evaluate Texas hold'em hands and estimate showdown equity with \
                  deterministic seeded Monte Carlo simulation."
)]
struct Cli {
    #[command(subcommand)]
    command: Command,

    /// Output as JSON
    #[arg(long, short = 'j', global = true)]
    json: bool,
}

#[derive(Subcommand)]
enum Command {
    /// Estimate Texas hold'em showdown equity with Monte Carlo simulation
    Equity {
        /// Hero hole cards, comma/space separated (for example "As,Kh")
        #[arg(long)]
        hero: String,
        /// Known community cards, comma/space separated (optional)
        #[arg(long, default_value = "")]
        board: String,
        /// Number of opponents with random hole cards
        #[arg(long, short = 'o', default_value_t = 1)]
        opponents: usize,
        /// Number of Monte Carlo iterations
        #[arg(long, short = 'n', default_value_t = 10_000)]
        iterations: u32,
        /// Seed for reproducible output
        #[arg(long)]
        seed: Option<u64>,
    },
    /// Evaluate the best five-card hand in five to seven cards
    Evaluate {
        /// Cards, comma/space separated (for example "As Kh Qh Jh Th 9c 8d")
        cards: String,
    },
}

fn entropy_seed() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_nanos() as u64)
        .unwrap_or(0xACE1)
}

fn print_equity(result: &EquityResult) {
    println!("Hero      : {}", result.hero.join(" "));
    println!(
        "Board     : {}",
        if result.board.is_empty() {
            "(random)".to_string()
        } else {
            result.board.join(" ")
        }
    );
    println!("Opponents : {}", result.opponents);
    println!("Iterations: {}", result.iterations);
    println!("Seed      : {}", result.seed);
    println!("Equity    : {:.2}%", result.equity);
    println!("Win       : {:.2}% ({})", result.win_rate, result.wins);
    println!("Tie       : {:.2}% ({})", result.tie_rate, result.ties);
    println!("Loss      : {:.2}% ({})", result.loss_rate, result.losses);
    println!("Made hands:");
    for hand in &result.hand_categories {
        if hand.count > 0 {
            println!(
                "  {:<15} {:>6.2}% ({})",
                hand.category.as_str(),
                hand.rate,
                hand.count
            );
        }
    }
}

fn print_evaluation(value: &HandValue) {
    println!("Category  : {}", value.category.as_str());
    println!(
        "Tiebreaks : {}",
        value
            .tiebreakers
            .iter()
            .map(u8::to_string)
            .collect::<Vec<_>>()
            .join(" ")
    );
    println!("Score     : {}", value.score);
}

fn run(cli: Cli) -> Result<(), String> {
    match cli.command {
        Command::Equity {
            hero,
            board,
            opponents,
            iterations,
            seed,
        } => {
            let hero = cards(&hero)?;
            let board = cards(&board)?;
            let seed = seed.unwrap_or_else(entropy_seed);
            let result = simulate_equity(&hero, &board, opponents, iterations, seed)?;
            if cli.json {
                println!(
                    "{}",
                    serde_json::to_string_pretty(&result).map_err(|e| e.to_string())?
                );
            } else {
                print_equity(&result);
            }
        }
        Command::Evaluate { cards: input } => {
            let hand = cards(&input)?;
            let value = evaluate_best(&hand)?;
            if cli.json {
                println!(
                    "{}",
                    serde_json::to_string_pretty(&value).map_err(|e| e.to_string())?
                );
            } else {
                print_evaluation(&value);
            }
        }
    }
    Ok(())
}

fn main() -> ExitCode {
    eprintln!("{}", figlet::self_banner());
    let cli = Cli::parse();
    match run(cli) {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("error: {error}");
            ExitCode::FAILURE
        }
    }
}
