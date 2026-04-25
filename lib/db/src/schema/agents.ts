import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const agentsTable = pgTable(
  "agents",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    category: text("category").notNull(),
    rating: numeric("rating", { precision: 3, scale: 2 }).notNull().default("4.5"),
    reviews: integer("reviews").notNull().default(0),
    userCount: text("user_count").notNull().default("0"),
    price: integer("price").notNull(),
    icon: text("icon").notNull(),
    color: text("color").notNull(),
    glow: text("glow").notNull(),
    tags: text("tags").array().notNull().default([]),
    featured: boolean("featured").notNull().default(false),
    promptTemplate: text("prompt_template").notNull().default(""),
    createdByUserId: text("created_by_user_id").references(() => usersTable.id, {
      onDelete: "set null",
    }),
    isPublished: boolean("is_published").notNull().default(true),
    // MCP-compatible "Portable Passport" — system prompt, tool definitions,
    // endpoints, etc. Nullable for legacy agents; backfilled on first read.
    passportData: jsonb("passport_data"),
    // Bearer-style key external clients pass via `x-access-key` to /api/summon/:id.
    // Nullable for legacy rows; auto-generated for new agents.
    accessKey: text("access_key"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    accessKeyUnique: uniqueIndex("agents_access_key_unique").on(table.accessKey),
  }),
);

export const insertAgentSchema = createInsertSchema(agentsTable);
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agentsTable.$inferSelect;
