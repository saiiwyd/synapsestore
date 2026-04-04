import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import {
  Zap,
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
  ChevronRight,
} from "lucide-react";

type View = "marketplace" | "my-agents" | "builder" | "earnings";

interface HomeProps {
  onNavigate: (view: View) => void;
}

const STATS = [
  { value: "2,400+", label: "AI Agents", icon: Bot },
  { value: "98k", label: "Tasks Completed", icon: CheckCircle2 },
  { value: "4.9★", label: "Avg. Rating", icon: Star },
  { value: "$2.1M", label: "Saved for Users", icon: Coins },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Browse the Marketplace",
    description:
      "Explore hundreds of specialized AI agents built for every task — from legal document review to cold email outreach.",
    icon: Store,
    color: "#58a6ff",
    glow: "rgba(56, 139, 253, 0.3)",
  },
  {
    step: "02",
    title: "Describe Your Task",
    description:
      "Fill out a simple form telling the agent exactly what you need. No prompting skills required — just plain English.",
    icon: FileText,
    color: "#34d399",
    glow: "rgba(52, 211, 153, 0.3)",
  },
  {
    step: "03",
    title: "Agent Executes",
    description:
      "The AI agent autonomously performs multi-step workflows — browsing the web, reading docs, sending emails — all on your behalf.",
    icon: Cpu,
    color: "#a78bfa",
    glow: "rgba(167, 139, 250, 0.3)",
  },
  {
    step: "04",
    title: "Review & Earn",
    description:
      "Approve results in seconds. Built your own agent? Earn NIT-Coins every time someone hires it from the marketplace.",
    icon: Coins,
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.3)",
  },
];

const FEATURES = [
  {
    icon: GitBranch,
    title: "Visual Workflow Builder",
    description:
      "Drag-and-drop Trigger → AI Logic → Action nodes to compose custom agents without writing a line of code.",
    color: "#58a6ff",
    tag: "Builder",
  },
  {
    icon: Shield,
    title: "Verified Agent Store",
    description:
      "Every agent is sandboxed, rate-limited, and reviewed. You control what data the agent can access — always.",
    color: "#34d399",
    tag: "Security",
  },
  {
    icon: Mail,
    title: "Real Integrations",
    description:
      "Agents connect to Gmail, Slack, GitHub, Notion, and 50+ apps. Actions happen in your actual accounts.",
    color: "#a78bfa",
    tag: "Integrations",
  },
  {
    icon: Coins,
    title: "NIT-Coin Economy",
    description:
      "Pay per task with NIT-Coins. Build an agent once, earn passively every time someone hires it on the platform.",
    color: "#f59e0b",
    tag: "Economy",
  },
  {
    icon: Search,
    title: "Task Intelligence",
    description:
      "Agents remember context across tasks, learn your preferences, and get smarter with every interaction.",
    color: "#06b6d4",
    tag: "AI",
  },
  {
    icon: TrendingUp,
    title: "Creator Analytics",
    description:
      "Track your agent's performance — usage, earnings, user satisfaction scores, and improvement suggestions.",
    color: "#ec4899",
    tag: "Analytics",
  },
];

const AGENT_EXAMPLES = [
  { name: "Refund Finder", icon: "💰", color: "#34d399", uses: "12.4k uses" },
  { name: "Syllabus AI", icon: "📚", color: "#818cf8", uses: "8.2k uses" },
  { name: "Code Reviewer", icon: "🔍", color: "#58a6ff", uses: "22.1k uses" },
  { name: "Legal Eagle", icon: "⚖️", color: "#f59e0b", uses: "3.4k uses" },
  { name: "Travel Scout", icon: "✈️", color: "#06b6d4", uses: "9.7k uses" },
  { name: "DataWhiz", icon: "📊", color: "#a78bfa", uses: "15.6k uses" },
];

