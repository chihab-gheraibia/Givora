import {
  bigserial,
  boolean,
  char,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Givora data model — Work 6 design only.
 *
 * Money is always numeric(14,2), never float. Guest giving keeps donorId null.
 * Polymorphic references (verifications, audit_logs) are intentionally plain
 * uuid/text columns: Postgres cannot FK to "one of several tables".
 * Tenant/white-label columns arrive in Work 16; this migration stays
 * single-tenant on purpose.
 */

export const userRole = pgEnum("user_role", ["donor", "organiser", "reviewer", "admin"]);
export const orgVerificationStatus = pgEnum("org_verification_status", [
  "unverified",
  "pending",
  "verified",
  "rejected",
  "suspended",
]);
export const campaignStatus = pgEnum("campaign_status", [
  "draft",
  "pending_review",
  "active",
  "paused",
  "completed",
  "cancelled",
]);
export const donationStatus = pgEnum("donation_status", [
  "pending",
  "succeeded",
  "failed",
  "refunded",
  "disputed",
]);
export const payoutStatus = pgEnum("payout_status", [
  "scheduled",
  "in_transit",
  "paid",
  "failed",
  "cancelled",
]);
export const giftStatus = pgEnum("gift_status", ["active", "paused", "cancelled"]);
export const verificationStatus = pgEnum("verification_status", [
  "pending",
  "approved",
  "rejected",
  "expired",
]);
export const verificationSubject = pgEnum("verification_subject", ["organisation", "campaign"]);
export const ledgerEventType = pgEnum("ledger_event_type", [
  "donation_created",
  "payment_succeeded",
  "payment_failed",
  "fee_assessed",
  "refund_issued",
  "payout_scheduled",
  "payout_paid",
  "verification_changed",
  "campaign_published",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Stored lowercase; Work 9 enforces normalisation at the auth boundary.
    email: text("email").notNull(),
    displayName: text("display_name"),
    role: userRole("role").notNull().default("donor"),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("users_email_unique").on(table.email),
    index("users_role_idx").on(table.role),
  ],
);

export const organisations = pgTable(
  "organisations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    legalName: text("legal_name").notNull(),
    tradingName: text("trading_name"),
    // ISO 3166-1 alpha-2. Kept as char(2) so bad values fail loudly.
    country: char("country", { length: 2 }).notNull(),
    registrationNumber: text("registration_number"),
    website: text("website"),
    description: text("description"),
    verificationStatus: orgVerificationStatus("verification_status")
      .notNull()
      .default("unverified"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("organisations_slug_unique").on(table.slug),
    index("organisations_country_idx").on(table.country),
    index("organisations_verification_idx").on(table.verificationStatus),
  ],
);

export const campaigns = pgTable(
  "campaigns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organisationId: uuid("organisation_id")
      .notNull()
      .references(() => organisations.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    purpose: text("purpose").notNull(),
    tag: text("tag").notNull(),
    country: char("country", { length: 2 }).notNull(),
    location: text("location").notNull(),
    legalRecipientName: text("legal_recipient_name").notNull(),
    goalAmount: numeric("goal_amount", { precision: 14, scale: 2 }).notNull(),
    raisedAmount: numeric("raised_amount", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    currency: char("currency", { length: 3 }).notNull().default("USD"),
    donorCount: integer("donor_count").notNull().default(0),
    status: campaignStatus("status").notNull().default("draft"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    nextVerificationAt: timestamp("next_verification_at", { withTimezone: true }),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("campaigns_slug_unique").on(table.slug),
    index("campaigns_organisation_idx").on(table.organisationId),
    index("campaigns_status_idx").on(table.status),
    index("campaigns_country_tag_idx").on(table.country, table.tag),
    index("campaigns_ends_at_idx").on(table.endsAt),
  ],
);

export const monthlyGifts = pgTable(
  "monthly_gifts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    donorId: uuid("donor_id").references(() => users.id, { onDelete: "set null" }),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "restrict" }),
    email: text("email").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    currency: char("currency", { length: 3 }).notNull().default("USD"),
    coverFees: boolean("cover_fees").notNull().default(false),
    status: giftStatus("status").notNull().default("active"),
    provider: text("provider").notNull().default("stripe"),
    subscriptionId: text("subscription_id"),
    cardLast4: char("card_last4", { length: 4 }),
    nextChargeAt: timestamp("next_charge_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("monthly_gifts_subscription_unique").on(table.subscriptionId),
    index("monthly_gifts_donor_idx").on(table.donorId),
    index("monthly_gifts_campaign_idx").on(table.campaignId),
    index("monthly_gifts_status_idx").on(table.status),
  ],
);

export const donations = pgTable(
  "donations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "restrict" }),
    donorId: uuid("donor_id").references(() => users.id, { onDelete: "set null" }),
    monthlyGiftId: uuid("monthly_gift_id").references(() => monthlyGifts.id, {
      onDelete: "set null",
    }),
    email: text("email").notNull(),
    displayName: text("display_name"),
    anonymous: boolean("anonymous").notNull().default(false),
    marketingConsent: boolean("marketing_consent").notNull().default(false),
    // amount is the beneficiary gift; chargedAmount is what the donor pays.
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    feeCoverAmount: numeric("fee_cover_amount", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    processingFeeAmount: numeric("processing_fee_amount", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    platformFeeAmount: numeric("platform_fee_amount", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    chargedAmount: numeric("charged_amount", { precision: 14, scale: 2 }).notNull(),
    currency: char("currency", { length: 3 }).notNull(),
    settlementCurrency: char("settlement_currency", { length: 3 }),
    fxRate: numeric("fx_rate", { precision: 18, scale: 8 }),
    fxAt: timestamp("fx_at", { withTimezone: true }),
    status: donationStatus("status").notNull().default("pending"),
    provider: text("provider").notNull().default("stripe"),
    paymentIntentId: text("payment_intent_id"),
    refundedAmount: numeric("refunded_amount", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    refundedAt: timestamp("refunded_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("donations_payment_intent_unique").on(table.paymentIntentId),
    index("donations_campaign_idx").on(table.campaignId),
    index("donations_donor_idx").on(table.donorId),
    index("donations_email_idx").on(table.email),
    index("donations_status_idx").on(table.status),
    index("donations_created_at_idx").on(table.createdAt),
    index("donations_monthly_gift_idx").on(table.monthlyGiftId),
  ],
);

export const payouts = pgTable(
  "payouts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organisationId: uuid("organisation_id")
      .notNull()
      .references(() => organisations.id, { onDelete: "restrict" }),
    campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "set null" }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    currency: char("currency", { length: 3 }).notNull(),
    status: payoutStatus("status").notNull().default("scheduled"),
    provider: text("provider").notNull().default("stripe"),
    transferId: text("transfer_id"),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }).notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    failureReason: text("failure_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("payouts_transfer_unique").on(table.transferId),
    index("payouts_organisation_idx").on(table.organisationId),
    index("payouts_campaign_idx").on(table.campaignId),
    index("payouts_status_idx").on(table.status),
    index("payouts_scheduled_for_idx").on(table.scheduledFor),
  ],
);

export const ledgerEvents = pgTable(
  "ledger_events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    donationId: uuid("donation_id").references(() => donations.id, { onDelete: "restrict" }),
    campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "restrict" }),
    organisationId: uuid("organisation_id").references(() => organisations.id, {
      onDelete: "restrict",
    }),
    eventType: ledgerEventType("event_type").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }),
    currency: char("currency", { length: 3 }),
    description: text("description").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    // Append-only: no updatedAt column by design.
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("ledger_events_donation_idx").on(table.donationId),
    index("ledger_events_campaign_idx").on(table.campaignId),
    index("ledger_events_organisation_idx").on(table.organisationId),
    index("ledger_events_event_type_idx").on(table.eventType),
    index("ledger_events_occurred_at_idx").on(table.occurredAt),
  ],
);

