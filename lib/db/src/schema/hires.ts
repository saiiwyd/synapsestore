import {
  pgTable,
  text,
  integer,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { agentsTable } from "./agents";

export const HIRE_STATUSES = ["queued", "running", "completed", "failed"] as const;
export type HireStatus = (typeof HIRE_STATUSES)[number];

export const hiresTable = pgTable("hires", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  agentId: text("agent_id")
    .notNull()
    .references(() => agentsTable.id, { onDelete: "restrict" }),
  task: text("task").notNull(),
  contextNote: text("context_note"),
  deadline: text("deadline").notNull().default("asap"),
  notifyEmail: text("notify_email"),
  price: integer("price").notNull(),
  status: text("status", { enum: HIRE_STATUSES }).notNull().default("queued"),
  result: text("result"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const insertHireSchema = createInsertSchema(hiresTable);
export type InsertHire = z.infer<typeof insertHireSchema>;
export type Hire = typeof hiresTable.$inferSelect;
