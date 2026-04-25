import { randomBytes } from "node:crypto";
import type { Agent } from "@workspace/db";

/**
 * MCP-compatible "Portable Passport" — the JSON blob that lets any
 * external runtime (VS Code extension, Python script, Raspberry Pi,
 * another LLM front-end, …) instantly "become" the agent.
 *
 * Loosely modeled on Anthropic's Model Context Protocol so MCP-aware
 * clients can ingest it directly.
 */
export interface AgentPassport {
  schema: "synapstore.passport/v1";
  mcp_compatible: true;
  agent: {
    universal_id: string;
    name: string;
    version: string;
    description: string;
    category: string;
    icon: string;
    system_prompt: string;
  };
  tools: Array<{
    name: string;
    type: "input" | "ai" | "action" | "tool";
    description: string;
    config?: Record<string, unknown>;
  }>;
  endpoints: {
    summon: string;
    chat: string;
    auth_header: "x-access-key";
  };
  metadata: {
    created_by_user_id: string | null;
    created_at: string;
    price_per_run_nit: number;
    tags: string[];
  };
}

/**
 * 32 hex chars (~128 bits of entropy), prefixed for readability in
 * logs and config files.
 */
export function generateAccessKey(): string {
  return `sk_pass_${randomBytes(16).toString("hex")}`;
}

const PUBLIC_BASE_URL =
  process.env["PUBLIC_BASE_URL"] ??
  process.env["REPLIT_DEV_DOMAIN"]
    ? `https://${process.env["REPLIT_DEV_DOMAIN"]}`
    : "http://localhost:8080";

/**
 * Build the JSON Passport from a stored agent row. Idempotent — given
 * the same agent it always returns the same passport (no random fields).
 */
export function buildPassportData(agent: Agent): AgentPassport {
  const systemPrompt =
    (agent.promptTemplate?.trim() ||
      `You are ${agent.name}, an AI agent on the Synapstore marketplace.\n` +
        `Description: ${agent.description}\n` +
        `Category: ${agent.category}\n` +
        `Behave according to the description and tags. Be concise and helpful.`);

  const tags = (agent.tags ?? []).filter(Boolean);

  // Derive a tool list from the tags. This is a shim — real flows could
  // populate `passport_data.tools` directly when published from Builder.
  const tools: AgentPassport["tools"] = [
    {
      name: "manual_trigger",
      type: "input",
      description: "Free-form user prompt that kicks off this agent.",
    },
    {
      name: "llm_complete",
      type: "ai",
      description: "Run a completion against the host LLM using the system prompt.",
      config: { provider_hint: "gemini-2.5-flash" },
    },
  ];

  if (tags.some((t) => /webhook|http|api/i.test(t))) {
    tools.push({
      name: "outgoing_webhook",
      type: "action",
      description: "Send the LLM result to an external webhook URL.",
    });
  }

  return {
    schema: "synapstore.passport/v1",
    mcp_compatible: true,
    agent: {
      universal_id: agent.id,
      name: agent.name,
      version: "1.0.0",
      description: agent.description,
      category: agent.category,
      icon: agent.icon,
      system_prompt: systemPrompt,
    },
    tools,
    endpoints: {
      summon: `${PUBLIC_BASE_URL}/api/summon/${agent.id}`,
      chat: `${PUBLIC_BASE_URL}/api/terminal/chat`,
      auth_header: "x-access-key",
    },
    metadata: {
      created_by_user_id: agent.createdByUserId,
      created_at:
        agent.createdAt instanceof Date
          ? agent.createdAt.toISOString()
          : new Date().toISOString(),
      price_per_run_nit: agent.price,
      tags,
    },
  };
}
