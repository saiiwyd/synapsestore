import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  Store, Wrench, ArrowRight, Star, Shield, Coins, Bot, GitBranch,
  Cpu, Mail, FileText, Search, TrendingUp, CheckCircle2, Zap,
  ChevronDown, Play, Circle, Minus, X, ChevronRight,
} from "lucide-react";
import { useCountUp } from "@/hooks/useCountUp";

type View = "marketplace" | "my-agents" | "builder" | "earnings";
interface HomeProps { onNavigate: (view: View) => void; }

/* ────────────────────── NAV ────────────────────── */
const NAV_LINKS = [
  { label: "Platform",    sub: true },
  { label: "Marketplace", sub: false },
  { label: "Build",       sub: true },
  { label: "Earn",        sub: false },
  { label: "Enterprise",  sub: true },
  { label: "Pricing",     sub: false },
];

function TopNav({ onNavigate }: { onNavigate: (v: View) => void }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = document.getElementById("landing-scroll");
    if (!el) return;
    const handler = () => setScrolled(el.scrollTop > 18);
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? "rgba(13, 17, 23, 0.82)"
          : "rgba(13, 17, 23, 0.0)",
        backdropFilter: scrolled ? "blur(24px) saturate(160%)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(24px) saturate(160%)" : "none",
        borderBottom: scrolled
          ? "1px solid rgba(56,139,253,0.12)"
          : "1px solid transparent",
        boxShadow: scrolled
          ? "0 1px 0 rgba(56,139,253,0.06), 0 8px 32px rgba(0,0,0,0.3)"
          : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5 shrink-0 cursor-pointer select-none">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #388bfd 0%, #7c3aed 100%)",
              boxShadow: "0 0 16px rgba(56,139,253,0.5), 0 0 32px rgba(56,139,253,0.15)",
            }}
          >
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-sm font-black text-white tracking-tight">AgentHub</span>
        </div>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-0.5 flex-1">
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md text-[13px] font-medium transition-all duration-150"
              style={{ color: "rgba(230,237,243,0.7)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color = "#e6edf3";
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color = "rgba(230,237,243,0.7)";
                (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
              onClick={() => {
                if (link.label === "Marketplace") onNavigate("marketplace");
                if (link.label === "Build") onNavigate("builder");
                if (link.label === "Earn") onNavigate("earnings");
              }}
            >
              {link.label}
              {link.sub && <ChevronDown className="w-3 h-3 opacity-50" />}
            </button>
          ))}
        </nav>

        {/* Right: Search + auth */}
        <div className="flex items-center gap-2 ml-auto shrink-0">
          {/* Search */}
          <div
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-md text-[13px] cursor-text"
            style={{
              background: "rgba(255,255,255,0.045)",
              border: "1px solid rgba(48,54,61,0.8)",
              color: "rgba(110,118,129,0.8)",
              minWidth: 200,
            }}
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="flex-1">Search or jump to...</span>
            <kbd
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{ background: "rgba(48,54,61,0.7)", color: "rgba(110,118,129,0.7)", border: "1px solid rgba(48,54,61,0.9)" }}
            >
              /
            </kbd>
          </div>

          <button
            className="px-3.5 py-1.5 rounded-md text-[13px] font-medium transition-all duration-150"
            style={{ color: "rgba(230,237,243,0.8)" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#e6edf3"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(230,237,243,0.8)"; }}
          >
            Sign in
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate("marketplace")}
            className="px-3.5 py-1.5 rounded-md text-[13px] font-semibold text-white transition-all duration-150"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(240,246,252,0.12)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.13)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)";
            }}
          >
            Sign up
          </motion.button>
        </div>
      </div>
    </header>
  );
}

