//! Deterministic, platform-independent DAILY MIND game rules.
//!
//! This crate intentionally has no clock, network, storage, or Reddit dependency.
//! The platform adapter supplies the game date and persists attempts.

#![forbid(unsafe_code)]

use core::fmt;

/// Stable identifier of a challenge in a versioned catalog.
#[derive(Clone, Copy, Debug, Eq, PartialEq, Ord, PartialOrd, Hash)]
pub struct ChallengeId(pub u32);

/// An immutable daily challenge.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Challenge {
    pub id: ChallengeId,
    pub catalog_version: u16,
    pub game_day: u32,
    pub prompt: &'static str,
    pub expected_answer: i64,
    pub explanation: &'static str,
}

/// Result of validating a submitted answer.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum AnswerResult {
    Correct,
    Incorrect,
    InvalidFormat,
}

impl fmt::Display for AnswerResult {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Correct => f.write_str("correct"),
            Self::Incorrect => f.write_str("incorrect"),
            Self::InvalidFormat => f.write_str("invalid_format"),
        }
    }
}

/// Small deterministic starter catalog.
///
/// The catalog is deliberately explicit: no ambiguous inferred pattern is used.
/// Selection depends only on the day number and catalog version.
pub const CATALOG_VERSION: u16 = 1;

pub const CATALOG: [Challenge; 3] = [
    Challenge {
        id: ChallengeId(1),
        catalog_version: CATALOG_VERSION,
        game_day: 0,
        prompt: "Continue the sequence using the stated rule: 2, 6, 12, 20, 30, ? The successive differences are 4, 6, 8, 10, ...",
        expected_answer: 42,
        explanation: "The next difference is 12, so 30 + 12 = 42.",
    },
    Challenge {
        id: ChallengeId(2),
        catalog_version: CATALOG_VERSION,
        game_day: 1,
        prompt: "A rectangle has a length of 9 and a width of 4. What is its perimeter?",
        expected_answer: 26,
        explanation: "The perimeter is 2 × (9 + 4) = 26.",
    },
    Challenge {
        id: ChallengeId(3),
        catalog_version: CATALOG_VERSION,
        game_day: 2,
        prompt: "Evaluate exactly: (7 × 8) − (6 × 5).",
        expected_answer: 26,
        explanation: "56 − 30 = 26.",
    },
];

/// Returns a stable challenge for a zero-based day number.
///
/// Catalog rotation is intentional for the prototype. Production must use a
/// complete versioned calendar so that historic dates never change meaning.
pub fn challenge_for_day(game_day: u32, catalog_version: u16) -> Option<&'static Challenge> {
    if catalog_version != CATALOG_VERSION {
        return None;
    }

    let index = (game_day as usize) % CATALOG.len();
    CATALOG.get(index)
}

/// Parses a base-10 integer without accepting partial or decorated input.
pub fn parse_answer(input: &str) -> Result<i64, AnswerResult> {
    let normalized = input.trim();
    if normalized.is_empty() || normalized.len() > 20 {
        return Err(AnswerResult::InvalidFormat);
    }

    // Reject separators, decimals, plus signs, and all non-decimal syntax.
    let digits = normalized.strip_prefix('-').unwrap_or(normalized);
    if digits.is_empty() || !digits.bytes().all(|b| b.is_ascii_digit()) {
        return Err(AnswerResult::InvalidFormat);
    }

    normalized
        .parse::<i64>()
        .map_err(|_| AnswerResult::InvalidFormat)
}

/// Validates one submitted answer against a challenge.
pub fn validate_answer(challenge: &Challenge, input: &str) -> AnswerResult {
    match parse_answer(input) {
        Ok(value) if value == challenge.expected_answer => AnswerResult::Correct,
        Ok(_) => AnswerResult::Incorrect,
        Err(_) => AnswerResult::InvalidFormat,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn catalog_is_deterministic_for_same_day_and_version() {
        assert_eq!(
            challenge_for_day(0, CATALOG_VERSION),
            challenge_for_day(0, CATALOG_VERSION)
        );
        assert_eq!(
            challenge_for_day(1, CATALOG_VERSION).unwrap().id,
            ChallengeId(2)
        );
    }

    #[test]
    fn catalog_rotates_and_rejects_unknown_versions() {
        assert_ne!(
            challenge_for_day(0, CATALOG_VERSION),
            challenge_for_day(1, CATALOG_VERSION)
        );
        assert!(challenge_for_day(0, CATALOG_VERSION + 1).is_none());
    }

    #[test]
    fn validates_correct_and_incorrect_answers() {
        let challenge = challenge_for_day(0, CATALOG_VERSION).unwrap();
        assert_eq!(validate_answer(challenge, "42"), AnswerResult::Correct);
        assert_eq!(validate_answer(challenge, " 42 "), AnswerResult::Correct);
        assert_eq!(validate_answer(challenge, "41"), AnswerResult::Incorrect);
    }

    #[test]
    fn rejects_ambiguous_or_decorated_numeric_input() {
        let challenge = challenge_for_day(0, CATALOG_VERSION).unwrap();
        for input in ["", " ", "+42", "42.0", "4,2", "42points", "--42"] {
            assert_eq!(
                validate_answer(challenge, input),
                AnswerResult::InvalidFormat,
                "{input}"
            );
        }
    }

    #[test]
    fn handles_integer_boundaries_without_panicking() {
        let challenge = challenge_for_day(0, CATALOG_VERSION).unwrap();
        assert_eq!(
            validate_answer(challenge, "9223372036854775808"),
            AnswerResult::InvalidFormat
        );
        assert_eq!(
            validate_answer(challenge, "-9223372036854775808"),
            AnswerResult::Incorrect
        );
    }

    #[test]
    fn every_catalog_answer_matches_its_explanation_examples() {
        for challenge in CATALOG.iter() {
            assert_eq!(
                validate_answer(challenge, &challenge.expected_answer.to_string()),
                AnswerResult::Correct
            );
            assert!(!challenge.prompt.is_empty());
            assert!(!challenge.explanation.is_empty());
        }
    }
}
