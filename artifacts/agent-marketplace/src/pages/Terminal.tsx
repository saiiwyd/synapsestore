import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useAuth } from "@clerk/react";
import { Terminal as TerminalIcon, Power, Zap } from "lucide-react";
import { useAuthGate } from "@/state/AuthGate";

const basePath = import.meta.env.BASE_URL;
const apiBase = `${basePath}api`;

interface PassportTool {
  name: string;
  type: string;
  description: string;
}

interface AgentPassport {
  agent: {
    universal_id: string;
    name: string;
    version: string;
    description: string;
    category: string;
    icon: string;
    system_prompt: string;
  };
  tools: PassportTool[];
  endpoints: { summon: string; chat: string; auth_header: string };
  metadata: { tags: string[]; price_per_run_nit: number };
}

type Line =
  | { kind: "system"; text: string }
  | { kind: "info"; text: string }
  | { kind: "user"; text: string }
  | { kind: "agent"; text: string }
  | { kind: "error"; text: string }
  | { kind: "passport"; passport: AgentPassport; accessKey: string };

interface ChatMsg {
  role: "user" | "model";
  text: string;
}

const BOOT_LINES: Line[] = [
  { kind: "system", text: "Synapstore Live Demo Terminal v1.0.0" },
  { kind: "system", text: "Type /help to list commands. Try `/summon 1` to load an agent." },
];

function makeLine(line: Line): Line {
  return line;
}

