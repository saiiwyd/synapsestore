import { useCallback, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type OnConnect,
  type Node,
  type Edge,
  type NodeTypes,
  Handle,
  Position,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  Brain,
  CheckSquare,
  Plus,
  Trash2,
  Play,
  Save,
  ChevronDown,
  Rocket,
  X,
  Loader2,
  Check,
  AlertCircle,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import {
  useCreateAgent,
  getListAgentsQueryKey,
  getListMyAgentsQueryKey,
  ApiError,
} from "@workspace/api-client-react";
import { useAuthGate } from "@/state/AuthGate";

interface CustomNodeData {
  label: string;
  type: "trigger" | "logic" | "action";
  description: string;
  [key: string]: unknown;
}

function TriggerNode({ data }: { data: CustomNodeData }) {
  return (
    <div className="node-trigger rounded-xl px-4 py-3 min-w-[160px]">
      <Handle type="source" position={Position.Right} />
      <div className="flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: "rgba(251,191,36,0.2)" }}
        >
          <Zap className="w-3.5 h-3.5 text-yellow-400" />
        </div>
        <div>
          <p className="text-xs font-bold text-yellow-300">{data.label}</p>
          <p className="text-[10px] text-yellow-400/60">{data.description}</p>
        </div>
      </div>
    </div>
  );
}

function LogicNode({ data }: { data: CustomNodeData }) {
  return (
    <div className="node-logic rounded-xl px-4 py-3 min-w-[160px]">
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <div className="flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: "rgba(56,139,253,0.2)" }}
        >
          <Brain className="w-3.5 h-3.5 text-blue-400" />
        </div>
        <div>
          <p className="text-xs font-bold text-blue-300">{data.label}</p>
          <p className="text-[10px] text-blue-400/60">{data.description}</p>
        </div>
      </div>
    </div>
  );
}

function ActionNode({ data }: { data: CustomNodeData }) {
  return (
    <div className="node-action rounded-xl px-4 py-3 min-w-[160px]">
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: "rgba(52,211,153,0.2)" }}
        >
          <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
        </div>
        <div>
          <p className="text-xs font-bold text-emerald-300">{data.label}</p>
          <p className="text-[10px] text-emerald-400/60">{data.description}</p>
        </div>
      </div>
    </div>
  );
}

const nodeTypes: NodeTypes = {
  trigger: TriggerNode as any,
  logic: LogicNode as any,
  action: ActionNode as any,
};

const initialNodes: Node[] = [
  {
    id: "1",
    type: "trigger",
    position: { x: 80, y: 180 },
    data: { label: "Email Trigger", type: "trigger", description: "New email received" },
  },
  {
    id: "2",
    type: "logic",
    position: { x: 320, y: 120 },
    data: { label: "AI Logic", type: "logic", description: "Analyze & classify" },
  },
  {
    id: "3",
    type: "logic",
    position: { x: 320, y: 240 },
    data: { label: "Filter", type: "logic", description: "Check conditions" },
  },
  {
    id: "4",
    type: "action",
    position: { x: 560, y: 180 },
    data: { label: "Draft Reply", type: "action", description: "Create Gmail draft" },
  },
];

const initialEdges: Edge[] = [
  { id: "e1-2", source: "1", target: "2", animated: true },
  { id: "e1-3", source: "1", target: "3", animated: true },
  { id: "e2-4", source: "2", target: "4", animated: true },
  { id: "e3-4", source: "3", target: "4", animated: true },
];

