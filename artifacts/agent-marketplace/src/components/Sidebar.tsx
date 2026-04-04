import { motion } from "framer-motion";
import {
  Store,
  Bot,
  Wrench,
  Coins,
  Zap,
  ChevronRight,
} from "lucide-react";

type View = "marketplace" | "my-agents" | "builder" | "earnings";

interface SidebarProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const navItems = [
  { id: "marketplace" as View, label: "Marketplace", icon: Store, badge: null },
  { id: "my-agents" as View, label: "My Agents", icon: Bot, badge: "3" },
  { id: "builder" as View, label: "Builder", icon: Wrench, badge: null },
  { id: "earnings" as View, label: "Earnings", icon: Coins, badge: null },
];

export function Sidebar({ activeView, onNavigate }: SidebarProps) {
  return (
    <motion.aside
      initial={{ x: -280, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className="w-64 h-screen flex flex-col fixed left-0 top-0 z-50"
      style={{
        background: "rgba(10, 12, 17, 0.85)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderRight: "1px solid rgba(255, 255, 255, 0.07)",
      }}
    >
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #388bfd 0%, #1f6feb 100%)",
              boxShadow: "0 0 20px rgba(56, 139, 253, 0.4)",
            }}
          >
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">AgentHub</h1>
            <p className="text-xs text-white/40">AI Marketplace</p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-3 py-4 space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-white/25 px-3 mb-3">
          Navigation
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <motion.div
              key={item.id}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate(item.id)}
              className={`sidebar-item ${isActive ? "active" : ""}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{
                    background: "rgba(56, 139, 253, 0.2)",
                    color: "#58a6ff",
                    border: "1px solid rgba(56, 139, 253, 0.3)",
                  }}
                >
                  {item.badge}
                </span>
              )}
              {isActive && <ChevronRight className="w-3 h-3 opacity-60" />}
            </motion.div>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/5">
        <div
          className="rounded-xl p-3"
          style={{
            background: "rgba(251, 191, 36, 0.07)",
            border: "1px solid rgba(251, 191, 36, 0.15)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
              style={{ background: "linear-gradient(135deg, #f59e0b, #f97316)" }}
            >
              N
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white/90">NIT-Coins</p>
              <p className="text-[11px] text-yellow-400 font-bold">2,847 NIT</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}
          >
            D
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white/80 truncate">dev@agenthub.ai</p>
            <p className="text-[10px] text-white/35">Pro Plan</p>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
