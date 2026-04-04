import { motion } from "framer-motion";
import { Coins, TrendingUp, ArrowUpRight, ArrowDownRight, Wallet, Gift } from "lucide-react";

const TRANSACTIONS = [
  { type: "credit", label: "Task completed: Refund Finder sale", amount: "+15 NIT", time: "2h ago" },
  { type: "debit", label: "Hired: Code Reviewer", amount: "-20 NIT", time: "5h ago" },
  { type: "credit", label: "Task completed: PR Ghostwriter sale", amount: "+25 NIT", time: "1d ago" },
  { type: "credit", label: "Referral bonus", amount: "+50 NIT", time: "2d ago" },
  { type: "debit", label: "Hired: Syllabus AI", amount: "-10 NIT", time: "3d ago" },
  { type: "credit", label: "Task completed: DataWhiz sale", amount: "+18 NIT", time: "4d ago" },
];

export function Earnings() {
  return (
    <div className="flex-1 overflow-y-auto px-8 py-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white tracking-tight mb-0.5">Earnings & NIT-Coins</h1>
        <p className="text-sm" style={{ color: "rgba(230,237,243,0.45)" }}>Your agent economy wallet</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="col-span-2 rounded-2xl p-6 relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(251,191,36,0.12) 0%, rgba(249,115,22,0.08) 100%)",
            border: "1px solid rgba(251,191,36,0.2)",
          }}
        >
          <div
            className="absolute right-6 top-1/2 -translate-y-1/2 w-24 h-24 rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, #f59e0b, transparent)" }}
          />
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg text-white"
              style={{ background: "linear-gradient(135deg, #f59e0b, #f97316)" }}
            >
              N
            </div>
            <div>
              <p className="text-xs text-white/50">Total Balance</p>
              <p className="text-xs text-yellow-400/70">NIT-Coins</p>
            </div>
          </div>
          <p className="text-4xl font-bold text-white mb-1">2,847 <span className="text-2xl text-yellow-400">NIT</span></p>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+127 NIT this week</span>
          </div>
        </motion.div>

        {[
          { label: "Total Earned", value: "4,210 NIT", icon: ArrowUpRight, color: "#34d399", change: "+22%" },
          { label: "Total Spent", value: "1,363 NIT", icon: ArrowDownRight, color: "#f43f5e", change: "-8%" },
          { label: "Agents Built", value: "2", icon: Wallet, color: "#818cf8", change: "Active" },
          { label: "Referrals", value: "6", icon: Gift, color: "#06b6d4", change: "+50 NIT bonus" },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-xl p-4"
              style={{
                background: "rgba(17,20,28,0.92)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-4 h-4" style={{ color: card.color }} />
                <span className="text-[10px] font-medium" style={{ color: card.color }}>
                  {card.change}
                </span>
              </div>
              <p className="font-display text-base font-bold text-white">{card.value}</p>
              <p className="text-xs" style={{ color: "rgba(230,237,243,0.4)" }}>{card.label}</p>
            </motion.div>
          );
        })}
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="px-4 py-3 border-b border-white/5">
          <h2 className="font-display text-sm font-semibold" style={{ color: "rgba(230,237,243,0.65)" }}>Recent Transactions</h2>
        </div>
        <div className="divide-y divide-white/5">
          {TRANSACTIONS.map((tx, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 px-4 py-3"
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  background: tx.type === "credit" ? "rgba(52,211,153,0.1)" : "rgba(244,63,94,0.1)",
                  border: tx.type === "credit" ? "1px solid rgba(52,211,153,0.2)" : "1px solid rgba(244,63,94,0.2)",
                }}
              >
                {tx.type === "credit"
                  ? <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                  : <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/70 truncate">{tx.label}</p>
                <p className="text-[10px] text-white/30">{tx.time}</p>
              </div>
              <span
                className="text-xs font-bold shrink-0"
                style={{ color: tx.type === "credit" ? "#34d399" : "#f43f5e" }}
              >
                {tx.amount}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
