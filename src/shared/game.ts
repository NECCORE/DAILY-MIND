export const GAME_VERSION = 1;
export const DAILY_TAP_LIMIT = 30;
export const SPARK_PER_TAP = 1;
export const CHARGE_PER_TAP = 1;
export const MAX_SAFE_COUNTER = 1_000_000_000;
export const LEADERBOARD_LIMIT = 10;
export const STATE_RETENTION_SECONDS = 35 * 24 * 60 * 60;
export const MILESTONE_PERCENTAGES = [25, 50, 75, 100] as const;

const DAY_MS = 86_400_000;

export type CoreThemeId =
  | 'solar-dynamo'
  | 'tidal-resonance'
  | 'verdant-canopy'
  | 'aurora-prism'
  | 'crimson-forge'
  | 'starlight-relay';

export type MilestonePercentage = (typeof MILESTONE_PERCENTAGES)[number];

export type MilestoneDefinition = {
  percentage: MilestonePercentage;
  threshold: number;
  badgeId: string;
  badgeTitle: string;
  description: string;
};

export type DailyCoreSpec = {
  id: string;
  date: string;
  version: number;
  themeId: CoreThemeId;
  themeName: string;
  tagline: string;
  glyph: string;
  accentColor: string;
  secondaryColor: string;
  glowColor: string;
  mission: string;
  targetCharge: number;
  milestones: MilestoneDefinition[];
};

export type PersonalBadge = {
  id: string;
  title: string;
};

export type PlayerSnapshot = {
  username: string;
  tapsUsed: number;
  tapsRemaining: number;
  maxTaps: number;
  spark: number;
  badge: PersonalBadge;
  exhausted: boolean;
};

export type CommunitySnapshot = {
  charge: number;
  targetCharge: number;
  percentage: number;
  contributorsCount: number;
  unlockedMilestones: MilestoneDefinition[];
  nextMilestone: MilestoneDefinition | null;
  overcharged: boolean;
  overchargeAmount: number;
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  spark: number;
  badge: PersonalBadge;
  isCurrentUser: boolean;
};

export type LeaderboardSnapshot = {
  entries: LeaderboardEntry[];
  totalContributors: number;
  playerRank: number | null;
};

export type GameStateResponse = {
  core: DailyCoreSpec;
  player: PlayerSnapshot;
  community: CommunitySnapshot;
  leaderboard: LeaderboardSnapshot;
  serverTimeUtc: string;
  postPinned: boolean;
};

export type TapResponse = {
  accepted: boolean;
  replayed?: boolean;
  requestId: string;
  sparkAwarded: number;
  chargeAdded: number;
  core: DailyCoreSpec;
  player: PlayerSnapshot;
  community: CommunitySnapshot;
  leaderboard: LeaderboardSnapshot;
  newlyUnlockedMilestones: MilestoneDefinition[];
};

type ThemeTemplate = {
  themeId: CoreThemeId;
  themeName: string;
  glyph: string;
  accentColor: string;
  secondaryColor: string;
  glowColor: string;
  mission: string;
  targetCharge: number;
};

const THEME_ROTATION: readonly ThemeTemplate[] = [
  {
    themeId: 'solar-dynamo',
    themeName: 'Solar Dynamo',
    glyph: '☀',
    accentColor: '#ffb84d',
    secondaryColor: '#ff6b35',
    glowColor: 'rgba(255, 184, 77, 0.34)',
    mission:
      'Channel steady pulses with your subreddit to ignite today’s Solar Dynamo.',
    targetCharge: 90,
  },
  {
    themeId: 'tidal-resonance',
    themeName: 'Tidal Resonance',
    glyph: '◈',
    accentColor: '#38e8ff',
    secondaryColor: '#00a8cc',
    glowColor: 'rgba(56, 232, 255, 0.32)',
    mission:
      'Send rhythmic waves into the ocean core before the UTC day turns.',
    targetCharge: 100,
  },
  {
    themeId: 'verdant-canopy',
    themeName: 'Verdant Canopy',
    glyph: '✦',
    accentColor: '#b7f35c',
    secondaryColor: '#38b000',
    glowColor: 'rgba(183, 243, 92, 0.3)',
    mission:
      'Nourish the living canopy together—every tap adds one shared charge.',
    targetCharge: 120,
  },
  {
    themeId: 'aurora-prism',
    themeName: 'Aurora Prism',
    glyph: '✧',
    accentColor: '#d094ff',
    secondaryColor: '#64dfdf',
    glowColor: 'rgba(208, 148, 255, 0.32)',
    mission:
      'Align the polar prism by stacking cooperative sparks across the thread.',
    targetCharge: 90,
  },
  {
    themeId: 'crimson-forge',
    themeName: 'Crimson Forge',
    glyph: '⬢',
    accentColor: '#ff6b8b',
    secondaryColor: '#ff9e64',
    glowColor: 'rgba(255, 107, 139, 0.32)',
    mission:
      'Temper the daily forge together—every member brings up to 30 heat.',
    targetCharge: 100,
  },
  {
    themeId: 'starlight-relay',
    themeName: 'Starlight Relay',
    glyph: '✺',
    accentColor: '#7eb6ff',
    secondaryColor: '#a29bfe',
    glowColor: 'rgba(126, 182, 255, 0.32)',
    mission: 'Power up the orbital relay one cooperative pulse at a time.',
    targetCharge: 120,
  },
];

