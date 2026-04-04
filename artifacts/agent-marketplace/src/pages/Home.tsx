import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Store,
  Wrench,
  ArrowRight,
  Star,
  Shield,
  Coins,
  Bot,
  GitBranch,
  Cpu,
  Mail,
  FileText,
  Search,
  TrendingUp,
  CheckCircle2,
  Zap,
  ChevronRight,
  Play,
  Circle,
  Minus,
  X,
} from "lucide-react";

type View = "marketplace" | "my-agents" | "builder" | "earnings";
interface HomeProps { onNavigate: (view: View) => void; }

const STATS = [
  { value: "2,400+", label: "AI Agents Available", icon: Bot },
  { value: "98k", label: "Tasks Completed", icon: CheckCircle2 },
  { value: "4.9★", label: "Avg Rating", icon: Star },
  { value: "$2.1M", label: "Saved for Users", icon: Coins },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Browse the Marketplace", desc: "Explore hundreds of specialized AI agents — from legal review to cold email outreach. Filter by category, rating, or task type.", icon: Store, color: "#58a6ff" },
  { step: "02", title: "Describe Your Task", desc: "Fill out a simple form in plain English. No prompting skills, no configuration. Just tell the agent what you need done.", icon: FileText, color: "#34d399" },
  { step: "03", title: "Agent Executes End-to-End", desc: "The AI autonomously performs multi-step workflows — browsing the web, reading docs, sending emails — entirely on your behalf.", icon: Cpu, color: "#a78bfa" },
  { step: "04", title: "Review Results & Earn", desc: "Approve results in seconds. If you built an agent, earn NIT-Coins every time someone hires it from the marketplace.", icon: Coins, color: "#f59e0b" },
];

const FEATURES = [
  { icon: GitBranch, title: "Visual Workflow Builder", desc: "Drag-and-drop Trigger → AI Logic → Action nodes. Build custom agents without writing any code.", color: "#58a6ff", tag: "Builder" },
  { icon: Shield, title: "Sandboxed & Verified", desc: "Every agent runs in an isolated sandbox. You control what data each agent can access — always.", color: "#34d399", tag: "Security" },
  { icon: Mail, title: "50+ Real Integrations", desc: "Agents work inside Gmail, Slack, GitHub, Notion and more. Real actions in your actual accounts.", color: "#a78bfa", tag: "Integrations" },
  { icon: Coins, title: "NIT-Coin Economy", desc: "Pay per task. Build an agent once and earn passively every time someone else hires it.", color: "#f59e0b", tag: "Economy" },
  { icon: Search, title: "Context-Aware AI", desc: "Agents remember across tasks, learn your preferences, and improve with every interaction.", color: "#06b6d4", tag: "AI" },
  { icon: TrendingUp, title: "Creator Analytics", desc: "Track agent usage, earnings, satisfaction scores, and get AI-powered improvement suggestions.", color: "#ec4899", tag: "Analytics" },
];

// Fake terminal/editor mockup lines
const CODE_LINES = [
  { indent: 0, tokens: [{ t: "// ", c: "#6e7681" }, { t: "Agent: Refund Finder", c: "#6e7681" }] },
  { indent: 0, tokens: [{ t: "const ", c: "#ff7b72" }, { t: "agent", c: "#79c0ff" }, { t: " = await ", c: "#e6edf3" }, { t: "AgentHub", c: "#ffa657" }, { t: ".hire({", c: "#e6edf3" }] },
  { indent: 2, tokens: [{ t: "name: ", c: "#e6edf3" }, { t: '"RefundFinder"', c: "#a5d6ff" }, { t: ",", c: "#e6edf3" }] },
  { indent: 2, tokens: [{ t: "task: ", c: "#e6edf3" }, { t: '"Scan my Amazon orders for refunds"', c: "#a5d6ff" }, { t: ",", c: "#e6edf3" }] },
  { indent: 2, tokens: [{ t: "deadline: ", c: "#e6edf3" }, { t: '"asap"', c: "#a5d6ff" }, { t: ",", c: "#e6edf3" }] },
  { indent: 0, tokens: [{ t: "});", c: "#e6edf3" }] },
  { indent: 0, tokens: [] },
  { indent: 0, tokens: [{ t: "// ", c: "#6e7681" }, { t: "Agent executes autonomously...", c: "#6e7681" }] },
  { indent: 0, tokens: [{ t: "agent", c: "#79c0ff" }, { t: ".on(", c: "#e6edf3" }, { t: '"complete"', c: "#a5d6ff" }, { t: ", result => {", c: "#e6edf3" }] },
  { indent: 2, tokens: [{ t: "console", c: "#79c0ff" }, { t: ".log(result.summary);", c: "#e6edf3" }] },
  { indent: 2, tokens: [{ t: "// ", c: "#6e7681" }, { t: '→ "Found $142 in refunds. Draft sent."', c: "#34d399" }] },
  { indent: 0, tokens: [{ t: "});", c: "#e6edf3" }] },
];