const BLOCK_TYPES = [
  {
    type: "trigger" as const,
    label: "Trigger",
    description: "Start condition",
    icon: Zap,
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.1)",
    border: "rgba(251,191,36,0.25)",
    options: ["Email Received", "Schedule", "Webhook", "Form Submit"],
  },
  {
    type: "logic" as const,
    label: "AI Logic",
    description: "Process & decide",
    icon: Brain,
    color: "#58a6ff",
    bg: "rgba(56,139,253,0.1)",
    border: "rgba(56,139,253,0.25)",
    options: ["Classify", "Summarize", "Extract", "Analyze", "Filter"],
  },
  {
    type: "action" as const,
    label: "Action",
    description: "Output & execute",
    icon: CheckSquare,
    color: "#34d399",
    bg: "rgba(52,211,153,0.1)",
    border: "rgba(52,211,153,0.25)",
    options: ["Send Email", "Gmail Draft", "Slack Message", "Webhook", "Save to DB"],
  },
];

const PUBLISH_CATEGORIES = [
  "Finance",
  "Education",
  "Dev Tools",
  "Legal",
  "Travel",
  "Marketing",
  "Analytics",
  "Sales",
] as const;

const ICON_PRESETS = ["🤖", "💡", "✨", "🚀", "🎯", "🧠", "📈", "⚡", "🔧", "🎨"];

interface PublishFormState {
  name: string;
  description: string;
  category: string;
  icon: string;
  tags: string;
  price: string;
  prompt: string;
}

const EMPTY_FORM: PublishFormState = {
  name: "",
  description: "",
  category: PUBLISH_CATEGORIES[0],
  icon: ICON_PRESETS[0],
  tags: "",
  price: "10",
  prompt: "",
};

interface PublishModalProps {
  onClose: () => void;
}