/* ────────────────────── CODE WINDOW ────────────────────── */
const CODE_LINES = [
  { n: 1,  tokens: [{ t: "// ", c: "#6e7681" }, { t: "Agent: Refund Finder", c: "#6e7681" }] },
  { n: 2,  tokens: [{ t: "const ", c: "#ff7b72" }, { t: "agent", c: "#79c0ff" }, { t: " = await ", c: "#e6edf3" }, { t: "AgentHub", c: "#ffa657" }, { t: ".hire({", c: "#e6edf3" }] },
  { n: 3,  tokens: [{ t: "    name: ", c: "#e6edf3" }, { t: '"RefundFinder"', c: "#a5d6ff" }, { t: ",", c: "#e6edf3" }] },
  { n: 4,  tokens: [{ t: "    task: ", c: "#e6edf3" }, { t: '"Scan my Amazon orders for refunds"', c: "#a5d6ff" }, { t: ",", c: "#e6edf3" }] },
  { n: 5,  tokens: [{ t: "    deadline: ", c: "#e6edf3" }, { t: '"asap"', c: "#a5d6ff" }, { t: ",", c: "#e6edf3" }] },
  { n: 6,  tokens: [{ t: "});", c: "#e6edf3" }] },
  { n: 7,  tokens: [] },
  { n: 8,  tokens: [{ t: "// ", c: "#6e7681" }, { t: "Agent executes autonomously...", c: "#6e7681" }] },
  { n: 9,  tokens: [{ t: "agent", c: "#79c0ff" }, { t: ".on(", c: "#e6edf3" }, { t: '"complete"', c: "#a5d6ff" }, { t: ", result => {", c: "#e6edf3" }] },
  { n: 10, tokens: [{ t: "    console", c: "#79c0ff" }, { t: ".log(result.summary);", c: "#e6edf3" }] },
  { n: 11, tokens: [{ t: '    // ', c: "#6e7681" }, { t: '→ "Found $142 in refunds. Draft sent."', c: "#34d399" }] },
  { n: 12, tokens: [{ t: "});", c: "#e6edf3" }] },
];