function CodeWindow() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 48, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.7, ease: [0.23, 1, 0.32, 1] }}
      className="relative mx-auto w-full max-w-2xl"
      style={{
        background: "rgba(13, 17, 23, 0.92)",
        border: "1px solid rgba(48, 54, 61, 0.9)",
        borderRadius: 14,
        boxShadow: "0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04), 0 0 120px rgba(56,139,253,0.08)",
        backdropFilter: "blur(20px)",
        overflow: "hidden",
      }}
    >
      {/* Top bar */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{
          background: "rgba(22,27,34,0.95)",
          borderBottom: "1px solid rgba(48,54,61,0.8)",
        }}
      >
        <div className="flex items-center gap-1.5">
          <Circle className="w-3 h-3 fill-red-500 text-red-500 opacity-80" />
          <Circle className="w-3 h-3 fill-yellow-500 text-yellow-500 opacity-80" />
          <Circle className="w-3 h-3 fill-green-500 text-green-500 opacity-80" />
        </div>
        <div
          className="flex-1 text-center text-[11px] font-medium mx-8 px-3 py-0.5 rounded"
          style={{
            background: "rgba(48,54,61,0.6)",
            color: "rgba(230,237,243,0.4)",
            border: "1px solid rgba(48,54,61,0.8)",
          }}
        >
          agenthub-quickstart.ts
        </div>
        <div className="flex gap-1.5 opacity-40">
          <Minus className="w-3 h-3 text-white" />
          <X className="w-3 h-3 text-white" />
        </div>
      </div>

      {/* Tabs */}
      <div
        className="flex items-center gap-0"
        style={{ borderBottom: "1px solid rgba(48,54,61,0.6)", background: "rgba(13,17,23,0.8)" }}
      >
        {["agenthub-quickstart.ts", "agent.config.json", "results.log"].map((tab, i) => (
          <div
            key={tab}
            className="px-4 py-2 text-[11px] font-medium flex items-center gap-1.5"
            style={{
              color: i === 0 ? "rgba(230,237,243,0.9)" : "rgba(110,118,129,0.8)",
              borderBottom: i === 0 ? "1px solid #58a6ff" : "1px solid transparent",
              marginBottom: -1,
              background: i === 0 ? "rgba(22,27,34,0.4)" : "transparent",
            }}
          >
            {i === 0 ? <span className="text-blue-400 text-[9px]">TS</span> :
             i === 1 ? <span className="text-yellow-400 text-[9px]">JSON</span> :
             <span className="text-green-400 text-[9px]">LOG</span>}
            {tab}
          </div>
        ))}
      </div>

      {/* Code body */}
      <div className="px-5 py-4 font-mono text-[12px] leading-[1.75] relative overflow-hidden" style={{ minHeight: 220 }}>
        {/* Scanline effect */}
        <div
          className="absolute left-0 right-0 h-8 opacity-[0.03] pointer-events-none animate-scanline"
          style={{ background: "linear-gradient(to bottom, transparent, rgba(56,139,253,0.5), transparent)" }}
        />

        {/* Line numbers + code */}
        {CODE_LINES.map((line, li) => (
          <motion.div
            key={li}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 + li * 0.07 }}
            className="flex"
          >
            <span className="select-none w-8 shrink-0 text-right mr-4" style={{ color: "rgba(110,118,129,0.5)" }}>
              {li + 1}
            </span>
            <span style={{ paddingLeft: line.indent * 12 }}>
              {line.tokens.map((tok, ti) => (
                <span key={ti} style={{ color: tok.c }}>{tok.t}</span>
              ))}
            </span>
          </motion.div>
        ))}

        {/* Blinking cursor */}
        <motion.div
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.7, repeat: Infinity, repeatType: "reverse" }}
          className="inline-block w-[2px] h-[14px] bg-blue-400 align-middle ml-0.5"
          style={{ marginTop: 2 }}
        />
      </div>

      {/* Status bar */}
      <div
        className="flex items-center justify-between px-4 py-1.5 text-[10px]"
        style={{
          background: "rgba(31,111,235,0.6)",
          color: "rgba(255,255,255,0.85)",
          borderTop: "1px solid rgba(56,139,253,0.2)",
        }}
      >
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><Zap className="w-2.5 h-2.5" /> AgentHub Dev</span>
          <span>TypeScript</span>
        </div>
        <div className="flex items-center gap-3">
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