const MILESTONE_META: Record<
  MilestonePercentage,
  { badgeId: string; badgeTitle: string; description: string }
> = {
  25: {
    badgeId: 'first-spark',
    badgeTitle: 'First Spark',
    description: 'Community reached 25% of today’s core target.',
  },
  50: {
    badgeId: 'halfway-surge',
    badgeTitle: 'Halfway Surge',
    description: 'Community crossed the 50% resonance mark.',
  },
  75: {
    badgeId: 'critical-mass',
    badgeTitle: 'Critical Mass',
    description: 'Community surged past 75% charge.',
  },
  100: {
    badgeId: 'core-charged',
    badgeTitle: 'Core Charged',
    description: 'Full daily core charge unlocked by the community.',
  },
};

export function isValidGameDate(input: unknown): input is string {
  if (typeof input !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return false;
  }
  const timestamp = Date.parse(`${input}T00:00:00.000Z`);
  return (
    Number.isFinite(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) === input
  );
}

export function utcDayIndex(date: string): number {
  if (!isValidGameDate(date)) {
    throw new Error('Date must be a valid YYYY-MM-DD UTC calendar date.');
  }
  const timestamp = Date.parse(`${date}T00:00:00.000Z`);
  return Math.floor(timestamp / DAY_MS);
}

export function currentGameDate(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function isValidRequestId(input: unknown): input is string {
  return (
    typeof input === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      input
    )
  );
}

export function normalizeIdentifier(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (trimmed.length === 0 || trimmed.length > 64) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}

export function createDailyCore(date: string): DailyCoreSpec {
  const day = utcDayIndex(date);
  const templateIndex =
    ((day % THEME_ROTATION.length) + THEME_ROTATION.length) %
    THEME_ROTATION.length;
  const template = THEME_ROTATION[templateIndex] ?? THEME_ROTATION[0]!;

  const milestones: MilestoneDefinition[] = MILESTONE_PERCENTAGES.map(
    (percentage) => {
      const meta = MILESTONE_META[percentage];
      return {
        percentage,
        threshold: Math.ceil((template.targetCharge * percentage) / 100),
        badgeId: meta.badgeId,
        badgeTitle: meta.badgeTitle,
        description: meta.description,
      };
    }
  );

  return {
    id: `cp-v${GAME_VERSION}-${date.replaceAll('-', '')}`,
    date,
    version: GAME_VERSION,
    themeId: template.themeId,
    themeName: template.themeName,
    tagline: 'Tap together. Charge the daily core.',
    glyph: template.glyph,
    accentColor: template.accentColor,
    secondaryColor: template.secondaryColor,
    glowColor: template.glowColor,
    mission: template.mission,
    targetCharge: template.targetCharge,
    milestones,
  };
}

export function computePersonalBadge(spark: number): PersonalBadge {
  if (!Number.isSafeInteger(spark) || spark <= 0) {
    return { id: 'observer', title: 'Ready to Pulse' };
  }
  if (spark >= DAILY_TAP_LIMIT) {
    return { id: 'full-charge', title: 'Full Charge' };
  }
  if (spark >= 20) {
    return { id: 'core-keeper', title: 'Core Keeper' };
  }
  if (spark >= 10) {
    return { id: 'pulse-weaver', title: 'Pulse Weaver' };
  }
  return { id: 'contributor', title: 'Contributor' };
}