export const verifications = pgTable(
  "verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    subjectType: verificationSubject("subject_type").notNull(),
    // Polymorphic by design: points at organisations.id or campaigns.id.
    subjectId: uuid("subject_id").notNull(),
    status: verificationStatus("status").notNull().default("pending"),
    reviewerId: uuid("reviewer_id").references(() => users.id, { onDelete: "set null" }),
    checkedAt: timestamp("checked_at", { withTimezone: true }),
    validUntil: timestamp("valid_until", { withTimezone: true }),
    evidence: jsonb("evidence").$type<Array<{ kind: string; reference: string }>>(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("verifications_subject_idx").on(table.subjectType, table.subjectId),
    index("verifications_status_idx").on(table.status),
    index("verifications_valid_until_idx").on(table.validUntil),
  ],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id").notNull(),
    before: jsonb("before").$type<Record<string, unknown>>(),
    after: jsonb("after").$type<Record<string, unknown>>(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("audit_logs_actor_idx").on(table.actorId),
    index("audit_logs_target_idx").on(table.targetType, table.targetId),
    index("audit_logs_action_idx").on(table.action),
    index("audit_logs_created_at_idx").on(table.createdAt),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Organisation = typeof organisations.$inferSelect;
export type NewOrganisation = typeof organisations.$inferInsert;
export type CampaignRecord = typeof campaigns.$inferSelect;
export type NewCampaign = typeof campaigns.$inferInsert;
export type Donation = typeof donations.$inferSelect;
export type NewDonation = typeof donations.$inferInsert;
export type MonthlyGiftRecord = typeof monthlyGifts.$inferSelect;
export type Payout = typeof payouts.$inferSelect;
export type LedgerEvent = typeof ledgerEvents.$inferSelect;
export type Verification = typeof verifications.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
