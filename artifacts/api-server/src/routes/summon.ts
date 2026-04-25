import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod/v4";
import { GoogleGenAI } from "@google/genai";
import { db, agentsTable } from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../lib/auth";
import { ensureUser } from "../lib/users";
import {
  buildPassportData,
  generateAccessKey,
  type AgentPassport,
} from "../lib/passport";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const MODEL = "gemini-2.5-flash";
const TERMINAL_MAX_TOKENS = 1024;

if (
  !process.env["AI_INTEGRATIONS_GEMINI_BASE_URL"] ||
  !process.env["AI_INTEGRATIONS_GEMINI_API_KEY"]
) {
  throw new Error(
    "Gemini integration not provisioned: AI_INTEGRATIONS_GEMINI_BASE_URL and AI_INTEGRATIONS_GEMINI_API_KEY must be set.",
  );
}

const ai = new GoogleGenAI({
  apiKey: process.env["AI_INTEGRATIONS_GEMINI_API_KEY"],
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env["AI_INTEGRATIONS_GEMINI_BASE_URL"],
  },
});

/**
 * Lazily backfill passport_data + access_key for legacy agents that
 * predate the Passport feature. First read of any older agent will
 * generate and persist its passport so subsequent calls are fast.
 */
async function ensurePassport(agentId: string): Promise<{
  passport: AgentPassport;
  accessKey: string;
} | null> {
  const [row] = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.id, agentId))
    .limit(1);

  if (!row || !row.isPublished) return null;

  let accessKey = row.accessKey;
  let passport = row.passportData as AgentPassport | null;

  if (!accessKey || !passport) {
    accessKey = accessKey ?? generateAccessKey();
    passport = buildPassportData({ ...row, accessKey });
    await db
      .update(agentsTable)
      .set({ accessKey, passportData: passport })
      .where(eq(agentsTable.id, agentId));
  }

  return { passport, accessKey };
}

/**
 * Public Summoning endpoint — accepts the access key via the
 * `x-access-key` header (preferred for SDKs / curl) or `?key=` query
 * param (handy for shell one-liners). Returns the full MCP-compatible
 * passport so any external runtime can "become" the agent.
 */
router.post("/summon/:agent_id", async (req, res) => {
  const headerKey =
    typeof req.headers["x-access-key"] === "string"
      ? req.headers["x-access-key"]
      : null;
  const queryKey = typeof req.query["key"] === "string" ? req.query["key"] : null;
  const providedKey = headerKey ?? queryKey;

  if (!providedKey) {
    res.status(401).json({
      error: "Missing access key. Pass `x-access-key: <key>` header or `?key=<key>`.",
      code: "missing_access_key",
    });
    return;
  }

  const data = await ensurePassport(req.params.agent_id);
  if (!data) {
    res.status(404).json({ error: "Agent not found", code: "not_found" });
    return;
  }

  if (data.accessKey !== providedKey) {
    res.status(403).json({
      error: "Invalid access key for this agent.",
      code: "invalid_access_key",
    });
    return;
  }

  res.json({
    summoned: true,
    agent_id: req.params.agent_id,
    passport: data.passport,
  });
});

/**
 * Demo-client shortcut: returns the passport for the embedded Terminal
 * Emulator using the signed-in user's session instead of an access key.
 * Anyone signed in can summon any *published* agent for the in-app demo
 * (matches the marketplace UX where you can try before you buy).
 */
router.post("/terminal/summon/:agent_id", requireAuth, async (req, res) => {
  const { userId } = req as AuthedRequest;
  await ensureUser(userId);

  const agentId = String(req.params.agent_id);
  const data = await ensurePassport(agentId);
  if (!data) {
    res.status(404).json({ error: "Agent not found", code: "not_found" });
    return;
  }

  // Owners get the access key revealed; everyone else gets a redacted
  // value so they can see *that* a key exists without grabbing it.
  const [row] = await db
    .select({ createdByUserId: agentsTable.createdByUserId })
    .from(agentsTable)
    .where(eq(agentsTable.id, agentId))
    .limit(1);
  const isOwner = row?.createdByUserId === userId;

  res.json({
    summoned: true,
    agent_id: agentId,
    is_owner: isOwner,
    access_key: isOwner ? data.accessKey : "sk_pass_••••••••••••••••",
    passport: data.passport,
  });
});

const chatSchema = z.object({
  agentId: z.string().min(1),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().min(1).max(8000),
      }),
    )
    .min(1)
    .max(20),
});

router.post("/terminal/chat", requireAuth, async (req, res) => {
  const { userId } = req as AuthedRequest;
  await ensureUser(userId);

  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid chat payload", code: "validation_error" });
    return;
  }

  const data = await ensurePassport(parsed.data.agentId);
  if (!data) {
    res.status(404).json({ error: "Agent not found", code: "not_found" });
    return;
  }

  const systemInstruction = data.passport.agent.system_prompt;

  try {
    const completion = await ai.models.generateContent({
      model: MODEL,
      contents: parsed.data.messages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      })),
      config: {
        systemInstruction,
        maxOutputTokens: TERMINAL_MAX_TOKENS,
      },
    });

    const reply = completion.text?.trim();
    if (!reply) {
      throw new Error("Empty response from model");
    }
    res.json({ reply });
  } catch (err) {
    logger.error({ err, agentId: parsed.data.agentId }, "Terminal chat failed");
    res
      .status(502)
      .json({ error: "LLM call failed", code: "llm_error" });
  }
});

/**
 * Owner-only credentials endpoint — lets the creator reveal the
 * passport access key from the My Agents page so they can copy it
 * into a VS Code extension, Python script, etc.
 */
router.get("/me/agents/:id/credentials", requireAuth, async (req, res) => {
  const { userId } = req as AuthedRequest;
  await ensureUser(userId);

  const agentId = String(req.params.id);
  const [row] = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.id, agentId))
    .limit(1);

  if (!row || row.createdByUserId !== userId) {
    res.status(404).json({ error: "Agent not found", code: "not_found" });
    return;
  }

  const data = await ensurePassport(agentId);
  if (!data) {
    res.status(404).json({ error: "Agent not found", code: "not_found" });
    return;
  }

  res.json({
    agent_id: row.id,
    name: row.name,
    access_key: data.accessKey,
    passport: data.passport,
  });
});

export default router;
