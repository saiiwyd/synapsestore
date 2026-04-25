import { motion } from "framer-motion";
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Gift,
  Download,
  Loader2,
  LogIn,
} from "lucide-react";
import { useAuth } from "@clerk/react";
import {
  useGetWallet,
  getGetWalletQueryKey,
  type Transaction,
} from "@workspace/api-client-react";

interface EarningsProps {
  onSignIn?: (mode?: "signin" | "signup") => void;
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const sec = Math.round(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  return `${day}d ago`;
}

function shortHash(id: string): string {
  return `0x${id.replace(/-/g, "").slice(0, 4)}`;
}

export function Earnings({ onSignIn }: EarningsProps) {
  const { isSignedIn, isLoaded } = useAuth();
  const { data: wallet, isLoading } = useGetWallet({
    query: { queryKey: getGetWalletQueryKey(), enabled: !!isSignedIn },
  });

  const balance = wallet?.balance ?? 0;
  const transactions: Transaction[] = wallet?.transactions ?? [];

  const totalEarned = transactions
    .filter((t) => t.type === "credit")
    .reduce((s, t) => s + t.amount, 0);
  const totalSpent = transactions
    .filter((t) => t.type === "debit")
    .reduce((s, t) => s + t.amount, 0);

  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekDelta = transactions
    .filter((t) => new Date(t.createdAt).getTime() > oneWeekAgo)
    .reduce((s, t) => s + (t.type === "credit" ? t.amount : -t.amount), 0);

  return (
    <div className="flex-1 overflow-y-auto relative aurora-earnings">
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
      <div
        className="sticky top-0 z-30 relative"
        style={{
          background: "rgba(6,8,9,0.55)",
          backdropFilter: "blur(32px) saturate(200%)",
          WebkitBackdropFilter: "blur(32px) saturate(200%)",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <div className="max-w-screen-xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium" style={{ color: "rgba(230,237,243,0.35)" }}>Synapstore</span>
              <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
              <span className="text-xs font-semibold" style={{ color: "rgba(230,237,243,0.65)" }}>Earnings</span>
            </div>
            <button
              className="flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-lg transition-all hover:opacity-90"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(230,237,243,0.6)",
              }}
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 pt-14 pb-10 text-center relative z-10">
        <div className="flex items-center justify-center gap-2.5 mb-5">
          <span className="w-2 h-2 rounded-full" style={{ background: "#f59e0b", boxShadow: "0 0 10px rgba(245,158,11,0.8)" }} />
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase" style={{ color: "rgba(245,158,11,0.65)" }}>NIT-Coin Wallet</span>
        </div>
        <h1 className="font-display text-5xl font-black text-white tracking-tight leading-[1.05] mb-5 text-emerge">
          Your earnings,<br />fully transparent
        </h1>
        <p className="text-base leading-relaxed max-w-lg mx-auto" style={{ color: "rgba(230,237,243,0.45)" }}>
          Track every credit, sale, and payout. Your NIT balance, always in sync.
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 pb-10">
        {isLoaded && !isSignedIn ? (
          <div
            className="flex flex-col items-center justify-center py-20 px-6 rounded-2xl text-center"
            style={{ background: "rgba(17,20,28,0.92)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)", boxShadow: "0 0 24px rgba(245,158,11,0.4)" }}
            >
              <LogIn className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Sign in to view your wallet</h3>
            <p className="text-sm text-white/50 mb-5 max-w-sm">
              Get 100 NIT-Coins free when you create an account.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => onSignIn?.("signup")}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)", boxShadow: "0 0 20px rgba(245,158,11,0.3)" }}
              >
                Claim 100 NIT
              </button>
              <button
                onClick={() => onSignIn?.("signin")}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-white/80"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                Sign in
              </button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-white/40" />
          </div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative rounded-2xl p-6 mb-5 overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(249,115,22,0.06) 60%, rgba(17,20,28,0.95) 100%)",
                border: "1px solid rgba(245,158,11,0.18)",
                boxShadow: "0 0 60px rgba(245,158,11,0.06), 0 20px 60px rgba(0,0,0,0.3)",
              }}
            >
              <div
                className="absolute -right-10 -top-10 w-48 h-48 rounded-full pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(245,158,11,0.12), transparent 70%)" }}
              />
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-white text-lg"
                      style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)", boxShadow: "0 0 20px rgba(245,158,11,0.35)" }}
                    >
                      N
                    </div>
                    <div>
                      <p className="text-xs font-medium" style={{ color: "rgba(230,237,243,0.45)" }}>Total Balance</p>
                      <p className="text-xs font-semibold" style={{ color: "#f59e0b" }}>NIT-Coins</p>
                    </div>
                  </div>
                  <p className="font-display text-4xl font-black text-white mb-2">
                    {balance.toLocaleString()} <span className="text-2xl" style={{ color: "#f59e0b" }}>NIT</span>
                  </p>
                  <div
                    className="flex items-center gap-1.5 text-xs"
                    style={{ color: weekDelta >= 0 ? "#34d399" : "#f43f5e" }}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>
                      {weekDelta >= 0 ? "+" : ""}
                      {weekDelta} NIT this week
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 mt-1">
                  <button
                    className="px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
                    style={{
                      background: "linear-gradient(135deg,#f59e0b,#f97316)",
                      color: "white",
                      boxShadow: "0 0 16px rgba(245,158,11,0.3)",
                    }}
                  >
                    Top Up
                  </button>
                  <button
                    className="px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(230,237,243,0.7)",
                    }}
                  >
                    Withdraw
                  </button>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Earned", value: `${totalEarned.toLocaleString()} NIT`, icon: ArrowUpRight,  color: "#34d399", change: `${transactions.filter(t => t.type === "credit").length} credits` },
                { label: "Total Spent",  value: `${totalSpent.toLocaleString()} NIT`,  icon: ArrowDownRight, color: "#f43f5e", change: `${transactions.filter(t => t.type === "debit").length} hires` },
                { label: "Agents Built", value: "0",                                    icon: Wallet,         color: "#818cf8", change: "Coming soon" },
                { label: "Referrals",    value: "0",                                    icon: Gift,           color: "#06b6d4", change: "+50 NIT bonus" },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    className="rounded-xl p-4"
                    style={{ background: "rgba(17,20,28,0.92)", border: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: `${card.color}15`, border: `1px solid ${card.color}25` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: card.color }} />
                      </div>
                      <span className="text-[10px] font-semibold" style={{ color: card.color }}>{card.change}</span>
                    </div>
                    <p className="font-display text-lg font-black text-white mb-0.5">{card.value}</p>
                    <p className="text-xs" style={{ color: "rgba(230,237,243,0.4)" }}>{card.label}</p>
                  </motion.div>
                );
              })}
            </div>

            <div
              className="rounded-xl overflow-hidden"
              style={{ background: "rgba(17,20,28,0.92)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div
                className="flex items-center justify-between px-5 py-3.5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h2 className="text-sm font-semibold" style={{ color: "rgba(230,237,243,0.6)" }}>Recent Transactions</h2>
                <span className="text-xs" style={{ color: "rgba(230,237,243,0.3)" }}>
                  {transactions.length} records
                </span>
              </div>

              <div
                className="grid grid-cols-12 px-5 py-2.5 text-[11px] font-semibold"
                style={{
                  color: "rgba(230,237,243,0.35)",
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                  background: "rgba(255,255,255,0.01)",
                }}
              >
                <span className="col-span-1">Type</span>
                <span className="col-span-6">Description</span>
                <span className="col-span-2 text-center">Hash</span>
                <span className="col-span-1 text-center">Time</span>
                <span className="col-span-2 text-right">Amount</span>
              </div>

              {transactions.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="text-sm text-white/50">No transactions yet</p>
                  <p className="text-xs text-white/30 mt-1">Hire an agent to see activity here</p>
                </div>
              ) : (
                <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                  {transactions.map((tx, i) => (
                    <motion.div
                      key={tx.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.25 + i * 0.04 }}
                      className="grid grid-cols-12 items-center px-5 py-3 hover:bg-white/[0.02] transition-all"
                    >
                      <div className="col-span-1">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{
                            background: tx.type === "credit" ? "rgba(52,211,153,0.1)" : "rgba(244,63,94,0.08)",
                            border: tx.type === "credit" ? "1px solid rgba(52,211,153,0.2)" : "1px solid rgba(244,63,94,0.18)",
                          }}
                        >
                          {tx.type === "credit"
                            ? <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                            : <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" />}
                        </div>
                      </div>
                      <p className="col-span-6 text-xs truncate pr-4" style={{ color: "rgba(230,237,243,0.7)" }}>{tx.label}</p>
                      <p className="col-span-2 text-center text-[10px] font-mono" style={{ color: "rgba(230,237,243,0.25)" }}>{shortHash(tx.id)}</p>
                      <p className="col-span-1 text-center text-[10px]" style={{ color: "rgba(230,237,243,0.3)" }}>{relativeTime(tx.createdAt)}</p>
                      <p
                        className="col-span-2 text-right text-xs font-bold"
                        style={{ color: tx.type === "credit" ? "#34d399" : "#f43f5e" }}
                      >
                        {tx.type === "credit" ? "+" : "-"}{tx.amount} NIT
                      </p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
