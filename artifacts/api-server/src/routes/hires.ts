import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { z } from "zod/v4";
import {
  db,
  agentsTable,
  hiresTable,
  walletsTable,
  transactionsTable,
} from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../lib/auth";
import { ensureUser } from "../lib/users";

const router: IRouter = Router();

const createHireSchema = z.object({
  agentId: z.string().min(1),
  task: z.string().min(1).max(2000),
  contextNote: z.string().max(2000).nullish(),
  deadline: z.enum(["asap", "1h", "24h", "custom"]).default("asap"),
  notifyEmail: z.string().email().nullish().or(z.literal("")),
});

router.post("/hires", requireAuth, async (req, res) => {
  const { userId } = req as AuthedRequest;
  const parsed = createHireSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid request",
      code: "validation_error",
    });
    return;
  }
  const body = parsed.data;

  // Make sure user + wallet exist
  await ensureUser(userId);

  const [agent] = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.id, body.agentId))
    .limit(1);
  if (!agent || !agent.isPublished) {
    res.status(404).json({ error: "Agent not found", code: "agent_not_found" });
    return;
  }

  try {
    const result = await db.transaction(async (tx) => {
      // Atomic conditional debit — only succeeds if balance >= price.
      const debited = await tx
        .update(walletsTable)
        .set({
          balance: sql`${walletsTable.balance} - ${agent.price}`,
          updatedAt: new Date(),
        })
        .where(
          sql`${walletsTable.userId} = ${userId} AND ${walletsTable.balance} >= ${agent.price}`,
        )
        .returning({ balance: walletsTable.balance });

      if (debited.length === 0) {
        throw new InsufficientBalanceError();
      }

      const [hire] = await tx
        .insert(hiresTable)
        .values({
          userId,
          agentId: agent.id,
          task: body.task,
          contextNote: body.contextNote || null,
          deadline: body.deadline,
          notifyEmail: body.notifyEmail || null,
          price: agent.price,
          status: "queued",
        })
        .returning();

      await tx.insert(transactionsTable).values({
        userId,
        type: "debit",
        amount: agent.price,
        label: `Hired: ${agent.name}`,
        hireId: hire.id,
      });

      return hire;
    });

    res.status(201).json({
      id: result.id,
      agentId: result.agentId,
      agentName: agent.name,
      agentIcon: agent.icon,
      agentColor: agent.color,
      task: result.task,
      contextNote: result.contextNote,
      deadline: result.deadline,
      notifyEmail: result.notifyEmail,
      price: result.price,
      status: result.status,
      result: result.result,
      createdAt: result.createdAt.toISOString(),
      completedAt: result.completedAt ? result.completedAt.toISOString() : null,
    });
  } catch (err) {
    if (err instanceof InsufficientBalanceError) {
      res.status(402).json({
        error: "Insufficient NIT-Coin balance",
        code: "insufficient_balance",
      });
      return;
    }
    throw err;
  }
});

class InsufficientBalanceError extends Error {
  constructor() {
    super("Insufficient balance");
  }
}

export default router;
