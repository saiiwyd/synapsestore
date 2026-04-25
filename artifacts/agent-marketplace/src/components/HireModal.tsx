import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, CheckCircle2, Mail, Zap, FileText, AlertTriangle, Paperclip } from "lucide-react";
import { useUser } from "@clerk/react";
import {
  parseAttachment,
  buildContextWithAttachments,
  formatBytes,
  type ParsedAttachment,
} from "../lib/parseAttachment";
import {
  ApiError,
  useCreateHire,
  useGetMe,
  useGetWallet,
  useListMyHires,
  getGetMeQueryKey,
  getGetWalletQueryKey,
  getListMyHiresQueryKey,
  type Agent,
  type CurrentUser,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface ApiErrorPayload {
  error?: string;
  code?: string;
}

function isApiErrorPayload(value: unknown): value is ApiErrorPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    ("error" in value || "code" in value)
  );
}

interface HireModalProps {
  agent: Agent;
  isOpen: boolean;
  onClose: () => void;
  /** Pre-fill the task field (used by "Hire again" from My Agents). */
  initialTask?: string;
  /** Pre-fill the additional-context field. */
  initialContext?: string;
}

type Step = "form" | "processing" | "success" | "error";
type Deadline = "asap" | "1h" | "24h" | "custom";

export function HireModal({
  agent,
  isOpen,
  onClose,
  initialTask,
  initialContext,
}: HireModalProps) {
  const { user } = useUser();
  const qc = useQueryClient();
  const { data: me } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  // True optimistic update: snapshot the current `me` cache, deduct the
  // agent price locally, and roll back if the server rejects the hire.
  const createHire = useCreateHire({
    mutation: {
      onMutate: async () => {
        const meKey = getGetMeQueryKey();
        await qc.cancelQueries({ queryKey: meKey });
        const previousMe = qc.getQueryData<CurrentUser>(meKey);
        if (previousMe && typeof previousMe.balance === "number") {
          qc.setQueryData<CurrentUser>(meKey, {
            ...previousMe,
            balance: Math.max(0, previousMe.balance - agent.price),
          });
        }
        return { previousMe };
      },
      onError: (_err, _vars, ctx) => {
        if (ctx?.previousMe) {
          qc.setQueryData<CurrentUser>(getGetMeQueryKey(), ctx.previousMe);
        }
      },
    },
  });

  const [step, setStep] = useState<Step>("form");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [attachments, setAttachments] = useState<ParsedAttachment[]>([]);
  const [parsing, setParsing] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [formData, setFormData] = useState<{
    task: string;
    context: string;
    deadline: Deadline;
    email: string;
  }>({
    task: initialTask ?? "",
    context: initialContext ?? "",
    deadline: "asap",
    email: user?.primaryEmailAddress?.emailAddress ?? "",
  });

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setAttachmentError("");
    setParsing(true);
    const parsed: ParsedAttachment[] = [];
    const errors: string[] = [];
    for (const file of Array.from(files)) {
      try {
        parsed.push(await parseAttachment(file));
      } catch (err) {
        errors.push(err instanceof Error ? err.message : String(err));
      }
    }
    if (parsed.length > 0) {
      setAttachments((prev) => [...prev, ...parsed]);
    }
    if (errors.length > 0) {
      setAttachmentError(errors.join(" "));
    }
    setParsing(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeAttachment = (idx: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== idx));
  };

  // When the modal (re)opens with new prefill values (e.g. user clicked
  // "Hire again" in My Agents), seed the form with them. We only push
  // prefill into the form on the open-transition so we don't trample
  // edits the user has already started.
  const wasOpenRef = useRef(isOpen);
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setFormData((prev) => ({
        ...prev,
        task: initialTask ?? "",
        context: initialContext ?? "",
      }));
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, initialTask, initialContext]);

  const insufficientFunds =
    typeof me?.balance === "number" && me.balance < agent.price;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (insufficientFunds) {
      setErrorMessage(
        `You need ${agent.price} NIT-Coins but only have ${me?.balance ?? 0}. Top up to continue.`,
      );
      setStep("error");
      return;
    }
    setStep("processing");
    setErrorMessage("");

    try {
      const mergedContext = buildContextWithAttachments(
        formData.context,
        attachments,
      );
      await createHire.mutateAsync({
        data: {
          agentId: agent.id,
          task: formData.task,
          contextNote: mergedContext || null,
          deadline: formData.deadline,
          notifyEmail: formData.email || null,
        },
      });

      // Refresh wallet, hires, me
      await Promise.all([
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() }),
        qc.invalidateQueries({ queryKey: getGetWalletQueryKey() }),
        qc.invalidateQueries({ queryKey: getListMyHiresQueryKey() }),
      ]);

      setStep("success");
    } catch (err: unknown) {
      let msg = "Something went wrong. Please try again.";
      if (err instanceof ApiError) {
        const payload = isApiErrorPayload(err.data) ? err.data : null;
        if (payload?.code === "insufficient_balance") {
          msg = `Not enough NIT-Coins. You need ${agent.price}, balance is ${me?.balance ?? 0}.`;
        } else if (payload?.error) {
          msg = payload.error;
        } else if (err.message) {
          msg = err.message;
        }
      } else if (err instanceof Error && err.message) {
        msg = err.message;
      }
      setErrorMessage(msg);
      setStep("error");
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep("form");
      setErrorMessage("");
      setAttachments([]);
      setAttachmentError("");
      setFormData({
        task: "",
        context: "",
        deadline: "asap",
        email: user?.primaryEmailAddress?.emailAddress ?? "",
      });
    }, 300);
  };

  // Pre-warm wallet/hires on success page so the user sees fresh data when they click "Done"
  useGetWallet({ query: { queryKey: getGetWalletQueryKey(), enabled: step === "success" } });
  useListMyHires({ query: { queryKey: getListMyHiresQueryKey(), enabled: step === "success" } });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0, 0, 0, 0.7)", backdropFilter: "blur(8px)" }}
          onClick={(e) => e.target === e.currentTarget && step !== "processing" && handleClose()}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="relative w-full max-w-md rounded-2xl overflow-hidden"
            style={{
              background: "rgba(13, 17, 23, 0.95)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 24px 80px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255,255,255,0.05)",
            }}
          >
            <div
              className="absolute inset-x-0 top-0 h-px"
              style={{
                background: `linear-gradient(90deg, transparent, ${agent.color}60, transparent)`,
              }}
            />

            <AnimatePresence mode="wait">
              {step === "form" && (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="flex items-center justify-between p-5 border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                        style={{
                          background: `linear-gradient(135deg, ${agent.color}30, ${agent.color}10)`,
                          border: `1px solid ${agent.color}30`,
                        }}
                      >
                        {agent.icon}
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-white">Hire {agent.name}</h2>
                        <p className="text-xs text-white/40">{agent.price} NIT/task</p>
                      </div>
                    </div>
                    <button
                      onClick={handleClose}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/5 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-white/50 mb-1.5 uppercase tracking-wide">
                        Task Description *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={formData.task}
                        onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                        placeholder={`e.g. "Find all refund opportunities in my last 3 months of orders"`}
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white/90 placeholder-white/20 resize-none transition-all outline-none"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                        onFocus={(e) => {
                          e.target.style.borderColor = `${agent.color}50`;
                          e.target.style.boxShadow = `0 0 0 3px ${agent.color}10`;
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = "rgba(255,255,255,0.08)";
                          e.target.style.boxShadow = "none";
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white/50 mb-1.5 uppercase tracking-wide">
                        Additional Context
                      </label>
                      <input
                        type="text"
                        value={formData.context}
                        onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                        placeholder="Any extra info the agent should know..."
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white/90 placeholder-white/20 transition-all outline-none"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-white/50 uppercase tracking-wide">
                          Attachments
                        </label>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={parsing}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white/70 hover:text-white transition-all disabled:opacity-50"
                          style={{
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.08)",
                          }}
                        >
                          {parsing ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Paperclip className="w-3 h-3" />
                          )}
                          {parsing ? "Reading…" : "Attach"}
                        </button>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.docx,.xlsx,.xls,.csv,.txt,.md,.json"
                        onChange={(e) => void handleFiles(e.target.files)}
                        className="hidden"
                      />
                      {attachments.length === 0 && !attachmentError && (
                        <p className="text-[11px] text-white/30">
                          PDF, Word (.docx), Excel (.xlsx), CSV, or text — max 25 MB each. Content is read locally and sent to the agent as context.
                        </p>
                      )}
                      {attachments.length > 0 && (
                        <div className="space-y-1.5">
                          {attachments.map((a, i) => (
                            <div
                              key={`${a.name}-${i}`}
                              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                              style={{
                                background: "rgba(56,139,253,0.06)",
                                border: "1px solid rgba(56,139,253,0.18)",
                              }}
                            >
                              <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-white/85 truncate">{a.name}</p>
                                <p className="text-[10px] text-white/40">
                                  {a.kind.toUpperCase()} · {formatBytes(a.size)}
                                  {a.truncated && " · truncated"}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeAttachment(i)}
                                className="w-5 h-5 rounded-md flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/5 transition-all shrink-0"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {attachmentError && (
                        <p className="text-[11px] text-rose-400 mt-1">{attachmentError}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white/50 mb-1.5 uppercase tracking-wide">
                        Deadline
                      </label>
                      <select
                        value={formData.deadline}
                        onChange={(e) =>
                          setFormData({ ...formData, deadline: e.target.value as Deadline })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white/90 transition-all outline-none appearance-none"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                      >
                        <option value="asap" style={{ background: "#0d1117" }}>ASAP (fastest)</option>
                        <option value="1h" style={{ background: "#0d1117" }}>Within 1 hour</option>
                        <option value="24h" style={{ background: "#0d1117" }}>Within 24 hours</option>
                        <option value="custom" style={{ background: "#0d1117" }}>Custom timeline</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white/50 mb-1.5 uppercase tracking-wide">
                        Notify me at
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="your@email.com"
                        className="w-full px-3 py-2.5 rounded-xl text-sm text-white/90 placeholder-white/20 transition-all outline-none"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                      />
                    </div>

                    <div
                      className="flex items-center justify-between px-3 py-2 rounded-xl"
                      style={{
                        background: insufficientFunds
                          ? "rgba(244,63,94,0.06)"
                          : "rgba(255,255,255,0.03)",
                        border: insufficientFunds
                          ? "1px solid rgba(244,63,94,0.18)"
                          : "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <span className="text-xs text-white/40">
                        {insufficientFunds ? "Insufficient balance" : "Estimated cost"}
                      </span>
                      <span
                        className="text-sm font-bold"
                        style={{ color: insufficientFunds ? "#f87171" : "#facc15" }}
                      >
                        {agent.price} NIT
                      </span>
                    </div>
                    {typeof me?.balance === "number" && (
                      <div className="text-[11px] text-white/40 -mt-2">
                        Wallet balance: <span className="font-semibold text-white/70">{me.balance} NIT</span>
                      </div>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={insufficientFunds}
                      className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        background: `linear-gradient(135deg, ${agent.color}, ${agent.color}90)`,
                        boxShadow: `0 4px 20px ${agent.color}30`,
                      }}
                    >
                      <Zap className="w-4 h-4" />
                      Deploy Agent
                    </motion.button>
                  </form>
                </motion.div>
              )}

              {step === "processing" && (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-10 flex flex-col items-center text-center"
                >
                  <div className="relative mb-6">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      className="w-16 h-16 rounded-full"
                      style={{ border: `2px solid ${agent.color}20`, borderTopColor: agent.color }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-2xl">{agent.icon}</div>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">Deploying Agent...</h3>
                  <p className="text-sm text-white/40 mb-6">Charging wallet and queueing task</p>
                  <div className="w-full space-y-2">
                    {["Verifying NIT-Coin balance", "Queueing task on agent network", "Confirming deployment"].map(
                      (s, i) => (
                        <motion.div
                          key={s}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.4 }}
                          className="flex items-center gap-2 text-xs text-white/40"
                        >
                          <Loader2 className="w-3 h-3 animate-spin" style={{ color: agent.color }} />
                          {s}
                        </motion.div>
                      ),
                    )}
                  </div>
                </motion.div>
              )}

              {step === "success" && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-10 flex flex-col items-center text-center"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="mb-5"
                  >
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center"
                      style={{
                        background: "rgba(52, 211, 153, 0.1)",
                        border: "1px solid rgba(52, 211, 153, 0.3)",
                        boxShadow: "0 0 30px rgba(52, 211, 153, 0.2)",
                      }}
                    >
                      <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                    </div>
                  </motion.div>
                  <h3 className="text-base font-bold text-white mb-2">Agent Hired!</h3>
                  <p className="text-sm text-white/50 mb-6">
                    Your task is queued. Track progress in <span className="text-white/80 font-medium">My Agents</span>.
                  </p>
                  {formData.email && (
                    <div
                      className="w-full rounded-xl p-4 mb-4 text-left"
                      style={{
                        background: "rgba(52, 211, 153, 0.05)",
                        border: "1px solid rgba(52, 211, 153, 0.15)",
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Mail className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-semibold text-emerald-400">Notification set</span>
                      </div>
                      <p className="text-xs text-white/50">We'll email <span className="font-mono">{formData.email}</span> when results are ready.</p>
                    </div>
                  )}
                  <div
                    className="w-full rounded-xl p-3 mb-5 flex items-center gap-2"
                    style={{ background: "rgba(251, 191, 36, 0.06)", border: "1px solid rgba(251, 191, 36, 0.12)" }}
                  >
                    <FileText className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                    <span className="text-xs text-white/50">
                      <span className="text-yellow-400 font-semibold">{agent.price} NIT</span> deducted from your wallet
                    </span>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleClose}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all"
                    style={{
                      background: "linear-gradient(135deg, #34d399, #059669)",
                      boxShadow: "0 4px 20px rgba(52, 211, 153, 0.25)",
                    }}
                  >
                    Done
                  </motion.button>
                </motion.div>
              )}

              {step === "error" && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-10 flex flex-col items-center text-center"
                >
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-5"
                    style={{
                      background: "rgba(244,63,94,0.1)",
                      border: "1px solid rgba(244,63,94,0.3)",
                      boxShadow: "0 0 30px rgba(244,63,94,0.2)",
                    }}
                  >
                    <AlertTriangle className="w-8 h-8 text-rose-400" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">Could not deploy agent</h3>
                  <p className="text-sm text-white/60 mb-6 max-w-xs">{errorMessage}</p>
                  <div className="flex gap-2 w-full">
                    <button
                      onClick={() => setStep("form")}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white/80 transition-all"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                    >
                      Back
                    </button>
                    <button
                      onClick={handleClose}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
                      style={{
                        background: "linear-gradient(135deg, #388bfd, #1f6feb)",
                        boxShadow: "0 0 16px rgba(56,139,253,0.3)",
                      }}
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