function CodeWindow() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 56, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1, delay: 0.75, ease: [0.23, 1, 0.32, 1] }}
      className="relative mx-auto w-full max-w-[680px] animate-float"
      style={{
        background: "rgba(13, 17, 23, 0.95)",
        border: "1px solid rgba(48, 54, 61, 0.9)",
        borderRadius: 14,
        boxShadow:
          "0 40px 100px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.04), 0 0 140px rgba(56,139,253,0.1), 0 0 60px rgba(88,70,164,0.12)",
      }}
    >
      {/* Top bar */}
      <div className="flex items-center gap-2 px-5 py-3.5" style={{ background: "rgba(22,27,34,0.98)", borderBottom: "1px solid rgba(48,54,61,0.8)", borderRadius: "14px 14px 0 0" }}>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ background: "#ff5f57", boxShadow: "0 0 6px rgba(255,95,87,0.6)" }} />
          <div className="w-3 h-3 rounded-full" style={{ background: "#ffbd2e", boxShadow: "0 0 6px rgba(255,189,46,0.5)" }} />
          <div className="w-3 h-3 rounded-full" style={{ background: "#28c840", boxShadow: "0 0 6px rgba(40,200,64,0.5)" }} />
        </div>
        <div className="flex-1 flex justify-center">
          <div className="px-4 py-1 rounded-md text-[12px] font-medium mx-8" style={{ background: "rgba(48,54,61,0.65)", color: "rgba(230,237,243,0.45)", border: "1px solid rgba(48,54,61,0.9)", minWidth: 220, textAlign: "center" }}>
            agenthub-quickstart.ts
          </div>
        </div>
        <div className="flex gap-2 opacity-35">
          <Minus className="w-3.5 h-3.5 text-white" />
          <X className="w-3.5 h-3.5 text-white" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center" style={{ borderBottom: "1px solid rgba(48,54,61,0.6)", background: "rgba(13,17,23,0.8)" }}>
        {[
          { label: "agenthub-quickstart.ts", type: "TS", active: true, tc: "#79c0ff" },
          { label: "agent.config.json",      type: "JSON", active: false, tc: "#e3b341" },
          { label: "results.log",            type: "LOG", active: false, tc: "#34d399" },
        ].map((tab) => (
          <div
            key={tab.label}
            className="flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-medium"
            style={{
              color: tab.active ? "rgba(230,237,243,0.92)" : "rgba(110,118,129,0.75)",
              borderBottom: tab.active ? "2px solid #388bfd" : "2px solid transparent",
              background: tab.active ? "rgba(22,27,34,0.5)" : "transparent",
              cursor: "pointer",
            }}
          >
            <span className="text-[10px] font-black" style={{ color: tab.tc }}>{tab.type}</span>
            {tab.label}
          </div>
        ))}
      </div>

      {/* Code */}
      <div className="px-6 py-4 font-mono text-[13px] leading-[1.9] relative overflow-hidden" style={{ minHeight: 270 }}>
        {/* scanline */}
        <div className="absolute left-0 right-0 h-10 pointer-events-none animate-scanline opacity-[0.025]" style={{ background: "linear-gradient(transparent, rgba(56,139,253,0.7), transparent)" }} />
        {CODE_LINES.map((line, li) => (
          <motion.div
            key={line.n}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 + li * 0.07, duration: 0.25 }}
            className="flex"
          >
            <span className="select-none w-7 shrink-0 text-right mr-5 font-mono" style={{ color: "rgba(110,118,129,0.4)", fontSize: 12 }}>{line.n}</span>
            <span>
              {line.tokens.map((tok, ti) => (
                <span key={ti} style={{ color: tok.c }}>{tok.t}</span>
              ))}
            </span>
          </motion.div>
        ))}
        {/* blinking cursor */}
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
          className="inline-block align-middle ml-1"
          style={{ width: 2, height: 16, background: "#79c0ff", borderRadius: 1 }}
        />
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-5 py-1.5 text-[11px] font-medium" style={{ background: "rgba(31,111,235,0.65)", borderTop: "1px solid rgba(56,139,253,0.25)", borderRadius: "0 0 14px 14px", color: "rgba(255,255,255,0.88)" }}>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><Zap className="w-3 h-3" /> AgentHub Dev</span>
          <span>TypeScript</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Agent Ready
          </span>
          <span>UTF-8</span>
        </div>
      </div>
    </motion.div>
  );
}

/* ────────────────────── ANIMATED STAT ────────────────────── */
interface StatConfig { label: string; end: number; decimals: number; prefix: string; suffix: string; icon: React.ElementType; }

function StatCard({ stat, enabled }: { stat: StatConfig; enabled: boolean }) {
  const Icon = stat.icon;
  const count = useCountUp(stat.end, 2200, stat.decimals, enabled);

  const display = `${stat.prefix}${
    stat.decimals === 0 ? count.toLocaleString() : count.toFixed(stat.decimals)
  }${stat.suffix}`;

  return (
    <div
      className="flex flex-col items-center py-10 px-6 relative"
      style={{ background: "#0d1117" }}
    >
      <Icon className="w-6 h-6 mb-5" style={{ color: "#388bfd", filter: "drop-shadow(0 0 8px rgba(56,139,253,0.6))" }} />
      <p
        className="font-display font-black mb-2 tabular-nums"
        style={{ fontSize: "clamp(1.9rem, 4vw, 2.7rem)", color: "#e6edf3", letterSpacing: "-0.02em", lineHeight: 1 }}
      >
        {display}
      </p>
      <p className="text-[13px] font-medium" style={{ color: "#6e7681" }}>{stat.label}</p>
    </div>
  );
}

