import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Coins,
} from "lucide-react";
import type { HireWithAgent } from "@workspace/api-client-react";

interface HireResultModalProps {
  hire: HireWithAgent | null;
  isOpen: boolean;
  onClose: () => void;
  onHireAgain: (hire: HireWithAgent) => void;
}

export function HireResultModal({
  hire,
  isOpen,
  onClose,
  onHireAgain,
}: HireResultModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) setCopied(false);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const handleCopy = async () => {
    if (!hire?.result) return;
    try {
      await navigator.clipboard.writeText(hire.result);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can fail in restricted contexts; fall back to a text-area trick.
      const ta = document.createElement("textarea");
      ta.value = hire.result;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {
        /* swallow – worst case the user copies manually */
      }
      document.body.removeChild(ta);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && hire && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="relative w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col"
            style={{
              background: "rgba(13,17,23,0.96)",
              border: "1px solid rgba(255,255,255,0.1)",
              backdropFilter: "blur(24px)",
              boxShadow:
                "0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)",
              maxHeight: "min(86vh, 760px)",
            }}
          >
            <div
              className="absolute inset-x-0 top-0 h-px"
              style={{
                background: `linear-gradient(90deg, transparent, ${hire.agentColor}80, transparent)`,
              }}
            />

            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/5 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${hire.agentColor}30, ${hire.agentColor}10)`,
                    border: `1px solid ${hire.agentColor}30`,
                  }}
                >
                  {hire.agentIcon}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-white truncate">
                      {hire.agentName}
                    </h2>
                    {hire.status === "completed" && (
                      <span
                        className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          background: "rgba(52,211,153,0.08)",
                          border: "1px solid rgba(52,211,153,0.2)",
                          color: "#34d399",
                        }}
                      >
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Completed
                      </span>
                    )}
                    {hire.status === "failed" && (
                      <span
                        className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          background: "rgba(244,63,94,0.08)",
                          border: "1px solid rgba(244,63,94,0.18)",
                          color: "#f43f5e",
                        }}
                      >
                        <AlertCircle className="w-2.5 h-2.5" />
                        Failed
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-white/40 mt-0.5">
                    {hire.price} NIT · Hire #{hire.id.slice(0, 8)}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/5 transition-all shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-white/40 mb-1.5 uppercase tracking-[0.18em]">
                  What you asked
                </label>
                <div
                  className="rounded-xl p-3 text-sm text-white/85 whitespace-pre-wrap break-words"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  {hire.task}
                </div>
                {hire.contextNote && (
                  <p className="mt-2 text-[11px] text-white/40">
                    <span className="font-semibold text-white/55">
                      Context:
                    </span>{" "}
                    {hire.contextNote}
                  </p>
                )}
              </div>

              {hire.status === "failed" && (
                <div
                  className="rounded-xl p-3 flex items-start gap-2.5"
                  style={{
                    background: "rgba(244,63,94,0.06)",
                    border: "1px solid rgba(244,63,94,0.18)",
                  }}
                >
                  <Coins className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-white/70 leading-relaxed">
                    <span className="text-rose-400 font-semibold">
                      Run failed
                    </span>{" "}
                    — you've been refunded{" "}
                    <span className="text-white font-semibold">
                      {hire.price} NIT
                    </span>
                    .
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-semibold text-white/40 mb-1.5 uppercase tracking-[0.18em]">
                  {hire.status === "failed" ? "Failure details" : "Result"}
                </label>
                {hire.result ? (
                  <div
                    className="rounded-xl p-4 text-sm whitespace-pre-wrap break-words leading-relaxed"
                    style={{
                      background: "rgba(0,0,0,0.3)",
                      border:
                        hire.status === "failed"
                          ? "1px solid rgba(244,63,94,0.18)"
                          : "1px solid rgba(255,255,255,0.06)",
                      color:
                        hire.status === "failed"
                          ? "#fda4af"
                          : "rgba(230,237,243,0.9)",
                      fontFamily:
                        hire.status === "completed"
                          ? "ui-sans-serif, system-ui, sans-serif"
                          : "ui-monospace, SFMono-Regular, monospace",
                    }}
                  >
                    {hire.result}
                  </div>
                ) : (
                  <div
                    className="rounded-xl p-4 text-sm text-white/40 italic"
                    style={{
                      background: "rgba(0,0,0,0.25)",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    No result was produced.
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div
              className="flex items-center gap-2 p-4 border-t border-white/5 shrink-0"
              style={{ background: "rgba(0,0,0,0.2)" }}
            >
              {hire.status === "completed" && (
                <button
                  onClick={handleCopy}
                  disabled={!hire.result}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/85 transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/5"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    minWidth: 140,
                  }}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy result
                    </>
                  )}
                </button>
              )}
              <div className="flex-1" />
              <button
                onClick={() => onHireAgain(hire)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                style={{
                  background: `linear-gradient(135deg, ${hire.agentColor}, ${hire.agentColor}b0)`,
                  boxShadow: `0 4px 20px ${hire.agentColor}30`,
                }}
              >
                <RefreshCw className="w-4 h-4" />
                Hire again
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
