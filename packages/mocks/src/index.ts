// @arena/mocks: the demo backend. A mock ApiClient over Lagos fixtures, the scenario switcher and fake realtime.
// Screens import ApiClient from @arena/api and get an instance from one place, so the real http client swaps in later.
export { createMockClient } from "./client";
export { ARENAS, ME, HERE, arenaSummary, demoBooking } from "./fixtures";
export { SCENARIOS, SCENARIO_GROUPS, initScenarios, scenarios, is, setScenarios, toggleScenario, onScenarios } from "./scenarios";
export type { Scenario } from "./scenarios";
export * from "./rules";
export * as showcase from "./showcase";
export { AREAS, MY_REVIEWS, OWNER_CONTACT, TOURNAMENTS_NEAR, reviewsFor, type ReviewFixture, type TournamentNear } from "./fixtures.core";
export { OWNER, OWNER_ARENAS, OWNER_BOOKINGS, OWNER_BLOCKS, OWNER_NOTIFICATIONS, earnings, verification, badgeFromToday, paymentLinkFor, arenaLinkFor, type OwnerBooking, type ArenaBlock, type BlockReason, type TimelineKind, type TimelineEvent, type Earnings, type Transaction, type TransactionStatus, type MerchantNotification, type MerchantNotificationKind, type Verification, type VerificationStatus, type RejectReason, type PaymentLink } from "./fixtures.merchant";
export { BOOKING_HISTORY, BOOKING_MORE_UPCOMING, BOOKING_BY_ID, lagosDay } from "./fixtures.history";
export { PLAYER_MONTHS, type PlayerMonth } from "./fixtures.months";
export { TOURNAMENTS, type Tournament, type TournamentStatus, type TournamentFormat, type TournamentTeam, type TournamentMatch, type TournamentRound, type TournamentStanding, type TournamentForm, type TournamentPlayerStat, type TournamentGroupKind } from "./fixtures.tournaments";
export { bracketSize, byesFor, knockoutRoundsFor, leagueGames, leagueMatchdays, planEnd, playerTournamentSeeds, readyToScore, renameInRun, roundRobin, scoreRun, standingsFrom, startRun, type RunLabels } from "./tournaments.run";
export { FEED_POSTS, type FeedPostFixture, type FeedMediaFixture } from "./fixtures.feed";
export { NOTIFICATIONS, PLAYER_STATS, PLAYER_SPORTS, SAVED_ARENA_IDS, CARD_LAST4, type PlayerNotification, type PlayerNotificationType, type PlayerNotificationAction } from "./fixtures.notifications";
export { bookingsOn, dayFrom, weekdayOf, weekOf, AVAILABILITY, POLICY_LOG, OWNER_REVIEWS, PAYOUTS, BALANCE, BLOCKED_PLAYERS, ANALYTICS, OWNER_TOURNAMENTS, OWNER_FEED, BADGE, SETTINGS, type HoursKind, type WeeklyHours, type HoursOverride, type ArenaAvailability, type PolicyChange, type ReviewTag, type OwnerReview, type PayoutStatus, type PayoutMethod, type PayoutLineKind, type PayoutLine, type Payout, type BlockedPlayer, type Analytics, type OwnerTournamentStatus, type OwnerTeam, type Announcement, type OwnerTournament, type OwnerFeedPost, type ContactRole, type Contact, type SupportMessage } from "./fixtures.merchant-web";
export { SPONSORED, type SponsoredListing, type SponsoredPlacement, type SponsoredAction } from "./fixtures.sponsored";
export { ACCOLADE_ART, ACCOLADE_KINDS, BADGES, BADGE_GROUPS, NEW_PLAYER_PROGRESS, PLAYER_PROGRESS, POINTS, levelFor, type Accolade, type AccoladeKind, type BadgeDef, type BadgeGroup, type BadgeId, type BadgeState, type LevelTier, type MedalArt, type MedalGlyph, type MedalTier, type PlayerProgress, type WeekRing } from "./fixtures.game";
export { NEW_OWNER_REFERRAL, NEW_PLAYER_REFERRAL, OWNER_REFERRAL, PLAYER_REFERRAL, REFERRAL_REWARD, referralCode, type Invite, type InviteStatus, type OwnerReferral, type OwnerReferralStatus, type PlayerReferral, type RedeemedCode, type ReferredOwner } from "./fixtures.referral";
export { BADGE_SHAPES, CREST_TONES, TEAM_NAME, TEAM_PHOTOS, TEAM_SEEDS, derivedAvatar, type BadgeShape, type CrestTone, type Team, type TeamAvatarData, type TeamMember, type TeamRole } from "./fixtures.teams";
export { teamGet, teamList, teamPut, teamRemove, teamAvatarFor, teamReset, teamSummaries, teamSummary } from "./teams";
export { shareFallback, shareFor, shareIsBuilt, shareItem, shareItems, type InviteInput } from "./share";
export {
  ADMINS, ADMIN_ME, ADMIN_VENUES, ADMIN_VENUE_LIST, MODERATION, DISPUTES, TRANSACTIONS, PAYOUT_REPORTS, PEOPLE, DAILY_REPORT, REPORT_METRICS, REPORT_DIMENSIONS, REPORT_RANGES, SCHEDULED_REPORTS,
  HEALTH_OK, HEALTH_INCIDENT, BOOKINGS_TODAY, buildReport, isMoneyMetric,
  type AdminRole, type AdminUser, type Decision, type AdminVenue, type FlagReason, type ModRisk, type ModKind, type ModOutcome, type ModUser, type ModItem,
  type CheckInResult, type CheckInAttempt, type OwnerLogKind, type OwnerLogEntry, type DisputeOutcome, type DisputePlayer, type DisputeCase,
  type TxState, type MismatchKind, type TxChannel, type WebhookStatus, type Resolution, type PaystackTx, type PayoutReportStatus, type PayoutReport,
  type PersonKind, type HistoryKind, type HistoryEntry, type ListingState, type OwnedArena, type Person,
  type DailyReport, type ReportMetric, type ReportDimension, type ReportRange, type ReportRow, type Cadence, type ScheduledReport,
  type HealthKey, type HealthStatus, type HealthRow,
} from "./fixtures.admin";