function PublishModal({ onClose }: PublishModalProps) {
  const qc = useQueryClient();
  const createAgent = useCreateAgent();
  const [form, setForm] = useState<PublishFormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ name: string } | null>(null);

  const update = <K extends keyof PublishFormState>(key: K, value: PublishFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const name = form.name.trim();
    const description = form.description.trim();
    const prompt = form.prompt.trim();
    const priceNum = Number(form.price);

    if (name.length < 3) {
      setError("Name must be at least 3 characters.");
      return;
    }
    if (description.length < 20) {
      setError("Description must be at least 20 characters.");
      return;
    }
    if (prompt.length < 20) {
      setError("Prompt must be at least 20 characters so the agent has clear instructions.");
      return;
    }
    if (!Number.isFinite(priceNum) || !Number.isInteger(priceNum) || priceNum < 1 || priceNum > 1000) {
      setError("Price must be a whole number between 1 and 1000 NIT.");
      return;
    }

    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .slice(0, 5);

    try {
      const agent = await createAgent.mutateAsync({
        data: {
          name,
          description,
          category: form.category,
          icon: form.icon || undefined,
          tags,
          price: priceNum,
          prompt,
        },
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: getListAgentsQueryKey() }),
        qc.invalidateQueries({ queryKey: getListMyAgentsQueryKey() }),
      ]);
      setDone({ name: agent.name });
    } catch (err) {
      if (err instanceof ApiError) {
        const data = err.data as { error?: string } | null;
        setError(data?.error ?? "Couldn't publish — please check your inputs.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center px-4 py-8"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={(e) => e.target === e.currentTarget && !createAgent.isPending && onClose()}
    >
      <motion.div
        initial={{ scale: 0.93, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.93, opacity: 0, y: 14 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="relative w-full max-w-xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col"
        style={{
          background: "rgba(13,17,23,0.98)",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 0 0 1px rgba(56,139,253,0.1),0 0 60px 12px rgba(56,139,253,0.07),0 32px 80px rgba(0,0,0,0.7)",
        }}
      >
        <button
          onClick={onClose}
          disabled={createAgent.isPending}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-white/8 hover:bg-white/12 text-white/60 hover:text-white transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {done ? (
          <div className="p-6 text-center py-10">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{
                background: "linear-gradient(135deg,#34d399,#059669)",
                boxShadow: "0 0 28px rgba(52,211,153,0.5)",
              }}
            >
              <Check className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{done.name} is live!</h3>
            <p className="text-sm text-white/50 mb-5">
              Your agent is now in the marketplace. You'll earn 80% of every hire.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "linear-gradient(135deg,#388bfd,#1f6feb)" }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
            <div className="px-6 pt-6 pb-3 shrink-0">
              <div className="flex items-center gap-3 mb-1">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg,#388bfd,#1f6feb)",
                    boxShadow: "0 0 20px rgba(56,139,253,0.35)",
                  }}
                >
                  <Rocket className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Publish your agent</h2>
                  <p className="text-xs text-white/45">
                    Earn 80% of every hire — paid into your NIT-Coin wallet.
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-3 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widest text-white/50 mb-1.5">
                  Agent name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  maxLength={60}
                  placeholder="e.g. Inbox Triage Pro"
                  className="w-full text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-white placeholder:text-white/25 focus:outline-none focus:border-blue-500/40 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-widest text-white/50 mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => update("category", e.target.value)}
                    className="w-full text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500/40 transition-all"
                  >
                    {PUBLISH_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#0d1117]">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-widest text-white/50 mb-1.5">
                    Price (NIT)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    step={1}
                    value={form.price}
                    onChange={(e) => update("price", e.target.value)}
                    className="w-full text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-white placeholder:text-white/25 focus:outline-none focus:border-blue-500/40 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widest text-white/50 mb-1.5">
                  Icon
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ICON_PRESETS.map((emoji) => {
                    const active = form.icon === emoji;
                    return (
                      <button
                        type="button"
                        key={emoji}
                        onClick={() => update("icon", emoji)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-lg transition-all"
                        style={{
                          background: active ? "rgba(56,139,253,0.18)" : "rgba(255,255,255,0.04)",
                          border: active
                            ? "1px solid rgba(56,139,253,0.45)"
                            : "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        {emoji}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widest text-white/50 mb-1.5">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  maxLength={280}
                  rows={2}
                  placeholder="What does your agent do? Buyers see this on the marketplace card."
                  className="w-full text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-white placeholder:text-white/25 focus:outline-none focus:border-blue-500/40 transition-all resize-none"
                />
                <p className="mt-1 text-[10px] text-white/30">{form.description.length}/280</p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widest text-white/50 mb-1.5">
                  Tags <span className="text-white/30 normal-case">(comma separated, max 5)</span>
                </label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => update("tags", e.target.value)}
                  placeholder="email, productivity, gmail"
                  className="w-full text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-white placeholder:text-white/25 focus:outline-none focus:border-blue-500/40 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widest text-white/50 mb-1.5">
                  Agent prompt
                </label>
                <textarea
                  value={form.prompt}
                  onChange={(e) => update("prompt", e.target.value)}
                  maxLength={4000}
                  rows={5}
                  placeholder="You are X. When the user provides Y, do Z. Output format: ..."
                  className="w-full text-sm bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-white placeholder:text-white/25 focus:outline-none focus:border-blue-500/40 transition-all resize-none font-mono leading-relaxed"
                />
                <p className="mt-1 text-[10px] text-white/30">
                  This is the system prompt the AI uses on every hire. Be specific about output format.
                </p>
              </div>

              {error && (
                <div
                  className="flex items-start gap-2 px-3 py-2.5 rounded-xl text-xs"
                  style={{
                    background: "rgba(244,63,94,0.08)",
                    border: "1px solid rgba(244,63,94,0.2)",
                    color: "#fda4af",
                  }}
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div
              className="px-6 py-4 flex items-center justify-between gap-3 shrink-0"
              style={{
                borderTop: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(255,255,255,0.02)",
              }}
            >
              <p className="text-[11px] text-white/35">
                You'll earn <span className="text-white/70 font-semibold">80%</span> per hire.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={createAgent.isPending}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-white/80"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createAgent.isPending}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white flex items-center gap-1.5 disabled:opacity-60"
                  style={{
                    background: "linear-gradient(135deg,#388bfd,#1f6feb)",
                    boxShadow: "0 0 16px rgba(56,139,253,0.3)",
                  }}
                >
                  {createAgent.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Rocket className="w-3.5 h-3.5" />
                  )}
                  {createAgent.isPending ? "Publishing..." : "Publish to marketplace"}
                </button>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}

let nodeId = 5;

export function Builder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [expandedBlock, setExpandedBlock] = useState<string | null>(null);
  const [runStatus, setRunStatus] = useState<null | "running" | "success">(null);
  const [showPublish, setShowPublish] = useState(false);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { isSignedIn } = useAuth();
  const { withAuth } = useAuthGate();

  const onConnect: OnConnect = useCallback(
    (connection) => setEdges((eds) => addEdge({ ...connection, animated: true }, eds)),
    [setEdges]
  );

  const addNode = (type: "trigger" | "logic" | "action", label: string) => {
    const descriptions: Record<string, Record<string, string>> = {
      trigger: { "Email Received": "New email in inbox", "Schedule": "Time-based trigger", "Webhook": "HTTP event", "Form Submit": "Form filled" },
      logic: { "Classify": "AI categorization", "Summarize": "AI summary", "Extract": "Data extraction", "Analyze": "Deep analysis", "Filter": "Condition check" },
      action: { "Send Email": "Email delivery", "Gmail Draft": "Create draft", "Slack Message": "Post to Slack", "Webhook": "HTTP call", "Save to DB": "Store result" },
    };

    const newNode: Node = {
      id: `${nodeId++}`,
      type,
      position: {
        x: 150 + Math.random() * 300,
        y: 100 + Math.random() * 200,
      },
      data: {
        label,
        type,
        description: descriptions[type]?.[label] || "Action step",
      },
    };
    setNodes((nds) => [...nds, newNode]);
    setExpandedBlock(null);
  };

  const handleRun = async () => {
    setRunStatus("running");
    await new Promise((r) => setTimeout(r, 2500));
    setRunStatus("success");
    setTimeout(() => setRunStatus(null), 3000);
  };

  const handlePublishClick = () => {
    if (isSignedIn) {
      setShowPublish(true);
    } else {
      withAuth("signup", () => setShowPublish(true), "Sign in to publish your own agent");
    }
  };

  return (
    <div className="flex flex-1 h-full overflow-hidden aurora-builder relative">
      <div
        className="w-56 h-full flex flex-col shrink-0 border-r border-white/5 overflow-y-auto"
        style={{ background: "rgba(10,12,17,0.6)", backdropFilter: "blur(12px)" }}
      >
        <div className="p-4 border-b border-white/5">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#34d399", boxShadow: "0 0 6px rgba(52,211,153,0.8)" }} />
            <span className="text-[9px] font-black tracking-[0.2em] uppercase" style={{ color: "rgba(52,211,153,0.6)" }}>Agent Builder</span>
          </div>
          <h2 className="font-display text-sm font-black text-white tracking-tight text-emerge-fast">Building Blocks</h2>
          <p className="text-[10px] mt-0.5" style={{ color: "rgba(230,237,243,0.3)" }}>Drag or click to add</p>
        </div>
        <div className="p-3 space-y-2 flex-1">
          {BLOCK_TYPES.map((block) => {
            const Icon = block.icon;
            const isExpanded = expandedBlock === block.type;
            return (
              <div key={block.type}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setExpandedBlock(isExpanded ? null : block.type)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all text-left"
                  style={{
                    background: isExpanded ? block.bg : "rgba(255,255,255,0.03)",
                    border: `1px solid ${isExpanded ? block.border : "rgba(255,255,255,0.06)"}`,
                  }}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: block.bg, border: `1px solid ${block.border}` }}
                  >
                    <Icon className="w-3.5 h-3.5" style={{ color: block.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white/90">{block.label}</p>
                    <p className="text-[10px] text-white/35 truncate">{block.description}</p>
                  </div>
                  <ChevronDown
                    className="w-3 h-3 text-white/30 transition-transform shrink-0"
                    style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}
                  />
                </motion.button>
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-1.5 pl-2 space-y-1">
                        {block.options.map((opt) => (
                          <button
                            key={opt}
                            onClick={() => addNode(block.type, opt)}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-all hover:bg-white/5"
                            style={{ color: "rgba(255,255,255,0.5)" }}
                          >
                            <Plus className="w-3 h-3 shrink-0" style={{ color: block.color }} />
                            <span className="text-[11px]">{opt}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
        <div className="p-3 border-t border-white/5 space-y-2">
          <div
            className="px-3 py-2 rounded-lg"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <p className="text-[10px] text-white/30 mb-1">Canvas Info</p>
            <p className="text-xs text-white/50">{nodes.length} nodes</p>
            <p className="text-xs text-white/50">{edges.length} connections</p>
          </div>
          <button
            onClick={() => { setNodes(initialNodes); setEdges(initialEdges); }}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition-all hover:bg-white/5"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            <Trash2 className="w-3 h-3" />
            Reset Canvas
          </button>
        </div>
      </div>

      <div className="flex-1 relative" ref={reactFlowWrapper}>
        <div
          className="absolute top-4 right-4 z-10 flex items-center gap-2"
          style={{ pointerEvents: "all" }}
        >
          <button
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg transition-all"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.5)",
              backdropFilter: "blur(12px)",
            }}
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handlePublishClick}
            className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-lg transition-all"
            style={{
              background: "linear-gradient(135deg,#a78bfa,#7c3aed)",
              color: "white",
              boxShadow: "0 0 16px rgba(167,139,250,0.3)",
              backdropFilter: "blur(12px)",
            }}
          >
            <Rocket className="w-3.5 h-3.5" />
            Publish
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleRun}
            disabled={runStatus === "running"}
            className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-lg transition-all"
            style={{
              background: runStatus === "success"
                ? "linear-gradient(135deg, #34d399, #059669)"
                : "linear-gradient(135deg, #388bfd, #1f6feb)",
              color: "white",
              boxShadow: runStatus === "success"
                ? "0 0 16px rgba(52,211,153,0.3)"
                : "0 0 16px rgba(56,139,253,0.3)",
              backdropFilter: "blur(12px)",
            }}
          >
            <Play className="w-3.5 h-3.5" />
            {runStatus === "running" ? "Running..." : runStatus === "success" ? "Done!" : "Run Agent"}
          </motion.button>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="rgba(255,255,255,0.06)"
          />
          <Controls showFitView showInteractive />
          <MiniMap
            nodeColor={(n) => {
              if (n.type === "trigger") return "#fbbf24";
              if (n.type === "logic") return "#58a6ff";
              return "#34d399";
            }}
            maskColor="rgba(0,0,0,0.6)"
          />
        </ReactFlow>

        <AnimatePresence>
          {runStatus === "running" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center z-20"
              style={{
                background: "rgba(0,0,0,0.5)",
                backdropFilter: "blur(6px)",
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-2xl p-8 text-center"
                style={{
                  background: "rgba(13,17,23,0.9)",
                  border: "1px solid rgba(56,139,253,0.3)",
                  boxShadow: "0 0 40px rgba(56,139,253,0.2)",
                }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                  className="w-12 h-12 rounded-full mx-auto mb-4"
                  style={{
                    border: "2px solid rgba(56,139,253,0.2)",
                    borderTopColor: "#388bfd",
                  }}
                />
                <p className="text-sm font-bold text-white mb-1">Agent Executing...</p>
                <p className="text-xs text-white/40">Processing your workflow</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showPublish && <PublishModal onClose={() => setShowPublish(false)} />}
      </AnimatePresence>
    </div>
  );
}
