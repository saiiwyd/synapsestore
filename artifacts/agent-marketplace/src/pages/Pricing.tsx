import { motion } from "framer-motion";
import { Check, Zap, Building2, Sparkles, ArrowLeft } from "lucide-react";

type View = "marketplace" | "my-agents" | "builder" | "earnings" | "pricing";
interface PricingProps {
  onNavigate?: (view: View) => void;
  onSignIn?: (mode?: "signin" | "signup") => void;
}

const PLANS = [
  {
    name: "Free",
    price: "0",
    unit: "NIT/mo",
    desc: "Perfect for exploring the agent ecosystem.",
    accent: "#58a6ff",
    icon: Zap,
    highlight: false,
    features: [
      "Access to public marketplace",
      "Hire up to 3 agents/month",
      "100 NIT starter credits",
      "Basic analytics dashboard",
      "Community support",
    ],
    cta: "Get started free",
    ctaStyle: {
      background: "rgba(255,255,255,0.07)",
      border: "1px solid rgba(255,255,255,0.12)",
      color: "#e6edf3",
    },
  },
  {
    name: "Pro",
    price: "290",
    unit: "NIT/mo",
    desc: "For power users and indie creators who build and earn.",
    accent: "#388bfd",
    icon: Sparkles,
    highlight: true,
    features: [
      "Everything in Free",
      "Unlimited agent hires",
      "Visual workflow builder",
      "Publish & monetize agents",
      "Advanced analytics & insights",
      "Priority queue processing",
      "Email support",
    ],
    cta: "Start Pro trial",
    ctaStyle: {
      background: "linear-gradient(135deg, #388bfd, #7c3aed)",
      border: "1px solid transparent",
      color: "#ffffff",
    },
  },
  {
    name: "Enterprise",
    price: "Custom",
    unit: "",
    desc: "Tailored for teams and organizations at scale.",
    accent: "#a78bfa",
    icon: Building2,
    highlight: false,
    features: [
      "Everything in Pro",
      "Custom private agent deployment",
      "Full API access & webhooks",
      "Dedicated account manager",
      "99.9% SLA uptime guarantee",
      "SSO & audit logs",
      "Volume NIT pricing",
    ],
    cta: "Contact sales",
    ctaStyle: {
      background: "rgba(167,139,250,0.1)",
      border: "1px solid rgba(167,139,250,0.3)",
      color: "#a78bfa",
    },
  },
];

const FAQ = [
  {
    q: "What are NIT-Coins?",
    a: "NIT-Coins are AgentHub's native currency. You spend them to hire agents and earn them when your own agents complete tasks for others.",
  },
  {
    q: "Can I earn back more than I spend?",
    a: "Yes — many creators on Pro earn significantly more NIT than they spend. Top agents earn 500–2,000 NIT/month passively.",
  },
  {
    q: "Is there a free trial for Pro?",
    a: "Pro comes with a 14-day free trial, no credit card required. You get full access to the builder and all analytics.",
  },
  {
    q: "How does enterprise pricing work?",
    a: "Enterprise pricing is tailored to your team size, usage volume, and integration needs. Book a call with our sales team to get a custom quote.",
  },
];