export function Terminal() {
  const { isSignedIn, isLoaded } = useAuth();
  const { withAuth } = useAuthGate();
  const [lines, setLines] = useState<Line[]>(BOOT_LINES);
  const [input, setInput] = useState("");
  const [active, setActive] = useState<{
    passport: AgentPassport;
    accessKey: string;
  } | null>(null);
  const [history, setHistory] = useState<ChatMsg[]>([]);
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [lines, busy]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const append = (...next: Line[]) => setLines((prev) => [...prev, ...next]);

  const runSummon = async (rawId: string) => {
    const id = rawId.trim();
    if (!id) {
      append(makeLine({ kind: "error", text: "Usage: /summon <AGENT_ID>" }));
      return;
    }
    if (!isSignedIn) {
      withAuth("signin", () => void runSummon(id), "Sign in to summon agents in the live demo");
      return;
    }
    setBusy(true);
    append(makeLine({ kind: "info", text: `→ Fetching passport for agent_id=${id}…` }));
    try {
      const res = await fetch(`${apiBase}/terminal/summon/${encodeURIComponent(id)}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        append(makeLine({ kind: "error", text: `✗ ${data.error ?? `HTTP ${res.status}`}` }));
        return;
      }
      const data = (await res.json()) as {
        passport: AgentPassport;
        access_key: string;
        is_owner: boolean;
      };
      setActive({ passport: data.passport, accessKey: data.access_key });
      setHistory([]);
      append(
        makeLine({ kind: "passport", passport: data.passport, accessKey: data.access_key }),
        makeLine({
          kind: "system",
          text: `✓ Active passport: ${data.passport.agent.name} (v${data.passport.agent.version})`,
        }),
        makeLine({
          kind: "info",
          text: "Personality loaded. Type any message to chat — your text goes straight to the LLM with this agent's system prompt.",
        }),
      );
    } catch (err) {
      append(makeLine({ kind: "error", text: `✗ Network error: ${(err as Error).message}` }));
    } finally {
      setBusy(false);
    }
  };

  const runChat = async (text: string) => {
    if (!active) return;
    setBusy(true);
    const nextHistory: ChatMsg[] = [...history, { role: "user", text }];
    setHistory(nextHistory);
    try {
      const res = await fetch(`${apiBase}/terminal/chat`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: active.passport.agent.universal_id,
          messages: nextHistory.slice(-10),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        append(makeLine({ kind: "error", text: `✗ ${data.error ?? `HTTP ${res.status}`}` }));
        return;
      }
      const data = (await res.json()) as { reply: string };
      setHistory((prev) => [...prev, { role: "model", text: data.reply }]);
      append(makeLine({ kind: "agent", text: data.reply }));
    } catch (err) {
      append(makeLine({ kind: "error", text: `✗ Network error: ${(err as Error).message}` }));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async () => {
    const raw = input.trim();
    if (!raw || busy) return;
    setInput("");
    append(makeLine({ kind: "user", text: raw }));

    if (raw.startsWith("/")) {
      const [cmd, ...rest] = raw.slice(1).split(/\s+/);
      const arg = rest.join(" ");
      switch (cmd.toLowerCase()) {
        case "help":
          append(
            makeLine({ kind: "info", text: "Commands:" }),
            makeLine({ kind: "info", text: "  /summon <ID>   Load an agent passport (try IDs 1-8)" }),
            makeLine({ kind: "info", text: "  /passport      Re-print the active passport JSON" }),
            makeLine({ kind: "info", text: "  /clear         Clear the screen" }),
            makeLine({ kind: "info", text: "  /exit          Release the active passport" }),
            makeLine({ kind: "info", text: "  <free text>    Chat with the active agent" }),
          );
          return;
        case "summon":
          await runSummon(arg);
          return;
        case "passport":
          if (!active) {
            append(makeLine({ kind: "error", text: "No active passport. Run /summon <ID> first." }));
            return;
          }
          append(
            makeLine({
              kind: "passport",
              passport: active.passport,
              accessKey: active.accessKey,
            }),
          );
          return;
        case "clear":
          setLines(BOOT_LINES);
          return;
        case "exit":
          if (active) {
            append(
              makeLine({
                kind: "system",
                text: `✓ Released passport ${active.passport.agent.name}.`,
              }),
            );
          }
          setActive(null);
          setHistory([]);
          return;
        default:
          append(makeLine({ kind: "error", text: `Unknown command: /${cmd}. Try /help.` }));
          return;
      }
    }

    if (!active) {
      append(
        makeLine({
          kind: "error",
          text: "No active passport. Run /summon <ID> first (e.g. `/summon 1`).",
        }),
      );
      return;
    }
    await runChat(raw);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] mt-14 px-4 sm:px-6 py-8 max-w-screen-xl mx-auto">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <TerminalIcon className="w-6 h-6 text-emerald-400" />
            Live Demo Terminal
          </h1>
          <p className="text-sm text-white/50 mt-1">
            Summon any agent's MCP-compatible Passport and chat with its personality in real time.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          {active ? (
            <div
              className="px-3 py-1.5 rounded-md flex items-center gap-2 font-mono"
              style={{
                background: "rgba(52,211,153,0.08)",
                border: "1px solid rgba(52,211,153,0.25)",
                color: "#34d399",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {active.passport.agent.icon} {active.passport.agent.name}
            </div>
          ) : (
            <div
              className="px-3 py-1.5 rounded-md flex items-center gap-2 font-mono"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "rgba(230,237,243,0.5)",
              }}
            >
              <Power className="w-3 h-3" />
              No passport loaded
            </div>
          )}
        </div>
      </div>

      <div
        className="rounded-xl overflow-hidden flex flex-col"
        style={{
          background: "#02060a",
          border: "1px solid rgba(56,139,253,0.18)",
          boxShadow: "0 0 60px rgba(56,139,253,0.07), inset 0 0 80px rgba(0,0,0,0.6)",
          minHeight: "calc(100dvh - 240px)",
          height: "calc(100dvh - 240px)",
        }}
      >
        {/* CRT title bar */}
        <div
          className="flex items-center gap-2 px-4 py-2.5 shrink-0"
          style={{
            background: "rgba(56,139,253,0.04)",
            borderBottom: "1px solid rgba(56,139,253,0.12)",
          }}
        >
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
          </div>
          <span
            className="text-[11px] font-mono ml-3 tracking-wider"
            style={{ color: "rgba(110,118,129,0.7)" }}
          >
            synapstore@passport: ~ /summon
          </span>
        </div>

        {/* Output */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed"
          style={{ color: "#9bdcad" }}
        >
          {lines.map((line, i) => (
            <LineView key={i} line={line} />
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-emerald-400/80 mt-1">
              <Zap className="w-3 h-3 animate-pulse" />
              <span>thinking…</span>
            </div>
          )}
        </div>

        {/* Prompt input */}
        <div
          className="px-4 py-3 shrink-0 flex items-center gap-2 font-mono text-[13px]"
          style={{ borderTop: "1px solid rgba(56,139,253,0.12)" }}
        >
          <span className="text-emerald-400 select-none">
            {active ? `${active.passport.agent.icon} >` : "synapstore $"}
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={!isLoaded || busy}
            placeholder={
              active ? "Talk to the agent…" : "Try `/summon 1` or `/help`"
            }
            className="flex-1 bg-transparent outline-none"
            style={{ color: "#e6edf3", caretColor: "#34d399" }}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="mt-4 grid sm:grid-cols-3 gap-3 text-xs">
        {[
          { id: "1", label: "Refund Finder" },
          { id: "3", label: "Code Reviewer" },
          { id: "5", label: "Travel Scout" },
        ].map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setInput(`/summon ${s.id}`);
              inputRef.current?.focus();
            }}
            className="px-3 py-2 rounded-md text-left transition-all hover:bg-white/5"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "rgba(230,237,243,0.8)",
            }}
          >
            <span className="text-emerald-400 font-mono mr-2">/summon {s.id}</span>
            <span className="text-white/50">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function LineView({ line }: { line: Line }) {
  switch (line.kind) {
    case "system":
      return <div className="text-emerald-300/90">{line.text}</div>;
    case "info":
      return <div className="text-sky-300/80">{line.text}</div>;
    case "user":
      return (
        <div className="text-white/90">
          <span className="text-emerald-400 mr-2">$</span>
          {line.text}
        </div>
      );
    case "agent":
      return (
        <div className="text-white whitespace-pre-wrap my-2 pl-3 border-l-2 border-emerald-500/30">
          {line.text}
        </div>
      );
    case "error":
      return <div className="text-rose-400">{line.text}</div>;
    case "passport":
      return (
        <pre
          className="text-[11.5px] my-2 px-3 py-2 rounded overflow-x-auto"
          style={{
            background: "rgba(56,139,253,0.06)",
            border: "1px solid rgba(56,139,253,0.18)",
            color: "#9ecbff",
          }}
        >
          {JSON.stringify(
            {
              ...line.passport,
              endpoints: {
                ...line.passport.endpoints,
                example_curl: `curl -X POST ${line.passport.endpoints.summon} -H "x-access-key: ${line.accessKey}"`,
              },
              access_key: line.accessKey,
            },
            null,
            2,
          )}
        </pre>
      );
  }
}
