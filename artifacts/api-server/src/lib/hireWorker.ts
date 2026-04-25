import { and, eq, sql } from "drizzle-orm";
import {
  db,
  hiresTable,
  agentsTable,
  walletsTable,
  transactionsTable,
} from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { logger } from "./logger";

const POLL_INTERVAL_MS = 2_000;
const MAX_TOKENS = 8192;
const MODEL = "gpt-5.4";

// Platform takes 20% of every creator-agent sale. Round down so the
// platform always gets at least the rounding cents (creator never overpaid).
const CREATOR_REVENUE_BPS = 8000; // 80% to the creator

function creatorPayout(price: number): number {
  return Math.floor((price * CREATOR_REVENUE_BPS) / 10_000);
}

let pollTimer: NodeJS.Timeout | null = null;
let running = false;

async function runHire(hireId: string): Promise<void> {
  const claimed = await db
    .update(hiresTable)
    .set({ status: "running" })
    .where(and(eq(hiresTable.id, hireId), eq(hiresTable.status, "queued")))
    .returning();

  if (claimed.length === 0) return;
  const hire = claimed[0];

  const [agent] = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.id, hire.agentId))
    .limit(1);

  if (!agent) {
    logger.error({ hireId, agentId: hire.agentId }, "Agent missing for hire");
    await failHire(hire.id, hire.userId, hire.price, "Agent", "Agent no longer exists.");
    return;
  }

  const systemPrompt =
    agent.promptTemplate?.trim() ||
    `You are ${agent.name}, an AI assistant in the ${agent.category} category. Help the user with their task.`;

  const userPrompt = [
    `Task: ${hire.task}`,
    hire.contextNote ? `\nAdditional context: ${hire.contextNote}` : "",
  ]
    .join("")
    .trim();

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: MAX_TOKENS,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const text = completion.choices[0]?.message?.content?.trim();
    if (!text) {
      throw new Error("Empty response from model");
    }

    await db.transaction(async (tx) => {
      // Atomic finalisation: only credit the creator if this is the request
      // that actually transitioned the hire into 'completed'. Prevents a
      // double-payout if the worker is restarted mid-run.
      const finalised = await tx
        .update(hiresTable)
        .set({ status: "completed", result: text, completedAt: new Date() })
        .where(and(eq(hiresTable.id, hire.id), eq(hiresTable.status, "running")))
        .returning({ id: hiresTable.id });

      if (finalised.length === 0) return;

      // Credit the creator (minus platform fee). Seeded agents have no
      // creator and therefore generate no payout.
      if (agent.createdByUserId) {
        const payout = creatorPayout(hire.price);
        if (payout > 0) {
          await tx
            .update(walletsTable)
            .set({
              balance: sql`${walletsTable.balance} + ${payout}`,
              updatedAt: new Date(),
            })
            .where(eq(walletsTable.userId, agent.createdByUserId));

          await tx.insert(transactionsTable).values({
            userId: agent.createdByUserId,
            type: "credit",
            amount: payout,
            label: `Sale: ${agent.name}`,
            hireId: hire.id,
          });
        }
      }
    });

    logger.info({ hireId: hire.id, agentId: agent.id }, "Hire completed");
  } catch (err) {
    logger.error({ err, hireId: hire.id }, "Hire failed; refunding user");
    await failHire(hire.id, hire.userId, hire.price, agent.name, errorMessage(err));
  }
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  try {
    return String(err);
  } catch {
    return "Unknown error";
  }
}

async function failHire(
  hireId: string,
  userId: string,
  price: number,
  agentName: string,
  message: string,
): Promise<void> {
  await db.transaction(async (tx) => {
    // Only refund if not already finalised — protects against double-refund.
    const updated = await tx
      .update(hiresTable)
      .set({
        status: "failed",
        result: `Run failed: ${message}`,
        completedAt: new Date(),
      })
      .where(
        and(
          eq(hiresTable.id, hireId),
          sql`${hiresTable.status} not in ('completed','failed')`,
        ),
      )
      .returning({ id: hiresTable.id });

    if (updated.length === 0) return;

    await tx
      .update(walletsTable)
      .set({
        balance: sql`${walletsTable.balance} + ${price}`,
        updatedAt: new Date(),
      })
      .where(eq(walletsTable.userId, userId));

    await tx.insert(transactionsTable).values({
      userId,
      type: "credit",
      amount: price,
      label: `Refund: ${agentName}`,
      hireId,
    });
  });
}

async function pollOnce(): Promise<void> {
  if (running) return;
  running = true;
  try {
    const queued = await db
      .select({ id: hiresTable.id })
      .from(hiresTable)
      .where(eq(hiresTable.status, "queued"))
      .orderBy(hiresTable.createdAt)
      .limit(5);

    for (const row of queued) {
      // Run sequentially to keep concurrency simple and rate-limit friendly.
      await runHire(row.id);
    }
  } catch (err) {
    logger.error({ err }, "Hire worker poll failed");
  } finally {
    running = false;
  }
}

export function startHireWorker(): void {
  if (pollTimer) return;
  logger.info({ intervalMs: POLL_INTERVAL_MS }, "Starting hire worker");
  pollTimer = setInterval(() => {
    void pollOnce();
  }, POLL_INTERVAL_MS);
  // Kick off immediately so newly-queued hires don't wait the full interval.
  void pollOnce();
}

export function stopHireWorker(): void {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}