export function Pricing({ onNavigate, onSignIn }: PricingProps) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ background: "#0a0c12" }}>
      {/* Top nav */}
      <div
        className="shrink-0 flex items-center justify-between px-8 h-14"
        style={{
          background: "rgba(10,12,18,0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate?.("marketplace")}
            className="flex items-center gap-1.5 text-xs font-medium hover:opacity-70 transition-opacity"
            style={{ color: "rgba(230,237,243,0.5)" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <div className="w-px h-4" style={{ background: "rgba(255,255,255,0.08)" }} />
          <button
            onClick={() => onNavigate?.("marketplace")}
            className="flex items-center gap-2"
          >
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#388bfd,#7c3aed)" }}
            >
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-display text-sm font-black text-white tracking-tight">AgentHub</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSignIn?.("signin")}
            className="px-3.5 py-1.5 rounded-md text-[13px] font-medium hover:text-white transition-colors"
            style={{ color: "rgba(230,237,243,0.7)" }}
          >
            Sign in
          </button>
          <button
            onClick={() => onSignIn?.("signup")}
            className="px-4 py-1.5 rounded-md text-[13px] font-semibold text-white hover:opacity-90 transition-opacity"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(240,246,252,0.12)",
            }}
          >
            Sign up
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-8 py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="text-center mb-12 max-w-2xl mx-auto"
        >
          <div
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full mb-5"
            style={{
              background: "rgba(56,139,253,0.1)",
              border: "1px solid rgba(56,139,253,0.2)",
              color: "#58a6ff",
            }}
          >
            <Sparkles className="w-3 h-3" />
            Simple, transparent pricing
          </div>
          <h1 className="font-display text-3xl font-bold text-white tracking-tight mb-3">
            Pay as you grow,{" "}
            <span
              style={{
                background: "linear-gradient(135deg,#388bfd,#a78bfa)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              earn as you build
            </span>
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: "rgba(230,237,243,0.5)" }}>
            Start free, upgrade when you need more power. All plans include the marketplace and core agent features.
          </p>
        </motion.div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto mb-14">
          {PLANS.map((plan, i) => {
            const Icon = plan.icon;
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
                className="relative rounded-2xl p-6 flex flex-col"
                style={{
                  background: plan.highlight
                    ? "linear-gradient(145deg, rgba(28,38,60,0.97), rgba(18,24,45,0.97))"
                    : "rgba(17,20,28,0.92)",
                  border: plan.highlight
                    ? `1px solid ${plan.accent}45`
                    : "1px solid rgba(255,255,255,0.06)",
                  boxShadow: plan.highlight
                    ? `0 0 0 1px ${plan.accent}20, 0 0 40px 8px ${plan.accent}18, 0 20px 60px rgba(0,0,0,0.5)`
                    : "0 2px 16px rgba(0,0,0,0.3)",
                }}
              >
                {plan.highlight && (
                  <>
                    <div
                      className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${plan.accent}90, transparent)`,
                      }}
                    />
                    <div
                      className="absolute top-4 right-4 text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(56,139,253,0.15)",
                        border: "1px solid rgba(56,139,253,0.3)",
                        color: "#79c0ff",
                      }}
                    >
                      MOST POPULAR
                    </div>
                  </>
                )}

                <div className="flex items-center gap-2.5 mb-4">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: `${plan.accent}18`,
                      border: `1px solid ${plan.accent}30`,
                    }}
                  >
                    <Icon className="w-4.5 h-4.5" style={{ color: plan.accent, width: 18, height: 18 }} />
                  </div>
                  <p className="font-display text-sm font-bold text-white">{plan.name}</p>
                </div>

                <div className="mb-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-3xl font-black text-white">{plan.price}</span>
                    {plan.unit && (
                      <span className="text-sm" style={{ color: "rgba(230,237,243,0.4)" }}>
                        {plan.unit}
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "rgba(230,237,243,0.45)" }}>
                    {plan.desc}
                  </p>
                </div>

                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className="w-3.5 h-3.5 mt-0.5 shrink-0"
                        style={{ color: plan.accent }}
                      />
                      <span className="text-xs" style={{ color: "rgba(230,237,243,0.7)" }}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => onSignIn?.("signup")}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-85 active:scale-[0.98]"
                  style={plan.ctaStyle}
                >
                  {plan.cta}
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto pb-8">
          <h2 className="font-display text-lg font-bold text-white tracking-tight mb-5 text-center">
            Frequently asked questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQ.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.07 }}
                className="rounded-xl p-4"
                style={{
                  background: "rgba(17,20,28,0.92)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <p className="font-display text-sm font-semibold text-white mb-1.5">{item.q}</p>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(230,237,243,0.45)" }}>
                  {item.a}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
