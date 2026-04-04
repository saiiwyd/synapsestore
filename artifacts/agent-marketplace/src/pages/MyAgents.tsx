import { motion } from "framer-motion";
import { CheckCircle2, Clock, AlertCircle, TrendingUp, Play, Pause, RefreshCw } from "lucide-react";

const MY_AGENTS = [
  {
    id: "1",
    name: "Refund Finder",
    icon: "💰",
    color: "#34d399",
    status: "completed",
    task: "Scanned 3 months of Amazon orders",
    result: "Found $142 in potential refunds",
    completedAt: "2 hours ago",
    nitSpent: "15",
  },
  {
    id: "2",
    name: "Code Reviewer",
    icon: "🔍",
    color: "#58a6ff",
    status: "running",
    task: "Reviewing PR #247 in agenthub/core",
    result: null,
    completedAt: null,
    nitSpent: "20",
  },
  {
    id: "3",
    name: "Syllabus AI",
    icon: "📚",
    color: "#818cf8",
    status: "pending",
    task: "Creating study plan for CS401",
    result: null,
    completedAt: null,
    nitSpent: "10",
  },
];

const STATUS_CONFIG = {
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    color: "#34d399",
    bg: "rgba(52, 211, 153, 0.08)",
    border: "rgba(52, 211, 153, 0.2)",
  },
  running: {
    label: "Running",
    icon: RefreshCw,
    color: "#58a6ff",
    bg: "rgba(56, 139, 253, 0.08)",
    border: "rgba(56, 139, 253, 0.2)",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.08)",
    border: "rgba(245, 158, 11, 0.2)",
  },
  failed: {
    label: "Failed",
    icon: AlertCircle,
    color: "#f43f5e",
    bg: "rgba(244, 63, 94, 0.08)",
    border: "rgba(244, 63, 94, 0.2)",
  },
};

export function MyAgents() {
  return (
    <div className="flex-1 overflow-y-auto px-8 py-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white tracking-tight mb-0.5">My Agents</h1>
        <p className="text-sm" style={{ color: "rgba(230,237,243,0.45)" }}>Active and completed agent tasks</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Tasks Completed", value: "24", icon: CheckCircle2, color: "#34d399" },
          { label: "Running Now", value: "1", icon: RefreshCw, color: "#58a6ff" },
          { label: "NIT Spent", value: "387", icon: TrendingUp, color: "#f59e0b" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl p-4"
              style={{
                background: "rgba(17,20,28,0.92)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4" style={{ color: stat.color }} />
                <span className="text-xs" style={{ color: "rgba(230,237,243,0.45)" }}>{stat.label}</span>
              </div>
              <p className="font-display text-2xl font-bold text-white">{stat.value}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="space-y-3">
        {MY_AGENTS.map((agent, i) => {
          const config = STATUS_CONFIG[agent.status as keyof typeof STATUS_CONFIG];
          const StatusIcon = config.icon;
          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl p-4"
              style={{
                background: "rgba(17,20,28,0.92)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${agent.color}25, ${agent.color}10)`,
                    border: `1px solid ${agent.color}25`,
                  }}
                >
                  {agent.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="text-sm font-semibold text-white">{agent.name}</h3>
                    <div
                      className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full"
                      style={{
                        background: config.bg,
                        border: `1px solid ${config.border}`,
                        color: config.color,
                      }}
                    >
                      <StatusIcon className={`w-2.5 h-2.5 ${agent.status === "running" ? "animate-spin" : ""}`} />
                      {config.label}
                    </div>
                  </div>
                  <p className="text-xs text-white/40 truncate">{agent.task}</p>
                  {agent.result && (
                    <p className="text-xs font-medium mt-0.5" style={{ color: config.color }}>
                      {agent.result}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-[10px] text-white/30">{agent.completedAt || "In progress..."}</p>
                    <p className="text-xs font-semibold text-yellow-400">{agent.nitSpent} NIT</p>
                  </div>
                  {agent.status === "running" && (
                    <button
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/5"
                      style={{ color: "rgba(255,255,255,0.3)" }}
                    >
                      <Pause className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {agent.status === "completed" && (
                    <button
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/5"
                      style={{ color: "rgba(255,255,255,0.3)" }}
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
