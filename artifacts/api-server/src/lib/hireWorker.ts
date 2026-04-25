import { and, eq, isNull, lt, or, sql } from "drizzle-orm";
import {
  db,
  hiresTable,
  agentsTable,
  walletsTable,
  transactionsTable,
} from "@workspace/db";
import { GoogleGenAI } from "@google/genai";
import { logger } from "./logger";

const POLL_INTERVAL_MS = 2_000;
const MAX_TOKENS = 8192;
const MODEL = "gemini-2.5-flash";

if (!process.env.AI_INTEGRATIONS_GEMINI_BASE_URL || !process.env.AI_INTEGRATIONS_GEMINI_API_KEY) {
  throw new Error(
    "Gemini integration not provisioned: AI_INTEGRATIONS_GEMINI_BASE_URL and AI_INTEGRATIONS_GEMINI_API_KEY must be set.",
  );
}

const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});
// A hire that has been in 'running' for longer than this is considered
// orphaned (worker crashed / was killed mid-call) and will be failed +
// refunded. Generous enough to cover slow LLM calls but short enough that
// users aren't left waiting indefinitely after a deploy or OOM.
const RUN_TIMEOUT_MS = 10 * 60 * 1000;
// Per-LLM-call timeout. Kept comfortably under RUN_TIMEOUT_MS so that a
// hung (but not crashed) worker aborts the request itself and falls into
// the catch → failHire path, instead of waiting for another instance's
// recovery sweep.
const LLM_CALL_TIMEOUT_MS = 8 * 60 * 1000;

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
    .set({ status: "running", startedAt: new Date() })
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
    const completion = await Promise.race([
      ai.models.generateContent({
        model: MODEL,
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        config: {
          systemInstruction: systemPrompt,
          maxOutputTokens: MAX_TOKENS,
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error(`LLM call timed out after ${LLM_CALL_TIMEOUT_MS}ms`)),
          LLM_CALL_TIMEOUT_MS,
        ),
      ),
    ]);

    const text = completion.text?.trim();
    if (!text) {
      throw new Error("Empty response from model");
    }

    const transitioned = await db.transaction(async (tx) => {
      // Atomic finalisation: only credit the creator if this is the request
      // that actually transitioned the hire into 'completed'. Prevents a
      // double-payout if the worker is restarted mid-run.
      const finalised = await tx
        .update(hiresTable)
        .set({ status: "completed", result: text, completedAt: new Date() })
        .where(and(eq(hiresTable.id, hire.id), eq(hiresTable.status, "running")))
        .returning({ id: hiresTable.id });

      if (finalised.length === 0) return false;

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

      return true;
    });

    if (transitioned) {
      logger.info({ hireId: hire.id, agentId: agent.id }, "Hire completed");
    } else {
      // Lost the race — the recovery sweep (or another instance) already
      // failed/refunded this hire. Don't claim success.
      logger.warn(
        { hireId: hire.id, agentId: agent.id },
        "Hire result discarded; row was already finalised by another worker",
      );
    }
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

// Sweep up hires that are stuck in 'running' because the worker that
// claimed them was killed mid-call (deploy, OOM, crash). Each stale hire
// is failed + refunded via the existing failHire transaction, which is
// status-guarded so it's safe to race with other API instances doing the
// same sweep concurrently — only one will actually transition the row.
async function recoverStaleHires(): Promise<void> {
  try {
    const cutoff = new Date(Date.now() - RUN_TIMEOUT_MS);
    const stale = await db
      .select({
        id: hiresTable.id,
        userId: hiresTable.userId,
        agentId: hiresTable.agentId,
        price: hiresTable.price,
      })
      .from(hiresTable)
      .where(
        and(
          eq(hiresTable.status, "running"),
          or(
            lt(hiresTable.startedAt, cutoff),
            // Rows missing startedAt predate this tracking (or were claimed
            // by an older worker mid-deploy). Fall back to createdAt so we
            // don't prematurely fail a legitimately in-flight hire during a
            // rolling deploy — only sweep them once they're also older than
            // the run timeout by createdAt.
            and(
              isNull(hiresTable.startedAt),
              lt(hiresTable.createdAt, cutoff),
            ),
          ),
        ),
      );

    for (const row of stale) {
      const [agent] = await db
        .select({ name: agentsTable.name })
        .from(agentsTable)
        .where(eq(agentsTable.id, row.agentId))
        .limit(1);
      const agentName = agent?.name ?? "Agent";
      logger.warn(
        { hireId: row.id },
        "Recovering stale running hire (worker likely crashed); refunding user",
      );
      await failHire(
        row.id,
        row.userId,
        row.price,
        agentName,
        "The agent did not finish in time. You have been refunded.",
      );
    }
  } catch (err) {
    logger.error({ err }, "Stale hire recovery failed");
  }
}

async function pollOnce(): Promise<void> {
  if (running) return;
  running = true;
  try {
    // Recover orphaned 'running' hires before claiming new work so users
    // don't sit waiting behind a backlog of zombies.
    await recoverStaleHires();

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
  // pollOnce() also performs the stale-hire sweep, so any hires orphaned
  // by the previous process get recovered on startup.
  void pollOnce();
}

export function stopHireWorker(): void {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}
