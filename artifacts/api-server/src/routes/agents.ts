import { Router, type IRouter } from "express";
import { and, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db, agentsTable } from "@workspace/db";

const router: IRouter = Router();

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
  };
}

router.get("/agents", async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;

  const conditions: SQL[] = [];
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

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const rows = where
    ? await db.select().from(agentsTable).where(where).orderBy(sql`${agentsTable.featured} desc, ${agentsTable.reviews} desc`)
    : await db.select().from(agentsTable).orderBy(sql`${agentsTable.featured} desc, ${agentsTable.reviews} desc`);

  res.json(rows.map(serializeAgent));
});

router.get("/agents/:id", async (req, res) => {
  const [row] = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.id, req.params.id))
    .limit(1);

  if (!row) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }
  res.json(serializeAgent(row));
});

export default router;
