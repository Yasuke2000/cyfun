import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
  real,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey().defaultRandom(),
  azureTenantId: varchar("azure_tenant_id", { length: 255 }).notNull().unique(),
  displayName: text("display_name").notNull(),
  primaryDomain: text("primary_domain").notNull(),
  connectedAt: timestamp("connected_at").defaultNow().notNull(),
  lastScanAt: timestamp("last_scan_at"),
  isActive: boolean("is_active").default(true).notNull(),
});

export const complianceSnapshots = pgTable("compliance_snapshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .references(() => tenants.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  overallScore: real("overall_score").notNull(),
  identifyScore: real("identify_score").notNull(),
  protectScore: real("protect_score").notNull(),
  detectScore: real("detect_score").notNull(),
  respondScore: real("respond_score").notNull(),
  recoverScore: real("recover_score").notNull(),
  totalControls: integer("total_controls").notNull(),
  compliantControls: integer("compliant_controls").notNull(),
  partialControls: integer("partial_controls").notNull(),
  nonCompliantControls: integer("non_compliant_controls").notNull(),
  notAssessedControls: integer("not_assessed_controls").notNull(),
  scanType: varchar("scan_type", { length: 50 }).default("manual").notNull(),
});

export const controlResults = pgTable("control_results", {
  id: uuid("id").primaryKey().defaultRandom(),
  snapshotId: uuid("snapshot_id")
    .references(() => complianceSnapshots.id)
    .notNull(),
  controlId: varchar("control_id", { length: 20 }).notNull(),
  status: varchar("status", { length: 30 }).notNull(),
  score: real("score").notNull(),
  totalItems: integer("total_items").default(0).notNull(),
  compliantItems: integer("compliant_items").default(0).notNull(),
  details: text("details"),
  findings: jsonb("findings").default([]),
  documentationMaturity: integer("documentation_maturity").default(1).notNull(),
  implementationMaturity: integer("implementation_maturity").default(1).notNull(),
  checkedAt: timestamp("checked_at").defaultNow().notNull(),
  isAutomated: boolean("is_automated").default(false).notNull(),
});

export const manualAttestations = pgTable("manual_attestations", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .references(() => tenants.id)
    .notNull(),
  controlId: varchar("control_id", { length: 20 }).notNull(),
  attestedBy: text("attested_by").notNull(),
  attestedAt: timestamp("attested_at").defaultNow().notNull(),
  status: varchar("status", { length: 30 }).notNull(),
  documentationMaturity: integer("documentation_maturity").default(1).notNull(),
  implementationMaturity: integer("implementation_maturity").default(1).notNull(),
  notes: text("notes"),
  evidenceUrls: jsonb("evidence_urls").default([]),
  expiresAt: timestamp("expires_at"),
});

export const externalScanResults = pgTable("external_scan_results", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .references(() => tenants.id)
    .notNull(),
  scanType: varchar("scan_type", { length: 50 }).notNull(),
  domain: text("domain").notNull(),
  grade: varchar("grade", { length: 10 }),
  score: real("score"),
  details: jsonb("details").default({}),
  scannedAt: timestamp("scanned_at").defaultNow().notNull(),
});