const STATS: StatConfig[] = [
  { label: "AI Agents Available", end: 2400, decimals: 0, prefix: "",   suffix: "+",  icon: Bot          },
  { label: "Tasks Completed",     end: 98,   decimals: 0, prefix: "",   suffix: "k",  icon: CheckCircle2 },
  { label: "Avg Rating",          end: 4.9,  decimals: 1, prefix: "",   suffix: "★",  icon: Star         },
  { label: "Saved for Users",     end: 2.1,  decimals: 1, prefix: "$",  suffix: "M",  icon: Coins        },
];

function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section
      ref={ref}
      style={{
        background: "#0d1117",
        borderTop: "1px solid rgba(48,54,61,0.6)",
        borderBottom: "1px solid rgba(48,54,61,0.6)",
      }}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0" style={{ borderColor: "rgba(48,54,61,0.5)" }}>
        {STATS.map((stat) => (
          <StatCard key={stat.label} stat={stat} enabled={inView} />
        ))}
      </div>
    </section>
  );
}

/* ────────────────────── HOW IT WORKS ────────────────────── */
const HOW_IT_WORKS = [
  { step: "01", title: "Browse the Marketplace", desc: "Explore hundreds of specialized AI agents — from legal review to cold email outreach. Filter by category, rating, or task type.", icon: Store, color: "#388bfd" },
  { step: "02", title: "Describe Your Task", desc: "Fill out a simple form in plain English. No prompting skills, no configuration. Just tell the agent what you need done.", icon: FileText, color: "#34d399" },
  { step: "03", title: "Agent Executes End-to-End", desc: "The AI autonomously performs multi-step workflows — browsing the web, reading docs, sending emails — entirely on your behalf.", icon: Cpu, color: "#a78bfa" },
  { step: "04", title: "Review Results & Earn", desc: "Approve results in seconds. If you built an agent, earn NIT-Coins every time someone hires it from the marketplace.", icon: Coins, color: "#f59e0b" },
];

/* ────────────────────── FEATURES ────────────────────── */
const FEATURES = [
  { icon: GitBranch, title: "Visual Workflow Builder",  desc: "Drag-and-drop Trigger → Logic → Action nodes. Build custom agents without writing any code.", color: "#388bfd", tag: "Builder"     },
  { icon: Shield,    title: "Sandboxed & Verified",     desc: "Every agent runs in an isolated sandbox. You control what data each agent can access — always.", color: "#34d399", tag: "Security"    },
  { icon: Mail,      title: "50+ Real Integrations",    desc: "Agents work inside Gmail, Slack, GitHub, Notion and more. Real actions in your actual accounts.", color: "#a78bfa", tag: "Integrations"},
  { icon: Coins,     title: "NIT-Coin Economy",         desc: "Pay per task. Build an agent once and earn passively every time someone else hires it.", color: "#f59e0b", tag: "Economy"    },
  { icon: Search,    title: "Context-Aware AI",         desc: "Agents remember across tasks, learn your preferences, and improve with every interaction.", color: "#06b6d4", tag: "AI"          },
  { icon: TrendingUp,title: "Creator Analytics",       desc: "Track usage, earnings, satisfaction scores, and get AI-powered improvement suggestions.", color: "#ec4899", tag: "Analytics"  },
];

