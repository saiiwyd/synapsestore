import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Gift,
  Download,
  Loader2,
  LogIn,
  X,
  Copy,
  Check,
  Zap,
  Share2,
} from "lucide-react";
import { useAuth } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetWallet,
  getGetWalletQueryKey,
  getGetMeQueryKey,
  useTopUp,
  useGetReferral,
  getGetReferralQueryKey,
  useApplyReferral,
  useListMyAgents,
  getListMyAgentsQueryKey,
  ApiError,
  type Transaction,
  type TopUpRequestPackageId,
} from "@workspace/api-client-react";
import { useAuthGate } from "@/state/AuthGate";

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

const PACKAGES = [
  { id: "nitpack_100", nit: 100, label: "Starter", badge: null, priceLabel: "Free top-up", color: "#34d399", glow: "rgba(52,211,153,0.18)" },
  { id: "nitpack_500", nit: 500, label: "Popular", badge: "BEST VALUE", priceLabel: "Simulated $4.99", color: "#388bfd", glow: "rgba(56,139,253,0.18)" },
  { id: "nitpack_2000", nit: 2000, label: "Pro", badge: null, priceLabel: "Simulated $19.99", color: "#a78bfa", glow: "rgba(167,139,250,0.18)" },
] as const;

function TopUpModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const qc = useQueryClient();
  const topUp = useTopUp();
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [nitAwarded, setNitAwarded] = useState(0);

  const handleBuy = async (packageId: string) => {
    setSelected(packageId);
    try {
      await topUp.mutateAsync({ data: { packageId: packageId as TopUpRequestPackageId } });
      await Promise.all([
        qc.invalidateQueries({ queryKey: getGetWalletQueryKey() }),
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() }),
      ]);
      const pkg = PACKAGES.find((p) => p.id === packageId);
      setNitAwarded(pkg?.nit ?? 0);
      setDone(true);
      onSuccess();
    } catch {
      setSelected(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center px-4 py-8"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={(e) => e.target === e.currentTarget && !topUp.isPending && onClose()}
    >
      <motion.div
        initial={{ scale: 0.93, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.93, opacity: 0, y: 14 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="relative w-full max-w-lg rounded-2xl overflow-hidden"
        style={{
          background: "rgba(13,17,23,0.98)",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 0 0 1px rgba(245,158,11,0.1),0 0 60px 12px rgba(245,158,11,0.07),0 32px 80px rgba(0,0,0,0.7)",
        }}
      >
        <button
          onClick={onClose}
          disabled={topUp.isPending}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-white/8 hover:bg-white/12 text-white/60 hover:text-white transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6">
          {done ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-6 text-center"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)", boxShadow: "0 0 28px rgba(245,158,11,0.5)" }}
              >
                <Check className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                +{nitAwarded.toLocaleString()} NIT added!
              </h3>
              <p className="text-sm text-white/50 mb-5">Your balance has been updated.</p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)" }}
              >
                Done
              </button>
            </motion.div>
          ) : (
            <>
              <div className="text-center mb-6">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-white text-lg mx-auto mb-3"
                  style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)", boxShadow: "0 0 20px rgba(245,158,11,0.35)" }}
                >
                  N
                </div>
                <h2 className="text-lg font-bold text-white">Top Up NIT-Coins</h2>
                <p className="text-sm text-white/45 mt-1">
                  Choose a package to add to your wallet
                </p>
                <div
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
                  style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", color: "#34d399" }}
                >
                  <Zap className="w-3 h-3" />
                  Instant credit • Simulated payment
                </div>
              </div>

              <div className="grid gap-3">
                {PACKAGES.map((pkg) => {
                  const isLoading = topUp.isPending && selected === pkg.id;
                  return (
                    <motion.button
                      key={pkg.id}
                      onClick={() => !topUp.isPending && handleBuy(pkg.id)}
                      disabled={topUp.isPending}
                      whileHover={{ scale: topUp.isPending ? 1 : 1.015 }}
                      whileTap={{ scale: topUp.isPending ? 1 : 0.99 }}
                      className="w-full text-left rounded-xl p-4 transition-all flex items-center justify-between group"
                      style={{
                        background: `rgba(255,255,255,0.03)`,
                        border: `1px solid ${selected === pkg.id && !done ? pkg.color + "50" : "rgba(255,255,255,0.07)"}`,
                        boxShadow: selected === pkg.id && !done ? `0 0 20px ${pkg.glow}` : "none",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-sm shrink-0"
                          style={{ background: `linear-gradient(135deg, ${pkg.color}33, ${pkg.color}18)`, border: `1px solid ${pkg.color}30` }}
                        >
                          {pkg.nit >= 1000 ? `${pkg.nit / 1000}k` : pkg.nit}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">{pkg.label}</span>
                            {pkg.badge && (
                              <span
                                className="text-[9px] font-bold px-1.5 py-0.5 rounded-full tracking-wide"
                                style={{ background: `${pkg.color}20`, color: pkg.color, border: `1px solid ${pkg.color}30` }}
                              >
                                {pkg.badge}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-white/40">{pkg.priceLabel}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-base font-black" style={{ color: pkg.color }}>
                          +{pkg.nit.toLocaleString()} NIT
                        </span>
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin text-white/40" />
                        ) : (
                          <ArrowUpRight
                            className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ color: pkg.color }}
                          />
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all hover:opacity-90"
      style={{
        background: copied ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.06)",
        border: copied ? "1px solid rgba(52,211,153,0.25)" : "1px solid rgba(255,255,255,0.1)",
        color: copied ? "#34d399" : "rgba(230,237,243,0.6)",
      }}
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function ReferralSection() {
  const qc = useQueryClient();
  const { isSignedIn } = useAuth();
  const { data: referral, isLoading } = useGetReferral({
    query: { queryKey: getGetReferralQueryKey(), enabled: !!isSignedIn },
  });
  const applyReferral = useApplyReferral();
  const [applyCode, setApplyCode] = useState("");
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError("");
    if (!applyCode.trim()) return;
    try {
      await applyReferral.mutateAsync({ data: { code: applyCode.trim() } });
      await qc.invalidateQueries({ queryKey: getGetWalletQueryKey() });
      await qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
      await qc.invalidateQueries({ queryKey: getGetReferralQueryKey() });
      setApplySuccess(true);
      setApplyCode("");
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        const d = err.data as { error?: string; code?: string } | null;
        if (d?.code === "already_used") {
          setApplyError("You've already used a referral code.");
        } else {
          setApplyError(d?.error ?? "Invalid referral code.");
        }
      } else {
        setApplyError("Something went wrong. Try again.");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-5 h-5 animate-spin text-white/30" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-xl p-5 mb-5"
      style={{ background: "rgba(17,20,28,0.92)", border: "1px solid rgba(255,255,255,0.06)" }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "rgba(6,182,212,0.12)", border: "1px solid rgba(6,182,212,0.2)" }}
        >
          <Gift className="w-4 h-4" style={{ color: "#06b6d4" }} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">Referrals</h2>
          <p className="text-[11px] text-white/40">Invite friends, earn 50 NIT each</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs font-semibold" style={{ color: "#06b6d4" }}>
            {referral?.referralsCount ?? 0} referred
          </p>
          {(referral?.totalBonusEarned ?? 0) > 0 && (
            <p className="text-[11px] text-white/40">+{referral!.totalBonusEarned} NIT earned</p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <p className="text-[11px] font-semibold text-white/40 uppercase tracking-widest mb-1.5">Your code</p>
          <div
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <span className="font-mono text-sm font-bold text-white tracking-[0.15em]">
              {referral?.code ?? "—"}
            </span>
            {referral?.code && <CopyButton text={referral.code} />}
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-white/40 uppercase tracking-widest mb-1.5">Share link</p>
          <div
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <span className="text-[11px] text-white/50 truncate font-mono">
              {referral?.link ? referral.link.replace(/^https?:\/\//, "") : "—"}
            </span>
            {referral?.link && (
              <div className="flex items-center gap-1 shrink-0">
                <CopyButton text={referral.link} />
                <a
                  href={`https://twitter.com/intent/tweet?text=I'm using Synapstore to hire AI agents. Get 50 free NIT with my code: ${referral.code}%0A${encodeURIComponent(referral.link)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all hover:opacity-90"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(230,237,243,0.6)" }}
                >
                  <Share2 className="w-3 h-3" />
                  Share
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {!applySuccess ? (
        <form onSubmit={handleApply} className="mt-4 flex items-center gap-2">
          <input
            type="text"
            value={applyCode}
            onChange={(e) => {
              setApplyCode(e.target.value.toUpperCase());
              setApplyError("");
            }}
            placeholder="Enter a friend's referral code"
            maxLength={12}
            className="flex-1 text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-white placeholder:text-white/25 focus:outline-none focus:border-cyan-500/40 transition-all"
          />
          <button
            type="submit"
            disabled={!applyCode.trim() || applyReferral.isPending}
            className="shrink-0 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40 flex items-center gap-1.5"
            style={{ background: "rgba(6,182,212,0.15)", border: "1px solid rgba(6,182,212,0.25)", color: "#06b6d4" }}
          >
            {applyReferral.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            Apply
          </button>
        </form>
      ) : (
        <div
          className="mt-4 flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm"
          style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)", color: "#34d399" }}
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>Referral code applied — +50 NIT added to your wallet!</span>
        </div>
      )}
      {applyError && !applySuccess && (
        <p className="mt-2 text-xs text-rose-400">{applyError}</p>
      )}
    </motion.div>
  );
}

export function Earnings({ onSignIn }: EarningsProps) {
  const { isSignedIn, isLoaded } = useAuth();
  const { withAuth } = useAuthGate();
  const [showTopUp, setShowTopUp] = useState(false);
  const [showWithdrawHint, setShowWithdrawHint] = useState(false);

  const { data: wallet, isLoading } = useGetWallet({
    query: { queryKey: getGetWalletQueryKey(), enabled: !!isSignedIn },
  });
  const { data: myAgents } = useListMyAgents({
    query: { queryKey: getListMyAgentsQueryKey(), enabled: !!isSignedIn },
  });
  const agentsBuilt = myAgents?.length ?? 0;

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

  const handleTopUp = () => {
    withAuth("signin", () => setShowTopUp(true), "Sign in to top up your NIT-Coin wallet");
  };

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
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(230,237,243,0.6)" }}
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
              <div className="relative z-10 flex items-start justify-between flex-wrap gap-4">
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
                    <span>{weekDelta >= 0 ? "+" : ""}{weekDelta} NIT this week</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-1">
                  <button
                    onClick={handleTopUp}
                    className="px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                    style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)", color: "white", boxShadow: "0 0 16px rgba(245,158,11,0.3)" }}
                  >
                    Top Up
                  </button>
                  <div className="relative">
                    <button
                      onClick={() => setShowWithdrawHint(!showWithdrawHint)}
                      className="px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(230,237,243,0.7)" }}
                    >
                      Withdraw
                    </button>
                    <AnimatePresence>
                      {showWithdrawHint && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.96 }}
                          className="absolute right-0 top-full mt-2 w-56 rounded-xl px-4 py-3 text-sm z-50"
                          style={{ background: "rgba(17,20,28,0.98)", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}
                        >
                          <p className="text-white/80 font-medium mb-0.5">Coming soon</p>
                          <p className="text-white/40 text-xs">Withdrawals will be available after launch. Your balance is safe.</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
              {[
                { label: "Total Earned", value: `${totalEarned.toLocaleString()} NIT`, icon: ArrowUpRight, color: "#34d399", change: `${transactions.filter((t) => t.type === "credit").length} credits` },
                { label: "Total Spent", value: `${totalSpent.toLocaleString()} NIT`, icon: ArrowDownRight, color: "#f43f5e", change: `${transactions.filter((t) => t.type === "debit").length} hires` },
                { label: "Agents Built", value: agentsBuilt.toLocaleString(), icon: Wallet, color: "#818cf8", change: agentsBuilt > 0 ? "Live in marketplace" : "Publish your first" },
                { label: "Referrals", value: "0", icon: Gift, color: "#06b6d4", change: "+50 NIT bonus" },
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

            <ReferralSection />

            <div
              className="rounded-xl overflow-hidden"
              style={{ background: "rgba(17,20,28,0.92)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div
                className="flex items-center justify-between px-5 py-3.5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h2 className="text-sm font-semibold" style={{ color: "rgba(230,237,243,0.6)" }}>Recent Transactions</h2>
                <span className="text-xs" style={{ color: "rgba(230,237,243,0.3)" }}>{transactions.length} records</span>
              </div>

              <div
                className="grid grid-cols-12 px-5 py-2.5 text-[11px] font-semibold"
                style={{ color: "rgba(230,237,243,0.35)", borderBottom: "1px solid rgba(255,255,255,0.04)", background: "rgba(255,255,255,0.01)" }}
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
                  <p className="text-xs text-white/30 mt-1">Hire an agent or top up to see activity here</p>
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

      <AnimatePresence>
        {showTopUp && (
          <TopUpModal
            onClose={() => setShowTopUp(false)}
            onSuccess={() => {}}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