export function Home({ onNavigate }: HomeProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.6], [0, -60]);

  return (
    <div className="flex-1 overflow-y-auto relative">

      {/* ─── HERO ─── */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">

        {/* Aurora background orbs */}
        <div className="aurora-bg">
          <div
            className="aurora-orb animate-drift"
            style={{
              width: 700,
              height: 700,
              top: "-20%",
              left: "-15%",
              background: "radial-gradient(circle, rgba(56,139,253,0.18) 0%, transparent 70%)",
            }}
          />
          <div
            className="aurora-orb animate-drift-slow"
            style={{
              width: 600,
              height: 600,
              bottom: "-10%",
              right: "-10%",
              background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
            }}
          />
          <div
            className="aurora-orb animate-drift"
            style={{
              width: 400,
              height: 400,
              top: "30%",
              right: "20%",
              background: "radial-gradient(circle, rgba(52,211,153,0.1) 0%, transparent 70%)",
              animationDelay: "5s",
            }}
          />
        </div>

        {/* Grid overlay */}
        <div className="absolute inset-0 grid-bg opacity-60" />

        {/* Horizon glow line */}
        <div
          className="absolute left-0 right-0"
          style={{
            top: "50%",
            height: 1,
            background: "linear-gradient(90deg, transparent 0%, rgba(56,139,253,0.25) 30%, rgba(56,139,253,0.5) 50%, rgba(56,139,253,0.25) 70%, transparent 100%)",
            boxShadow: "0 0 40px 2px rgba(56,139,253,0.15)",
          }}
        />

        <motion.div
          style={{ opacity: heroOpacity, y: heroY }}
          className="relative z-10 text-center max-w-4xl mx-auto"
        >
          {/* Announcement badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full text-xs font-semibold shimmer"
            style={{
              background: "rgba(56, 139, 253, 0.08)",
              border: "1px solid rgba(56, 139, 253, 0.3)",
              color: "#79c0ff",
              backdropFilter: "blur(12px)",
              boxShadow: "0 0 20px rgba(56,139,253,0.12), inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Now in Beta — Join 98,000+ users
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </motion.div>

          {/* Hero headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight mb-6"
          >
            <span className="text-white">Hire an AI Agent</span>
            <br />
            <span className="gradient-text-hero">for Any Task</span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.23, 1, 0.32, 1] }}
            className="text-lg sm:text-xl text-white/50 leading-relaxed max-w-2xl mx-auto mb-10"
          >
            AgentHub is the marketplace where you hire specialized AI agents to{" "}
            <span className="text-white/75">handle your work end-to-end</span> — from refund claims to
            legal reviews to code audits. Pay per task. Get results in minutes.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate("marketplace")}
              className="btn-hero-primary flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold text-white"
            >
              <Store className="w-4 h-4" />
              Browse Agents
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate("builder")}
              className="btn-hero-secondary flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold text-white/80"
            >
              <Wrench className="w-4 h-4" />
              Build an Agent
            </motion.button>
          </motion.div>

          {/* Floating agent preview chips */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="flex flex-wrap items-center justify-center gap-2 mt-12"
          >
            {AGENT_EXAMPLES.map((a, i) => (
              <motion.div
                key={a.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + i * 0.07 }}
                whileHover={{ y: -3, scale: 1.05 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: `1px solid ${a.color}25`,
                  backdropFilter: "blur(12px)",
                  boxShadow: `0 0 12px ${a.color}12`,
                }}
              >
                <span className="text-sm">{a.icon}</span>
                <span className="text-xs font-medium text-white/70">{a.name}</span>
                <span className="text-[10px] text-white/30">{a.uses}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Bottom fade */}
        <div
          className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
          style={{ background: "linear-gradient(to top, hsl(215,28%,5%), transparent)" }}
        />
      </section>

      {/* ─── STATS ─── */}
      <section className="px-8 py-16 relative">
        <div
          className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {STATS.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="rounded-2xl p-6 text-center relative overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  backdropFilter: "blur(20px)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
                }}
              >
                <div
                  className="absolute inset-x-0 top-0 h-px"
                  style={{
                    background: "linear-gradient(90deg, transparent, rgba(56,139,253,0.4), transparent)",
                  }}
                />
                <Icon className="w-5 h-5 mx-auto mb-3 text-blue-400 opacity-80" />
                <p className="text-3xl font-black text-white mb-1">{stat.value}</p>
                <p className="text-xs text-white/40 font-medium uppercase tracking-wide">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="px-8 py-20 relative">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <div
              className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                background: "rgba(56,139,253,0.08)",
                border: "1px solid rgba(56,139,253,0.2)",
                color: "#79c0ff",
              }}
            >
              <Zap className="w-3 h-3" />
              How It Works
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4 leading-tight">
              From task to result in{" "}
              <span className="gradient-text-blue">minutes, not hours</span>
            </h2>
            <p className="text-white/45 text-base max-w-xl mx-auto">
              No complicated setup. No learning curve. Just describe what you need and let the agent handle the rest.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {HOW_IT_WORKS.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="feature-card rounded-2xl p-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="shrink-0">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{
                          background: `${step.color}14`,
                          border: `1px solid ${step.color}28`,
                          boxShadow: `0 0 20px ${step.glow}`,
                        }}
                      >
                        <Icon className="w-5 h-5" style={{ color: step.color }} />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="text-[11px] font-black tracking-widest font-mono"
                          style={{ color: step.color }}
                        >
                          {step.step}
                        </span>
                        <h3 className="text-sm font-bold text-white">{step.title}</h3>
                      </div>
                      <p className="text-sm text-white/45 leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── FEATURES GRID ─── */}
      <section className="px-8 py-20 relative">
        {/* Section glow */}
        <div
          className="absolute inset-x-0 top-0 h-px pointer-events-none"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(56,139,253,0.2), rgba(139,92,246,0.2), transparent)",
          }}
        />
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <div
              className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                background: "rgba(167,139,250,0.08)",
                border: "1px solid rgba(167,139,250,0.2)",
                color: "#c4b5fd",
              }}
            >
              <Cpu className="w-3 h-3" />
              Platform Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4 leading-tight">
              Built for{" "}
              <span
                style={{
                  background: "linear-gradient(135deg, #c4b5fd, #a78bfa)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                builders and hirers
              </span>
            </h2>
            <p className="text-white/45 text-base max-w-xl mx-auto">
              Whether you want to hire an agent to get work done, or build one and earn — AgentHub has the tools.
            </p>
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
                  transition={{ delay: i * 0.07, duration: 0.5 }}
                  className="feature-card rounded-2xl p-5"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
                    style={{
                      background: `${f.color}14`,
                      border: `1px solid ${f.color}28`,
                      boxShadow: `0 0 16px ${f.color}20`,
                    }}
                  >
                    <Icon className="w-4 h-4" style={{ color: f.color }} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-sm font-bold text-white">{f.title}</h3>
                    <span
                      className="text-[10px] font-medium px-1.5 py-0.5 rounded-md"
                      style={{
                        background: `${f.color}12`,
                        border: `1px solid ${f.color}20`,
                        color: f.color,
                      }}
                    >
                      {f.tag}
                    </span>
                  </div>
                  <p className="text-xs text-white/40 leading-relaxed">{f.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section className="px-8 py-20">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto rounded-3xl p-10 text-center relative overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(56,139,253,0.2)",
            backdropFilter: "blur(24px)",
            boxShadow:
              "0 0 0 1px rgba(56,139,253,0.08), 0 24px 80px rgba(0,0,0,0.5), 0 0 120px rgba(56,139,253,0.08)",
          }}
        >
          {/* Inner glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at 50% 0%, rgba(56,139,253,0.12) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute inset-x-0 top-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(56,139,253,0.6), rgba(139,92,246,0.4), transparent)",
              boxShadow: "0 0 20px rgba(56,139,253,0.3)",
            }}
          />

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="relative z-10"
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
              style={{
                background: "linear-gradient(135deg, #388bfd, #7c3aed)",
                boxShadow: "0 0 30px rgba(56,139,253,0.4), 0 0 60px rgba(124,58,237,0.2)",
              }}
            >
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl font-black text-white mb-3">
              Ready to delegate your work?
            </h2>
            <p className="text-white/45 text-sm mb-8 max-w-lg mx-auto leading-relaxed">
              Join thousands of professionals who use AgentHub to reclaim hours every week.
              Your first task costs just 10 NIT-Coins.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate("marketplace")}
                className="btn-hero-primary flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-white"
              >
                <Store className="w-4 h-4" />
                Explore Marketplace
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate("builder")}
                className="btn-hero-secondary flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-white/75"
              >
                <Wrench className="w-4 h-4" />
                Build &amp; Earn
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <div
        className="px-8 py-8 border-t text-center"
        style={{ borderColor: "rgba(255,255,255,0.05)" }}
      >
        <p className="text-xs text-white/20">
          AgentHub — The AI Agent Marketplace · Built for the future of work
        </p>
      </div>
    </div>
  );
}
