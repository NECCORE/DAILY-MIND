//! Deterministic, platform-independent COMMUNITY PULSE game rules.
//!
//! This crate intentionally has no clock, network, storage, or Reddit dependency.
//! The platform adapter supplies the UTC game day and persists state atomically.

#![forbid(unsafe_code)]

pub const GAME_VERSION: u16 = 1;
pub const DAILY_TAP_LIMIT: u32 = 30;
pub const SPARK_PER_TAP: u64 = 1;
pub const CHARGE_PER_TAP: u64 = 1;
pub const MAX_SAFE_COUNTER: u64 = 1_000_000_000;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum CoreThemeId {
    SolarDynamo,
    TidalResonance,
    VerdantCanopy,
    AuroraPrism,
    CrimsonForge,
    StarlightRelay,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct DailyCore {
    pub version: u16,
    pub game_day: u32,
    pub theme: CoreThemeId,
    pub target_charge: u64,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct PlayerProgress {
    pub taps_used: u32,
    pub spark: u64,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum TapDecision {
    Accepted {
        next_taps_used: u32,
        next_spark: u64,
        next_community_charge: u64,
        unlocked_milestone_mask: u8,
    },
    Exhausted,
    Overflow,
}

const THEMES: [(CoreThemeId, u64); 6] = [
    (CoreThemeId::SolarDynamo, 90),
    (CoreThemeId::TidalResonance, 100),
    (CoreThemeId::VerdantCanopy, 120),
    (CoreThemeId::AuroraPrism, 90),
    (CoreThemeId::CrimsonForge, 100),
    (CoreThemeId::StarlightRelay, 120),
];

/// Returns the deterministic daily core specification for a UTC day index.
pub fn daily_core_for_day(game_day: u32, version: u16) -> Option<DailyCore> {
    if version != GAME_VERSION {
        return None;
    }

    let idx = (game_day as usize) % THEMES.len();
    let (theme, target_charge) = THEMES[idx];
    Some(DailyCore {
        version,
        game_day,
        theme,
        target_charge,
    })
}

/// Computes the exact charge threshold for a milestone percentage (25, 50, 75, 100).
pub fn milestone_threshold(target_charge: u64, percentage: u64) -> u64 {
    (target_charge.saturating_mul(percentage)).div_ceil(100)
}

/// Evaluates one tap against current player progress and community charge.
pub fn apply_tap(
    player: PlayerProgress,
    community_charge: u64,
    core: DailyCore,
) -> TapDecision {
    if player.taps_used >= DAILY_TAP_LIMIT {
        return TapDecision::Exhausted;
    }

    if community_charge > MAX_SAFE_COUNTER - CHARGE_PER_TAP
        || player.spark > MAX_SAFE_COUNTER - SPARK_PER_TAP
    {
        return TapDecision::Overflow;
    }

    let next_taps_used = player.taps_used + 1;
    let next_spark = player.spark + SPARK_PER_TAP;
    let next_community_charge = community_charge + CHARGE_PER_TAP;

    let mut unlocked_milestone_mask = 0u8;
    for (bit, pct) in [25u64, 50, 75, 100].into_iter().enumerate() {
        let threshold = milestone_threshold(core.target_charge, pct);
        if community_charge < threshold && next_community_charge >= threshold {
            unlocked_milestone_mask |= 1 << bit;
        }
    }

    TapDecision::Accepted {
        next_taps_used,
        next_spark,
        next_community_charge,
        unlocked_milestone_mask,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn daily_core_is_deterministic_and_rejects_unknown_version() {
        let day_zero = daily_core_for_day(0, GAME_VERSION).unwrap();
        assert_eq!(day_zero, daily_core_for_day(0, GAME_VERSION).unwrap());
        assert_eq!(day_zero.theme, CoreThemeId::SolarDynamo);
        assert_eq!(day_zero.target_charge, 90);
        assert!(daily_core_for_day(0, GAME_VERSION + 1).is_none());
    }

    #[test]
    fn daily_core_rotates_themes_across_days() {
        let first = daily_core_for_day(0, GAME_VERSION).unwrap();
        let second = daily_core_for_day(1, GAME_VERSION).unwrap();
        assert_ne!(first.theme, second.theme);
    }

    #[test]
    fn tap_limit_enforces_thirty_taps_per_day() {
        let core = daily_core_for_day(0, GAME_VERSION).unwrap();
        let mut progress = PlayerProgress {
            taps_used: 0,
            spark: 0,
        };
        let mut charge = 0u64;

        for _ in 0..DAILY_TAP_LIMIT {
            match apply_tap(progress, charge, core) {
                TapDecision::Accepted {
                    next_taps_used,
                    next_spark,
                    next_community_charge,
                    ..
                } => {
                    progress = PlayerProgress {
                        taps_used: next_taps_used,
                        spark: next_spark,
                    };
                    charge = next_community_charge;
                }
                other => panic!("expected accepted tap, got {other:?}"),
            }
        }

        assert_eq!(progress.taps_used, DAILY_TAP_LIMIT);
        assert_eq!(progress.spark, u64::from(DAILY_TAP_LIMIT));
        assert_eq!(
            apply_tap(progress, charge, core),
            TapDecision::Exhausted
        );
    }

    #[test]
    fn milestones_unlock_at_exact_ceil_thresholds() {
        let core = daily_core_for_day(0, GAME_VERSION).unwrap();
        assert_eq!(milestone_threshold(90, 25), 23);
        let decision = apply_tap(
            PlayerProgress {
                taps_used: 0,
                spark: 0,
            },
            22,
            core,
        );
        assert_eq!(
            decision,
            TapDecision::Accepted {
                next_taps_used: 1,
                next_spark: 1,
                next_community_charge: 23,
                unlocked_milestone_mask: 0b0001,
            }
        );
    }

    #[test]
    fn overflow_guard_prevents_exceeding_max_safe_counter() {
        let core = daily_core_for_day(0, GAME_VERSION).unwrap();
        let decision = apply_tap(
            PlayerProgress {
                taps_used: 0,
                spark: 0,
            },
            MAX_SAFE_COUNTER,
            core,
        );
        assert_eq!(decision, TapDecision::Overflow);
    }
}
