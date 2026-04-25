import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Pause,
  RefreshCw,
  Plus,
  Loader2,
  LogIn,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListMyHires,
  getListMyHiresQueryKey,
  getGetMeQueryKey,
  getGetWalletQueryKey,
  type HireWithAgent,
} from "@workspace/api-client-react";
import { useAuthGate } from "@/state/AuthGate";
import { HireResultModal } from "@/components/HireResultModal";

interface MyAgentsProps {
  onSignIn?: (mode?: "signin" | "signup") => void;
}

const STATUS_CONFIG = {
  completed: { label: "Completed", icon: CheckCircle2, color: "#34d399", bg: "rgba(52,211,153,0.08)", border: "rgba(52,211,153,0.2)" },
  running:   { label: "Running",   icon: RefreshCw,    color: "#58a6ff", bg: "rgba(56,139,253,0.08)", border: "rgba(56,139,253,0.2)" },
  queued:    { label: "Queued",    icon: Clock,        color: "#f59e0b", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)" },
  failed:    { label: "Failed",    icon: AlertCircle,  color: "#f43f5e", bg: "rgba(244,63,94,0.08)",  border: "rgba(244,63,94,0.18)"  },
};

function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "In progress...";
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

export function MyAgents({ onSignIn }: MyAgentsProps) {
  const { isSignedIn, isLoaded } = useAuth();
  const queryClient = useQueryClient();
  const { openHire } = useAuthGate();
  const [resultHireId, setResultHireId] = useState<string | null>(null);
  const { data: hires, isLoading } = useListMyHires({
    query: {
      queryKey: getListMyHiresQueryKey(),
      enabled: !!isSignedIn,
      // Poll while any hire is still in flight so users see live status updates.
      refetchInterval: (query) => {
        const data = query.state.data as HireWithAgent[] | undefined;
        const hasInFlight = data?.some(
          (h) => h.status === "queued" || h.status === "running",
        );
        return hasInFlight ? 2_000 : false;
      },
      refetchOnWindowFocus: true,
    },
  });

  // Invalidate wallet/me queries when a hire transitions out of an in-flight
  // state (e.g. failed → user got refunded, completed → balance unchanged but
  // transaction list grew). Keeps the nav balance + wallet drawer fresh.
  const prevInFlightRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!hires) return;
    const currentInFlight = new Set(
      hires.filter((h) => h.status === "queued" || h.status === "running").map((h) => h.id),
    );
    let transitioned = false;
    for (const id of prevInFlightRef.current) {
      if (!currentInFlight.has(id)) {
        transitioned = true;
        break;
      }
    }
    if (transitioned) {
      void queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      void queryClient.invalidateQueries({ queryKey: getGetWalletQueryKey() });
    }
    prevInFlightRef.current = currentInFlight;
  }, [hires, queryClient]);

  const completedCount = hires?.filter((h) => h.status === "completed").length ?? 0;
  const runningCount = hires?.filter((h) => h.status === "running" || h.status === "queued").length ?? 0;
  const totalSpent = hires?.reduce((sum, h) => sum + (h.price ?? 0), 0) ?? 0;

  // Resolve the currently-selected hire from the latest list so the modal
  // stays in sync if the underlying data refreshes (e.g. a queued hire
  // transitioning to completed while the user has it open).
  const selectedHire =
    resultHireId ? hires?.find((h) => h.id === resultHireId) ?? null : null;

  // If the selection no longer exists (e.g. the hire was deleted), close the modal.
  useEffect(() => {
    if (resultHireId && hires && !hires.some((h) => h.id === resultHireId)) {
      setResultHireId(null);
    }
  }, [resultHireId, hires]);

  const handleHireAgain = (hire: HireWithAgent) => {
    setResultHireId(null);
    openHire(hire.agentId, {
      task: hire.task,
      context: hire.contextNote ?? undefined,
    });
  };

  return (
    <div className="flex-1 overflow-y-auto relative aurora-agents">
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
              <span className="text-xs font-semibold" style={{ color: "rgba(230,237,243,0.65)" }}>My Agents</span>
            </div>
            <button
              className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg transition-all hover:opacity-90"
              style={{
                background: "linear-gradient(135deg,#388bfd,#1f6feb)",
                color: "white",
                boxShadow: "0 0 16px rgba(56,139,253,0.25)",
              }}
              onClick={() => (window.location.href = `${import.meta.env.BASE_URL}marketplace`)}
            >
              <Plus className="w-3.5 h-3.5" />
              Hire Agent
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 pt-14 pb-10 text-center relative z-10">
        <div className="flex items-center justify-center gap-2.5 mb-5">
          <span className="w-2 h-2 rounded-full" style={{ background: "#58a6ff", boxShadow: "0 0 10px rgba(56,139,253,0.8)" }} />
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase" style={{ color: "rgba(88,166,255,0.65)" }}>My Agents</span>
        </div>
        <h1 className="font-display text-5xl font-black text-white tracking-tight leading-[1.05] mb-5 text-emerge">
          Your AI workforce,<br />running 24/7
        </h1>
        <p className="text-base leading-relaxed max-w-lg mx-auto" style={{ color: "rgba(230,237,243,0.45)" }}>
          Track every task, review results, and hire new agents in one place.
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 pb-10">
        {isLoaded && !isSignedIn ? (
          <div
            className="flex flex-col items-center justify-center py-20 px-6 rounded-2xl text-center"
            style={{
              background: "rgba(17,20,28,0.92)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: "linear-gradient(135deg,#388bfd,#7c3aed)", boxShadow: "0 0 24px rgba(56,139,253,0.5)" }}
            >
              <LogIn className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Sign in to view your agents</h3>
            <p className="text-sm text-white/50 mb-5 max-w-sm">
              Track every task you've hired, review results, and manage your AI workforce.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => onSignIn?.("signin")}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{
                  background: "linear-gradient(135deg,#388bfd,#7c3aed)",
                  boxShadow: "0 0 20px rgba(56,139,253,0.3)",
                }}
              >
                Sign in
              </button>
              <button
                onClick={() => onSignIn?.("signup")}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-white/80"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                Create account
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Tasks Completed", value: String(completedCount), icon: CheckCircle2, color: "#34d399", change: hires ? `${hires.length} total` : "—" },
                { label: "Running Now",     value: String(runningCount),   icon: RefreshCw,    color: "#58a6ff", change: runningCount > 0 ? "Active" : "Idle" },
                { label: "NIT Spent",       value: String(totalSpent),     icon: TrendingUp,   color: "#f59e0b", change: "All time" },
              ].map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="rounded-xl p-5"
                    style={{ background: "rgba(17,20,28,0.92)", border: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: `${stat.color}18`, border: `1px solid ${stat.color}25` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: stat.color }} />
                      </div>
                      <span className="text-[10px] font-medium" style={{ color: stat.color }}>{stat.change}</span>
                    </div>
                    <p className="font-display text-2xl font-black text-white mb-0.5">{stat.value}</p>
                    <p className="text-xs" style={{ color: "rgba(230,237,243,0.4)" }}>{stat.label}</p>
                  </motion.div>
                );
              })}
            </div>

            <div className="flex items-center gap-3 mb-3 pb-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "rgba(230,237,243,0.55)" }}>Recent activity</h2>
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{
                  background: "rgba(56,139,253,0.1)",
                  border: "1px solid rgba(56,139,253,0.2)",
                  color: "#58a6ff",
                }}
              >
                {hires?.length ?? 0}
              </span>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-6 h-6 animate-spin text-white/40" />
              </div>
            ) : !hires || hires.length === 0 ? (
              <div
                className="flex flex-col items-center py-16 px-4 text-center rounded-xl"
                style={{ background: "rgba(17,20,28,0.92)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div className="text-4xl mb-3">🤖</div>
                <h3 className="text-sm font-semibold mb-1 text-white/70">No agents hired yet</h3>
                <p className="text-xs text-white/40 mb-5">Browse the marketplace to deploy your first agent.</p>
                <button
                  onClick={() => (window.location.href = `${import.meta.env.BASE_URL}marketplace`)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
                  style={{ background: "linear-gradient(135deg,#388bfd,#1f6feb)", boxShadow: "0 0 16px rgba(56,139,253,0.25)" }}
                >
                  Browse Marketplace
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {hires.map((hire: HireWithAgent, i) => {
                  const config = STATUS_CONFIG[hire.status] ?? STATUS_CONFIG.queued;
                  const StatusIcon = config.icon;
                  const completedTime = relativeTime(hire.completedAt);
                  const isOpenable =
                    hire.status === "completed" || hire.status === "failed";

                  const openRow = () => setResultHireId(hire.id);

                  return (
                    <motion.div
                      key={hire.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.06 }}
                      className={`w-full rounded-xl p-4 group transition-all outline-none ${
                        isOpenable
                          ? "cursor-pointer hover:border-white/15 hover:bg-white/[0.015] focus-visible:ring-2 focus-visible:ring-white/20"
                          : ""
                      }`}
                      style={{
                        background: "rgba(17,20,28,0.92)",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                      role={isOpenable ? "button" : undefined}
                      tabIndex={isOpenable ? 0 : undefined}
                      aria-label={
                        isOpenable
                          ? `View result for ${hire.agentName}`
                          : undefined
                      }
                      onClick={isOpenable ? openRow : undefined}
                      onKeyDown={
                        isOpenable
                          ? (e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                openRow();
                              }
                            }
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                          style={{
                            background: `linear-gradient(135deg,${hire.agentColor}20,${hire.agentColor}08)`,
                            border: `1px solid ${hire.agentColor}25`,
                          }}
                        >
                          {hire.agentIcon}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold text-white">{hire.agentName}</h3>
                            <div
                              className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                background: config.bg,
                                border: `1px solid ${config.border}`,
                                color: config.color,
                              }}
                            >
                              <StatusIcon
                                className={`w-2.5 h-2.5 ${hire.status === "running" ? "animate-spin" : ""}`}
                              />
                              {config.label}
                            </div>
                          </div>
                          <p className="text-xs truncate" style={{ color: "rgba(230,237,243,0.4)" }}>
                            {hire.task}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <p className="text-[10px] mb-0.5" style={{ color: "rgba(230,237,243,0.3)" }}>
                              {hire.status === "completed" ? completedTime : relativeTime(hire.createdAt)}
                            </p>
                            <p className="text-xs font-bold" style={{ color: "#f59e0b" }}>
                              {hire.price} NIT
                            </p>
                          </div>
                          {hire.status === "running" && (
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center"
                              style={{ color: "rgba(230,237,243,0.3)", border: "1px solid rgba(255,255,255,0.06)" }}
                              aria-hidden="true"
                            >
                              <Pause className="w-3.5 h-3.5" />
                            </div>
                          )}
                          {isOpenable && (
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all group-hover:bg-white/5 group-hover:text-white/70"
                              style={{ color: "rgba(230,237,243,0.35)", border: "1px solid rgba(255,255,255,0.06)" }}
                              aria-hidden="true"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                      </div>

                      {isOpenable && (
                        <div
                          className="mt-3 px-3 py-2 rounded-lg flex items-center justify-between gap-3 text-xs"
                          style={{
                            background: "rgba(0,0,0,0.22)",
                            border: `1px solid ${config.border}`,
                          }}
                        >
                          <span
                            className="truncate"
                            style={{
                              color:
                                hire.status === "failed"
                                  ? config.color
                                  : "rgba(230,237,243,0.7)",
                            }}
                          >
                            {hire.status === "failed"
                              ? `Run failed — refunded ${hire.price} NIT`
                              : (hire.result?.split("\n")[0] ?? "Result ready")}
                          </span>
                          <span
                            className="shrink-0 text-[10px] font-semibold uppercase tracking-wider"
                            style={{ color: config.color }}
                          >
                            View →
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      <HireResultModal
        hire={selectedHire}
        isOpen={!!selectedHire}
        onClose={() => setResultHireId(null)}
        onHireAgain={handleHireAgain}
      />
    </div>
  );
}
