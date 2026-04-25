import { Router, type IRouter } from "express";
import { and, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod/v4";
import { db, agentsTable } from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../lib/auth";
import { ensureUser } from "../lib/users";
import { buildPassportData, generateAccessKey } from "../lib/passport";

const router: IRouter = Router();

// Pick a color/glow from the agent's category so creator agents share the
// visual language of the seeded ones.
const CATEGORY_PALETTE: Record<string, string> = {
  Finance: "#34d399",
  Education: "#818cf8",
  "Dev Tools": "#58a6ff",
  Legal: "#f59e0b",
  Travel: "#06b6d4",
  Marketing: "#ec4899",
  Analytics: "#a78bfa",
  Sales: "#f97316",
};
const FALLBACK_COLOR = "#94a3b8";

function colorForCategory(category: string): string {
  return CATEGORY_PALETTE[category] ?? FALLBACK_COLOR;
}

function serializeAgent(row: typeof agentsTable.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    rating: Number(row.rating),
    reviews: row.reviews,
    userCount: row.userCount,
    price: row.price,
    icon: row.icon,
    color: row.color,
    glow: row.glow,
    tags: row.tags,
    featured: row.featured,
    createdByUserId: row.createdByUserId,
  };
}

router.get("/agents", async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;

  // Only show published agents in the public marketplace. Seeded agents
  // default to is_published=true so they remain visible.
  const conditions: SQL[] = [eq(agentsTable.isPublished, true)];
  if (category && category !== "All") {
    conditions.push(eq(agentsTable.category, category));
  }
  if (search) {
    const pattern = `%${search}%`;
    const condition = or(
      ilike(agentsTable.name, pattern),
      ilike(agentsTable.description, pattern),
    );
    if (condition) conditions.push(condition);
  }

  const where = and(...conditions);
  const rows = await db
    .select()
    .from(agentsTable)
    .where(where)
    .orderBy(sql`${agentsTable.featured} desc, ${agentsTable.reviews} desc`);

  res.json(rows.map(serializeAgent));
});

router.get("/agents/:id", async (req, res) => {
  const [row] = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.id, req.params.id))
    .limit(1);

  if (!row || !row.isPublished) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }
  res.json(serializeAgent(row));
});

const createAgentSchema = z.object({
  name: z.string().trim().min(3).max(60),
  description: z.string().trim().min(20).max(280),
  category: z.string().trim().min(1).max(40),
  icon: z.string().trim().max(8).optional(),
  tags: z.array(z.string().trim().min(1).max(24)).max(5).optional(),
  price: z.number().int().min(1).max(1000),
  prompt: z.string().trim().min(20).max(4000),
});

router.post("/agents", requireAuth, async (req, res) => {
  const { userId } = req as AuthedRequest;

  const parsed = createAgentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid agent submission",
      code: "validation_error",
    });
    return;
  }

  await ensureUser(userId);

  const body = parsed.data;
  const color = colorForCategory(body.category);
  const id = `creator_${crypto.randomUUID()}`;
  const icon = body.icon?.trim() || "🤖";
  const tags = (body.tags ?? [])
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .slice(0, 5);

  const accessKey = generateAccessKey();

  const [created] = await db
    .insert(agentsTable)
    .values({
      id,
      name: body.name,
      description: body.description,
      category: body.category,
      price: body.price,
      icon,
      color,
      glow: color,
      tags,
      featured: false,
      promptTemplate: body.prompt,
      createdByUserId: userId,
      isPublished: true,
      accessKey,
    })
    .returning();

  // Build the MCP-compatible passport from the just-inserted row
  // (so universal_id, system_prompt, etc. are exact).
  const passportData = buildPassportData(created);
  await db
    .update(agentsTable)
    .set({ passportData })
    .where(eq(agentsTable.id, created.id));

  res.status(201).json({
    ...serializeAgent(created),
    accessKey,
    passport: passportData,
  });
});

export default router;
