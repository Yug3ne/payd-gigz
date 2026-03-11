import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ============================================
// Users
// ============================================

export const users = sqliteTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  tenantId: text("tenant_id"),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  role: text("role", { enum: ["client", "talent", "admin"] }).notNull(),
  walletId: text("wallet_id"), // Payd Connect wallet UUID
  externalId: text("external_id"), // maps to wallet external_id in Payd Connect
  avatarUrl: text("avatar_url"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`)
    .$onUpdateFn(() => new Date().toISOString()),
});

// ============================================
// Integrator Ownership
// ============================================

export const integratorOwners = sqliteTable("integrator_owners", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  paydAccountUsername: text("payd_account_username").notNull().unique(),
  paydIntegratorId: text("payd_integrator_id"),
  ownerUserId: text("owner_user_id")
    .notNull()
    .references(() => users.id),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`)
    .$onUpdateFn(() => new Date().toISOString()),
});

// ============================================
// Gigs
// ============================================

export const gigs = sqliteTable("gigs", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  tenantId: text("tenant_id"),
  title: text("title").notNull(),
  description: text("description"),
  clientId: text("client_id")
    .notNull()
    .references(() => users.id),
  talentId: text("talent_id").references(() => users.id),
  category: text("category"),
  currency: text("currency").notNull().default("KES"),
  budget: real("budget").notNull(),
  status: text("status", {
    enum: ["draft", "open", "funded", "in_progress", "completed", "cancelled"],
  })
    .notNull()
    .default("draft"),
  fundedAmount: real("funded_amount").notNull().default(0),
  escrowedAmount: real("escrowed_amount").notNull().default(0),
  releasedAmount: real("released_amount").notNull().default(0),
  payoutRail: text("payout_rail").default("mpesa"),
  dueAt: text("due_at"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`)
    .$onUpdateFn(() => new Date().toISOString()),
});

// ============================================
// Milestones
// ============================================

export const milestones = sqliteTable("milestones", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  tenantId: text("tenant_id"),
  gigId: text("gig_id")
    .notNull()
    .references(() => gigs.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  amount: real("amount").notNull(),
  order: integer("order").notNull().default(0),
  status: text("status", {
    enum: ["pending", "funded", "escrowed", "released", "paid"],
  })
    .notNull()
    .default("pending"),
  escrowId: text("escrow_id"), // Payd Connect escrow UUID
  transactionId: text("transaction_id"), // Payd Connect transaction UUID
  dueAt: text("due_at"),
  completedAt: text("completed_at"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`)
    .$onUpdateFn(() => new Date().toISOString()),
});

// ============================================
// Gig Transactions (links gig actions to Payd Connect)
// ============================================

export const gigTransactions = sqliteTable("gig_transactions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  tenantId: text("tenant_id"),
  gigId: text("gig_id")
    .notNull()
    .references(() => gigs.id, { onDelete: "cascade" }),
  milestoneId: text("milestone_id").references(() => milestones.id),
  type: text("type", {
    enum: ["collection", "escrow_create", "escrow_release", "escrow_cancel", "payout"],
  }).notNull(),
  paydTxId: text("payd_tx_id"), // Payd Connect transaction UUID
  paydEscrowId: text("payd_escrow_id"), // Payd Connect escrow UUID
  amount: real("amount").notNull(),
  currency: text("currency").notNull().default("KES"),
  status: text("status").notNull().default("pending"), // mirrors Payd Connect status
  metadata: text("metadata", { mode: "json" }),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`)
    .$onUpdateFn(() => new Date().toISOString()),
});

// ============================================
// Tenant Auth
// ============================================

export const tenants = sqliteTable("tenants", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  paydApiUsername: text("payd_api_username"),
  paydApiPassword: text("payd_api_password"),
  paydAccountUsername: text("payd_account_username"),
  paydIntegratorId: text("payd_integrator_id"),
  isInitialized: integer("is_initialized", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`)
    .$onUpdateFn(() => new Date().toISOString()),
});

export const authUsers = sqliteTable("auth_users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  tenantId: text("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`)
    .$onUpdateFn(() => new Date().toISOString()),
});

export const authSessions = sqliteTable("auth_sessions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});