export function Home({ onNavigate }: HomeProps) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { setSubmitted(true); setTimeout(() => setSubmitted(false), 3000); setEmail(""); }
  };

  return (
    <div className="flex-1 overflow-y-auto">

      {/* ══════════════════════════════════════════ HERO ══════════════════════════════════════════ */}
      <section className="relative gh-hero-bg min-h-screen flex flex-col items-center justify-center px-6 pb-16 overflow-hidden">

        {/* Aurora orbs — exactly like GitHub's purple center bloom */}
        <div className="aurora-bg">
          <div className="aurora-orb animate-drift" style={{ width: 900, height: 700, top: "-30%", left: "50%", transform: "translateX(-50%)", background: "radial-gradient(circle, rgba(88,70,164,0.45) 0%, transparent 65%)" }} />
          <div className="aurora-orb animate-drift-slow" style={{ width: 500, height: 500, bottom: "5%", right: "-5%", background: "radial-gradient(circle, rgba(56,139,253,0.2) 0%, transparent 65%)" }} />
          <div className="aurora-orb animate-drift" style={{ width: 400, height: 400, bottom: "10%", left: "-5%", background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 65%)", animationDelay: "8s" }} />
        </div>

        {/* Grid */}
        <div className="absolute inset-0 grid-bg opacity-40" />

        {/* Horizon glimmer */}
        <div className="absolute left-0 right-0 pointer-events-none" style={{ top: "68%", height: 1, background: "linear-gradient(90deg, transparent, rgba(56,139,253,0.15) 25%, rgba(139,92,246,0.2) 50%, rgba(56,139,253,0.15) 75%, transparent)", boxShadow: "0 0 30px 1px rgba(88,70,164,0.08)" }} />

        {/* Content */}
        <div className="relative z-10 text-center max-w-3xl mx-auto">

          {/* Pill badge */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full text-[12px] font-semibold shimmer"
            style={{ background: "rgba(56,139,253,0.08)", border: "1px solid rgba(56,139,253,0.28)", color: "#79c0ff", backdropFilter: "blur(12px)", boxShadow: "0 0 24px rgba(56,139,253,0.1), inset 0 1px 0 rgba(255,255,255,0.06)" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Now in Beta — Join 98,000+ users
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          </motion.div>

          {/* HERO HEADLINE — GitHub-style bold display font */}
          <motion.h1
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
            className="font-display font-extrabold leading-[1.05] tracking-tight mb-6"
            style={{ fontSize: "clamp(2.6rem, 6vw, 4.5rem)" }}
          >
            <span style={{ color: "#e6edf3" }}>The future of getting </span>
            <br className="hidden sm:block" />
            <span
              style={{
                background: "linear-gradient(180deg, #e6edf3 0%, #79c0ff 60%, #58a6ff 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              work done with AI
            </span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="text-base sm:text-lg leading-relaxed mb-10 max-w-xl mx-auto"
            style={{ color: "rgba(139,148,158,0.9)" }}
          >
            Hire specialized AI agents to handle any task end-to-end. Build your own agent and earn.
            Everything you need — on one platform.
          </motion.p>

          {/* GitHub-style email + CTA row */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-stretch gap-2 max-w-lg mx-auto mb-4"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-sm outline-none placeholder-white/25 text-white/90"
              style={{
                background: "rgba(13,17,23,0.8)",
                border: "1px solid rgba(48,54,61,0.9)",
                backdropFilter: "blur(12px)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
              }}
              onFocus={(e) => { e.target.style.borderColor = "rgba(56,139,253,0.6)"; e.target.style.boxShadow = "0 0 0 3px rgba(56,139,253,0.1), inset 0 1px 0 rgba(255,255,255,0.04)"; }}
              onBlur={(e) => { e.target.style.borderColor = "rgba(48,54,61,0.9)"; e.target.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.04)"; }}
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary-gh px-5 py-3 rounded-lg text-sm font-semibold text-white whitespace-nowrap"
            >
              <AnimatePresence mode="wait">
                {submitted
                  ? <motion.span key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" />You're in!</motion.span>
                  : <motion.span key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Sign up for AgentHub</motion.span>
                }
              </AnimatePresence>
            </motion.button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="flex items-center justify-center gap-3 mb-14"
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate("marketplace")}
              className="btn-secondary-gh flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
              style={{ color: "rgba(230,237,243,0.8)" }}
            >
              <Store className="w-3.5 h-3.5" />
              Browse Agents
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate("builder")}
              className="btn-secondary-gh flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
              style={{ color: "rgba(230,237,243,0.8)" }}
            >
              <Play className="w-3.5 h-3.5" />
              Try the Builder
            </motion.button>
          </motion.div>

          {/* Code window mockup */}
          <CodeWindow />
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none" style={{ background: "linear-gradient(to top, #0a0c12, transparent)" }} />
      </section>

      {/* ══════════════════════════════════════════ STATS ══════════════════════════════════════════ */}
      <section className="px-8 py-16" style={{ background: "#0a0c12", borderTop: "1px solid rgba(48,54,61,0.5)", borderBottom: "1px solid rgba(48,54,61,0.5)" }}>
        <div className="max-w-4xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-px" style={{ background: "rgba(48,54,61,0.5)" }}>
          {STATS.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-8 text-center"
                style={{ background: "#0a0c12" }}
              >
                <Icon className="w-5 h-5 mx-auto mb-3 opacity-50" style={{ color: "#58a6ff" }} />
                <p className="font-display text-3xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-xs font-medium" style={{ color: "#6e7681" }}>{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ══════════════════════════════════════════ HOW IT WORKS ══════════════════════════════════════════ */}
      <section className="px-8 py-24" style={{ background: "#0a0c12" }}>
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-xs font-bold uppercase tracking-[0.15em] mb-4" style={{ color: "#58a6ff" }}>How it works</p>
            <h2 className="font-display font-bold text-white mb-4" style={{ fontSize: "clamp(1.8rem,4vw,2.8rem)", lineHeight: 1.1 }}>
              From task to result in <span style={{ background: "linear-gradient(135deg,#79c0ff,#58a6ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>minutes</span>
            </h2>
            <p className="text-sm max-w-lg mx-auto" style={{ color: "#6e7681" }}>No complicated setup. No learning curve. Just describe what you need.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {HOW_IT_WORKS.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="feature-card rounded-2xl p-6 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${item.color}14`, border: `1px solid ${item.color}28`, boxShadow: `0 0 20px ${item.color}18` }}>
                      <Icon className="w-5 h-5" style={{ color: item.color }} />
                    </div>
                    <div>
                      <p className="text-[11px] font-black font-mono tracking-widest mb-1.5" style={{ color: item.color }}>{item.step}</p>
                      <h3 className="font-display font-bold text-white text-sm mb-2">{item.title}</h3>
                      <p className="text-xs leading-relaxed" style={{ color: "#6e7681" }}>{item.desc}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════ FEATURES ══════════════════════════════════════════ */}
      <section className="px-8 py-24" style={{ background: "#0d1117", borderTop: "1px solid rgba(48,54,61,0.4)" }}>
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-xs font-bold uppercase tracking-[0.15em] mb-4" style={{ color: "#a78bfa" }}>Platform</p>
            <h2 className="font-display font-bold text-white mb-4" style={{ fontSize: "clamp(1.8rem,4vw,2.8rem)", lineHeight: 1.1 }}>
              Built for <span style={{ background: "linear-gradient(135deg,#c4b5fd,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>builders and hirers</span>
            </h2>
            <p className="text-sm max-w-lg mx-auto" style={{ color: "#6e7681" }}>All the tools you need to hire AI agents — or build and monetize your own.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="feature-card rounded-2xl p-5"
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-4" style={{ background: `${f.color}12`, border: `1px solid ${f.color}24`, boxShadow: `0 0 16px ${f.color}18` }}>
                    <Icon className="w-4 h-4" style={{ color: f.color }} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-display font-bold text-white text-sm">{f.title}</h3>
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ background: `${f.color}10`, border: `1px solid ${f.color}20`, color: f.color }}>{f.tag}</span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "#6e7681" }}>{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════ FINAL CTA ══════════════════════════════════════════ */}
      <section className="px-8 py-24" style={{ background: "#0a0c12", borderTop: "1px solid rgba(48,54,61,0.4)" }}>
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center rounded-3xl p-12 relative overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.025)",
            border: "1px solid rgba(48,54,61,0.8)",
            backdropFilter: "blur(24px)",
            boxShadow: "0 0 0 1px rgba(56,139,253,0.06), 0 24px 80px rgba(0,0,0,0.5), 0 0 120px rgba(88,70,164,0.1)",
          }}
        >
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(88,70,164,0.2) 0%, transparent 70%)" }} />
          <div className="absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.5), rgba(56,139,253,0.5), transparent)", boxShadow: "0 0 20px rgba(88,70,164,0.3)" }} />

          <div className="relative z-10">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: "linear-gradient(135deg, #388bfd, #7c3aed)", boxShadow: "0 0 32px rgba(56,139,253,0.4), 0 0 60px rgba(124,58,237,0.2)" }}
            >
              <Zap className="w-7 h-7 text-white" />
            </motion.div>
            <h2 className="font-display font-bold text-white mb-3" style={{ fontSize: "clamp(1.5rem,3.5vw,2.2rem)", lineHeight: 1.1 }}>Ready to hire your first agent?</h2>
            <p className="text-sm mb-8 max-w-sm mx-auto" style={{ color: "#6e7681", lineHeight: 1.7 }}>Join thousands of professionals reclaiming hours every week. Your first task is just 10 NIT-Coins.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate("marketplace")}
                className="btn-primary-gh flex items-center gap-2 px-7 py-3 rounded-lg text-sm font-semibold text-white"
              >
                <Store className="w-4 h-4" /> Explore Marketplace <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate("builder")}
                className="btn-secondary-gh flex items-center gap-2 px-7 py-3 rounded-lg text-sm font-semibold"
                style={{ color: "rgba(230,237,243,0.8)" }}
              >
                <Wrench className="w-4 h-4" /> Build &amp; Earn
              </motion.button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <div className="px-8 py-8 text-center" style={{ borderTop: "1px solid rgba(48,54,61,0.5)", background: "#0a0c12" }}>
        <p className="text-xs" style={{ color: "#484f58" }}>© 2026 AgentHub, Inc. · The AI Agent Marketplace · Built for the future of work</p>
      </div>
    </div>
  );
}