/* ────────────────────── MAIN ────────────────────── */
export function Home({ onNavigate }: HomeProps) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { setSubmitted(true); setTimeout(() => setSubmitted(false), 3000); setEmail(""); }
  };

  return (
    <div id="landing-scroll" className="flex-1 overflow-y-auto overflow-x-hidden" style={{ background: "#0a0c12" }}>
      <TopNav onNavigate={onNavigate} />

      {/* ═══════════════ HERO ═══════════════ */}
      <section
        className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20 pb-24 overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 130% 65% at 50% -8%, rgba(88,70,164,0.58) 0%, transparent 60%)," +
            "radial-gradient(ellipse 80% 50% at 80% 12%, rgba(56,139,253,0.22) 0%, transparent 50%)," +
            "radial-gradient(ellipse 60% 40% at 20% 25%, rgba(124,58,237,0.16) 0%, transparent 50%)," +
            "#0a0c12",
        }}
      >
        {/* Grid overlay */}
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />

        {/* Aurora orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="aurora-orb animate-drift" style={{ width: 1000, height: 800, top: "-35%", left: "50%", transform: "translateX(-50%)", background: "radial-gradient(circle, rgba(88,70,164,0.42) 0%, transparent 65%)" }} />
          <div className="aurora-orb animate-drift-slow" style={{ width: 600, height: 600, bottom: "0%", right: "-8%", background: "radial-gradient(circle, rgba(56,139,253,0.2) 0%, transparent 65%)" }} />
          <div className="aurora-orb animate-drift" style={{ width: 500, height: 500, bottom: "5%", left: "-8%", background: "radial-gradient(circle, rgba(124,58,237,0.14) 0%, transparent 65%)", animationDelay: "10s" }} />
        </div>

        {/* Horizon line */}
        <div className="absolute left-0 right-0 pointer-events-none" style={{ top: "72%", height: 1, background: "linear-gradient(90deg, transparent, rgba(56,139,253,0.15) 30%, rgba(139,92,246,0.22) 50%, rgba(56,139,253,0.15) 70%, transparent)" }} />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 mb-10 px-4 py-2 rounded-full text-[12px] font-semibold"
            style={{
              background: "rgba(56,139,253,0.08)",
              border: "1px solid rgba(56,139,253,0.28)",
              color: "#79c0ff",
              backdropFilter: "blur(12px)",
              boxShadow: "0 0 28px rgba(56,139,253,0.12), inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Now in Beta — Join 98,000+ users
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
            className="font-display font-extrabold tracking-tight mb-8"
            style={{ fontSize: "clamp(2.8rem, 6.5vw, 5rem)", lineHeight: 1.04, letterSpacing: "-0.025em" }}
          >
            <span style={{ color: "#e6edf3" }}>The future of getting</span>
            <br />
            <span
              style={{
                background: "linear-gradient(180deg, #e6edf3 0%, #b3d4f5 45%, #58a6ff 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              work done with AI
            </span>
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="text-[17px] leading-relaxed mb-12 max-w-2xl mx-auto"
            style={{ color: "rgba(139,148,158,0.9)" }}
          >
            Hire specialized AI agents to handle any task end-to-end — from refund claims to legal review to code audits. Build your own agent and earn. Everything on one platform.
          </motion.p>

          {/* Email + CTA — exactly like GitHub */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-stretch gap-2 max-w-xl mx-auto mb-5"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3.5 rounded-lg text-[14px] outline-none text-white/90"
              style={{
                background: "rgba(13,17,23,0.85)",
                border: "1px solid rgba(48,54,61,0.95)",
                backdropFilter: "blur(12px)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "rgba(56,139,253,0.65)";
                e.target.style.boxShadow = "0 0 0 3px rgba(56,139,253,0.12), inset 0 1px 0 rgba(255,255,255,0.04)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(48,54,61,0.95)";
                e.target.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.04)";
              }}
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary-gh px-6 py-3.5 rounded-lg text-[14px] font-semibold text-white whitespace-nowrap"
            >
              <AnimatePresence mode="wait">
                {submitted
                  ? <motion.span key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" />You're in!</motion.span>
                  : <motion.span key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Sign up for AgentHub</motion.span>}
              </AnimatePresence>
            </motion.button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="flex items-center justify-center gap-3 mb-20"
          >
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate("marketplace")}
              className="btn-secondary-gh flex items-center gap-2 px-6 py-3 rounded-lg text-[14px] font-semibold"
              style={{ color: "rgba(230,237,243,0.85)" }}
            >
              <Store className="w-4 h-4" /> Browse Agents
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate("builder")}
              className="btn-secondary-gh flex items-center gap-2 px-6 py-3 rounded-lg text-[14px] font-semibold"
              style={{ color: "rgba(230,237,243,0.85)" }}
            >
              <Play className="w-4 h-4" /> Try the Builder
            </motion.button>
          </motion.div>

          <CodeWindow />
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none" style={{ background: "linear-gradient(to top, #0a0c12, transparent)" }} />
      </section>

      {/* ═══════════════ ANIMATED STATS ═══════════════ */}
      <StatsSection />

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section className="px-8 py-28" style={{ background: "#0a0c12" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] mb-4" style={{ color: "#388bfd" }}>How it works</p>
            <h2 className="font-display font-bold text-white mb-5" style={{ fontSize: "clamp(2rem, 4.5vw, 3.2rem)", lineHeight: 1.08, letterSpacing: "-0.02em" }}>
              From task to result in{" "}
              <span style={{ background: "linear-gradient(135deg, #79c0ff, #58a6ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                minutes
              </span>
            </h2>
            <p className="text-[15px] max-w-lg mx-auto" style={{ color: "#6e7681" }}>No complicated setup. No learning curve. Describe what you need, and the agent handles the rest.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {HOW_IT_WORKS.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative rounded-2xl p-7 overflow-hidden cursor-default"
                  style={{
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid rgba(48,54,61,0.7)",
                    backdropFilter: "blur(20px)",
                    transition: "border-color 0.3s, box-shadow 0.3s, transform 0.3s",
                  }}
                  whileHover={{
                    y: -6,
                    transition: { duration: 0.22 },
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = `${item.color}40`;
                    el.style.boxShadow = `0 0 0 1px ${item.color}18, 0 20px 60px rgba(0,0,0,0.5), 0 0 80px ${item.color}12`;
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = "rgba(48,54,61,0.7)";
                    el.style.boxShadow = "none";
                  }}
                >
                  {/* top shimmer */}
                  <div className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: `linear-gradient(90deg, transparent, ${item.color}60, transparent)` }} />
                  {/* radial bg glow */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ background: `radial-gradient(ellipse 70% 50% at 50% 0%, ${item.color}10 0%, transparent 65%)` }} />

                  <div className="flex items-start gap-5 relative z-10">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${item.color}12`, border: `1px solid ${item.color}28`, boxShadow: `0 0 24px ${item.color}20, inset 0 1px 0 ${item.color}15` }}>
                      <Icon className="w-6 h-6" style={{ color: item.color, filter: `drop-shadow(0 0 6px ${item.color}80)` }} />
                    </div>
                    <div>
                      <p className="text-[11px] font-black font-mono tracking-[0.2em] mb-2" style={{ color: item.color }}>{item.step}</p>
                      <h3 className="font-display font-bold text-white text-[15px] mb-2.5 leading-tight">{item.title}</h3>
                      <p className="text-[13px] leading-relaxed" style={{ color: "#6e7681" }}>{item.desc}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURES ═══════════════ */}
      <section className="px-8 py-28" style={{ background: "#0d1117", borderTop: "1px solid rgba(48,54,61,0.5)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] mb-4" style={{ color: "#a78bfa" }}>Platform</p>
            <h2 className="font-display font-bold text-white mb-5" style={{ fontSize: "clamp(2rem, 4.5vw, 3.2rem)", lineHeight: 1.08, letterSpacing: "-0.02em" }}>
              Built for{" "}
              <span style={{ background: "linear-gradient(135deg, #c4b5fd, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                builders and hirers
              </span>
            </h2>
            <p className="text-[15px] max-w-lg mx-auto" style={{ color: "#6e7681" }}>All the tools you need to hire AI agents — or build and monetize your own.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="group relative rounded-2xl p-6 overflow-hidden"
                  style={{
                    background: "rgba(255,255,255,0.022)",
                    border: "1px solid rgba(48,54,61,0.7)",
                    backdropFilter: "blur(20px)",
                    transition: "border-color 0.3s, box-shadow 0.3s, transform 0.3s",
                    cursor: "default",
                  }}
                  whileHover={{ y: -5, transition: { duration: 0.22 } }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = `${f.color}40`;
                    el.style.boxShadow = `0 0 0 1px ${f.color}18, 0 16px 48px rgba(0,0,0,0.5), 0 0 70px ${f.color}10`;
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = "rgba(48,54,61,0.7)";
                    el.style.boxShadow = "none";
                  }}
                >
                  <div className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: `linear-gradient(90deg, transparent, ${f.color}55, transparent)` }} />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ background: `radial-gradient(ellipse 80% 60% at 50% -20%, ${f.color}0d 0%, transparent 70%)` }} />

                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5" style={{ background: `${f.color}12`, border: `1px solid ${f.color}28`, boxShadow: `0 0 20px ${f.color}20` }}>
                      <Icon className="w-5 h-5" style={{ color: f.color, filter: `drop-shadow(0 0 5px ${f.color}80)` }} />
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="font-display font-bold text-white text-[14px]">{f.title}</h3>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: `${f.color}10`, border: `1px solid ${f.color}22`, color: f.color }}>{f.tag}</span>
                    </div>
                    <p className="text-[13px] leading-relaxed" style={{ color: "#6e7681" }}>{f.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ FINAL CTA ═══════════════ */}
      <section className="px-8 py-28" style={{ background: "#0a0c12", borderTop: "1px solid rgba(48,54,61,0.5)" }}>
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center rounded-3xl p-16 relative overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.022)",
            border: "1px solid rgba(48,54,61,0.8)",
            backdropFilter: "blur(28px)",
            boxShadow: "0 0 0 1px rgba(56,139,253,0.05), 0 32px 100px rgba(0,0,0,0.55), 0 0 140px rgba(88,70,164,0.12)",
          }}
        >
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 90% 60% at 50% 0%, rgba(88,70,164,0.25) 0%, transparent 65%)" }} />
          <div className="absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.6), rgba(56,139,253,0.6), transparent)", boxShadow: "0 0 24px rgba(88,70,164,0.4)" }} />

          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-8"
              style={{ background: "linear-gradient(135deg, #388bfd, #7c3aed)", boxShadow: "0 0 40px rgba(56,139,253,0.5), 0 0 80px rgba(124,58,237,0.25)" }}
            >
              <Zap className="w-8 h-8 text-white" />
            </motion.div>
            <h2 className="font-display font-bold text-white mb-4" style={{ fontSize: "clamp(1.7rem, 4vw, 2.6rem)", lineHeight: 1.08, letterSpacing: "-0.02em" }}>Ready to hire your first agent?</h2>
            <p className="text-[15px] mb-10 max-w-md mx-auto" style={{ color: "#6e7681", lineHeight: 1.75 }}>Join thousands of professionals reclaiming hours every week. Your first task is just 10 NIT-Coins.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate("marketplace")}
                className="btn-primary-gh flex items-center gap-2.5 px-8 py-3.5 rounded-lg text-[14px] font-semibold text-white"
              >
                <Store className="w-4 h-4" /> Explore Marketplace <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate("builder")}
                className="btn-secondary-gh flex items-center gap-2.5 px-8 py-3.5 rounded-lg text-[14px] font-semibold"
                style={{ color: "rgba(230,237,243,0.85)" }}
              >
                <Wrench className="w-4 h-4" /> Build &amp; Earn
              </motion.button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <div className="px-8 py-10 text-center" style={{ borderTop: "1px solid rgba(48,54,61,0.5)", background: "#0a0c12" }}>
        <p className="text-[12px]" style={{ color: "#484f58" }}>© 2026 AgentHub, Inc. · The AI Agent Marketplace · Built for the future of work</p>
      </div>
    </div>
  );
}