export function computeCommunitySnapshot(
  charge: number,
  core: DailyCoreSpec,
  contributorsCount: number
): CommunitySnapshot {
  const safeCharge =
    Number.isSafeInteger(charge) && charge >= 0
      ? Math.min(charge, MAX_SAFE_COUNTER)
      : 0;
  const safeContributors =
    Number.isSafeInteger(contributorsCount) && contributorsCount >= 0
      ? contributorsCount
      : 0;

  const rawPercent = Math.floor((safeCharge * 100) / core.targetCharge);
  const percentage = Math.min(100, Math.max(0, rawPercent));
  const unlockedMilestones = core.milestones.filter(
    (milestone) => safeCharge >= milestone.threshold
  );
  const nextMilestone =
    core.milestones.find((milestone) => safeCharge < milestone.threshold) ??
    null;

  return {
    charge: safeCharge,
    targetCharge: core.targetCharge,
    percentage,
    contributorsCount: safeContributors,
    unlockedMilestones,
    nextMilestone,
    overcharged: safeCharge > core.targetCharge,
    overchargeAmount: Math.max(0, safeCharge - core.targetCharge),
  };
}

export function buildPlayerSnapshot(
  username: string,
  tapsUsed: number,
  spark: number
): PlayerSnapshot {
  const safeTaps =
    Number.isSafeInteger(tapsUsed) && tapsUsed >= 0
      ? Math.min(tapsUsed, DAILY_TAP_LIMIT)
      : 0;
  const safeSpark =
    Number.isSafeInteger(spark) && spark >= 0
      ? Math.min(spark, MAX_SAFE_COUNTER)
      : 0;
  const tapsRemaining = Math.max(0, DAILY_TAP_LIMIT - safeTaps);

  return {
    username,
    tapsUsed: safeTaps,
    tapsRemaining,
    maxTaps: DAILY_TAP_LIMIT,
    spark: safeSpark,
    badge: computePersonalBadge(safeSpark),
    exhausted: tapsRemaining <= 0,
  };
}

export type PlayerProgress = {
  tapsUsed: number;
  spark: number;
};

export type TapDecision =
  | { kind: 'invalid-state' }
  | { kind: 'exhausted' }
  | { kind: 'overflow' }
  | {
      kind: 'accepted';
      nextPlayer: PlayerProgress;
      nextCommunityCharge: number;
      tapsRemaining: number;
      newlyUnlockedMilestones: MilestoneDefinition[];
    };

export function applyTapDecision(
  player: PlayerProgress,
  communityCharge: number,
  core: DailyCoreSpec
): TapDecision {
  if (
    !Number.isSafeInteger(player.tapsUsed) ||
    !Number.isSafeInteger(player.spark) ||
    !Number.isSafeInteger(communityCharge) ||
    player.tapsUsed < 0 ||
    player.spark < 0 ||
    communityCharge < 0
  ) {
    return { kind: 'invalid-state' };
  }

  if (player.tapsUsed >= DAILY_TAP_LIMIT) {
    return { kind: 'exhausted' };
  }

  if (
    communityCharge > MAX_SAFE_COUNTER - CHARGE_PER_TAP ||
    player.spark > MAX_SAFE_COUNTER - SPARK_PER_TAP
  ) {
    return { kind: 'overflow' };
  }

  const nextPlayer: PlayerProgress = {
    tapsUsed: player.tapsUsed + 1,
    spark: player.spark + SPARK_PER_TAP,
  };
  const nextCommunityCharge = communityCharge + CHARGE_PER_TAP;
  const newlyUnlockedMilestones = core.milestones.filter(
    (milestone) =>
      communityCharge < milestone.threshold &&
      nextCommunityCharge >= milestone.threshold
  );

  return {
    kind: 'accepted',
    nextPlayer,
    nextCommunityCharge,
    tapsRemaining: DAILY_TAP_LIMIT - nextPlayer.tapsUsed,
    newlyUnlockedMilestones,
  };
}
